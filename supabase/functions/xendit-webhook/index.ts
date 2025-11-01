import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface XenditWebhookEvent {
  event: string;
  data: {
    id: string;
    external_id: string;
    status: string;
    amount: number;
    currency: string;
    payment_method: string;
    created: string;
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
    const webhookSecret = Deno.env.get('XENDIT_WEBHOOK_SECRET');
    if (!webhookSecret) {
      console.error('Xendit webhook secret not configured');
      return new Response(
        JSON.stringify({ error: 'Webhook not configured properly' }), 
        { 
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Get the signature from headers
    const signature = req.headers.get('x-callback-token');
    if (!signature) {
      return new Response(
        JSON.stringify({ error: 'Missing signature' }), 
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Verify the signature
    if (signature !== webhookSecret) {
      return new Response(
        JSON.stringify({ error: 'Invalid signature' }), 
        { 
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Parse the webhook event
    const event: XenditWebhookEvent = await req.json();
    
    console.log('Xendit webhook event received:', event);

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Handle different event types
    switch (event.event) {
      case 'payment_status_update':
        if (event.data.status === 'SUCCESS') {
          // Payment was successful, activate subscription
          await handleSuccessfulPayment(supabaseClient, event.data);
        } else if (event.data.status === 'FAILED' || event.data.status === 'CANCELLED') {
          // Payment failed or was cancelled
          await handleFailedPayment(supabaseClient, event.data);
        }
        break;
        
      default:
        console.log('Unhandled Xendit event type:', event.event);
    }

    return new Response(
      JSON.stringify({ received: true }), 
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Error in xendit-webhook:', error);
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
    console.log('Processing successful Xendit payment:', paymentData);
    
    // Extract order ID from external_id (assuming format: payment-{orderId})
    const orderId = paymentData.external_id.replace('payment-', '');
    
    // Find the checkout session
    const { data: session, error: sessionError } = await supabaseClient
      .from('checkout_sessions')
      .select('*, subscription_plans(*)')
      .eq('id', orderId)
      .single();

    if (sessionError) {
      console.error('Error finding checkout session:', sessionError);
      return;
    }

    if (!session) {
      console.error('Checkout session not found for order:', orderId);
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
          xendit_payment_id: paymentData.id,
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
        payment_method: 'xendit',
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
    console.log('Processing failed Xendit payment:', paymentData);
    
    // Extract order ID from external_id (assuming format: payment-{orderId})
    const orderId = paymentData.external_id.replace('payment-', '');
    
    // Update checkout session status
    const { error: updateError } = await supabaseClient
      .from('checkout_sessions')
      .update({
        status: 'failed',
        metadata: { 
          ...((await supabaseClient
            .from('checkout_sessions')
            .select('metadata')
            .eq('id', orderId)
            .single()).data?.metadata || {}),
          xendit_payment_id: paymentData.id,
          payment_failed_at: new Date().toISOString(),
          failure_reason: paymentData.status
        }
      })
      .eq('id', orderId);

    if (updateError) {
      console.error('Error updating checkout session:', updateError);
      return;
    }

    console.log('Updated checkout session status to failed for order:', orderId);
  } catch (error) {
    console.error('Error in handleFailedPayment:', error);
  }
}