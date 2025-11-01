import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface XenditPaymentConfirmation {
  sessionId: string;
  paymentId: string;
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

    const { sessionId, paymentId }: XenditPaymentConfirmation = await req.json();
    
    if (!sessionId || !paymentId) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: sessionId and paymentId' }), 
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get Xendit credentials
    const secretKey = Deno.env.get('XENDIT_SECRET_KEY');
    if (!secretKey) {
      return new Response(
        JSON.stringify({ error: 'Xendit integration not configured' }), 
        { 
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Verify payment with Xendit
    const auth = btoa(`${secretKey}:`);
    const response = await fetch(`https://api.xendit.co/ewallets/charges/${paymentId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json',
      }
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Xendit payment verification failed:', error);
      return new Response(
        JSON.stringify({ error: `Failed to verify Xendit payment: ${error}` }), 
        { 
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const paymentData = await response.json();
    
    if (paymentData.status !== 'SUCCESS') {
      return new Response(
        JSON.stringify({ error: `Payment not successful: ${paymentData.status}` }), 
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    // Update checkout session status
    const { data: session, error: sessionError } = await supabaseClient
      .from('checkout_sessions')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
        metadata: { 
          payment_method: 'xendit',
          xendit_payment_id: paymentId,
          payment_confirmed_at: new Date().toISOString()
        }
      })
      .eq('id', sessionId)
      .select('*, subscription_plans(*)')
      .single();

    if (sessionError) throw sessionError;

    // Create or update subscription
    const subscriptionEnd = new Date();
    subscriptionEnd.setFullYear(subscriptionEnd.getFullYear() + 1); // 1 year from now
    
    const { error: subscriptionError } = await supabaseClient
      .from('subscriptions')
      .upsert({
        user_id: session.user_id,
        plan_id: session.plan_id,
        status: 'active',
        payment_id: paymentId,
        payment_method: 'xendit',
        current_period_start: new Date().toISOString(),
        current_period_end: subscriptionEnd.toISOString()
      }, {
        onConflict: 'user_id, plan_id'
      });

    if (subscriptionError) throw subscriptionError;

    // Update user profile subscription status
    const { error: profileError } = await supabaseClient
      .from('profiles')
      .update({ 
        subscription_status: 'active'
      })
      .eq('user_id', session.user_id);

    if (profileError) throw profileError;

    return new Response(
      JSON.stringify({ success: true }), 
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Error in confirm-xendit-payment:', error);
    return new Response(
      JSON.stringify({ error: error.message }), 
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});