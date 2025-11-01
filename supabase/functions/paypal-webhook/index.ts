import { serve } from "https://deno.land/std@0.190.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface PayPalWebhookEvent {
  id: string;
  event_type: string;
  resource: {
    id: string;
    status: string;
    amount: {
      value: string;
      currency_code: string;
    };
    create_time: string;
    update_time: string;
    [key: string]: any;
  };
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (req.method !== 'POST') {
      return new Response('Method not allowed', { 
        status: 405,
        headers: corsHeaders 
      });
    }

    // Get the webhook secret from environment variables
    const webhookSecret = Deno.env.get('PAYPAL_WEBHOOK_SECRET');
    if (!webhookSecret) {
      console.error('PayPal webhook secret not configured');
      return new Response(
        JSON.stringify({ error: 'Webhook not configured properly' }), 
        { 
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Parse the webhook event
    const event: PayPalWebhookEvent = await req.json();
    
    console.log('PayPal webhook event received:', event);

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Handle different event types
    switch (event.event_type) {
      case 'PAYMENT.CAPTURE.COMPLETED':
        if (event.resource.status === 'COMPLETED') {
          // Payment was successful, activate subscription
          await handleSuccessfulPayment(supabaseClient, event.resource);
        }
        break;
        
      case 'PAYMENT.CAPTURE.DENIED':
      case 'PAYMENT.CAPTURE.REFUNDED':
      case 'PAYMENT.CAPTURE.REVERSED':
        // Payment failed or was cancelled
        await handleFailedPayment(supabaseClient, event.resource);
        break;
        
      default:
        console.log('Unhandled PayPal event type:', event.event_type);
    }

    return new Response(
      JSON.stringify({ received: true }), 
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Error in paypal-webhook:', error);
    return new Response(
      JSON.stringify({ error: error.message }), 
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});

async function handleSuccessfulPayment(supabaseClient: any, paymentData: any) {
  try {
    console.log('Processing successful PayPal payment:', paymentData);
    
    // Find the checkout session by PayPal order ID
    const { data: session, error: sessionError } = await supabaseClient
      .from('checkout_sessions')
      .select('*, subscription_plans(*)')
      .eq('paypal_order_id', paymentData.id)
      .single();

    if (sessionError) {
      console.error('Error finding checkout session:', sessionError);
      return;
    }

    if (!session) {
      console.error('Checkout session not found for PayPal order:', paymentData.id);
      return;
    }

    // Update checkout session status
    const { error: updateError } = await supabaseClient
      .from('checkout_sessions')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
        metadata: { 
          ...session.metadata,
          paypal_payment_id: paymentData.id,
          payment_confirmed_at: new Date().toISOString()
        }
      })
      .eq('id', session.id);

    if (updateError) {
      console.error('Error updating checkout session:', updateError);
      return;
    }

    // Create or update subscription
    const subscriptionEnd = new Date();
    subscriptionEnd.setFullYear(subscriptionEnd.getFullYear() + 1); // 1 year from now
    
    const { error: subscriptionError } = await supabaseClient
      .from('subscriptions')
      .upsert({
        user_id: session.user_id,
        plan_id: session.plan_id,
        status: 'active',
        payment_id: paymentData.id,
        payment_method: 'paypal',
        current_period_start: new Date().toISOString(),
        current_period_end: subscriptionEnd.toISOString()
      }, {
        onConflict: 'user_id, plan_id'
      });

    if (subscriptionError) {
      console.error('Error creating/updating subscription:', subscriptionError);
      return;
    }

    // Update user profile subscription status
    const { error: profileError } = await supabaseClient
      .from('profiles')
      .update({ 
        subscription_status: 'active'
      })
      .eq('user_id', session.user_id);

    if (profileError) {
      console.error('Error updating user profile:', profileError);
      return;
    }

    console.log('Successfully activated subscription for user:', session.user_id);
  } catch (error) {
    console.error('Error in handleSuccessfulPayment:', error);
  }
}

async function handleFailedPayment(supabaseClient: any, paymentData: any) {
  try {
    console.log('Processing failed PayPal payment:', paymentData);
    
    // Find the checkout session by PayPal order ID
    const { data: session, error: sessionError } = await supabaseClient
      .from('checkout_sessions')
      .select('metadata')
      .eq('paypal_order_id', paymentData.id)
      .single();

    if (sessionError) {
      console.error('Error finding checkout session:', sessionError);
      return;
    }

    if (!session) {
      console.error('Checkout session not found for PayPal order:', paymentData.id);
      return;
    }

    // Update checkout session status
    const { error: updateError } = await supabaseClient
      .from('checkout_sessions')
      .update({
        status: 'failed',
        metadata: { 
          ...session.metadata,
          paypal_payment_id: paymentData.id,
          payment_failed_at: new Date().toISOString(),
          failure_reason: paymentData.status
        }
      })
      .eq('paypal_order_id', paymentData.id);

    if (updateError) {
      console.error('Error updating checkout session:', updateError);
      return;
    }

    console.log('Updated checkout session status to failed for PayPal order:', paymentData.id);
  } catch (error) {
    console.error('Error in handleFailedPayment:', error);
  }
}