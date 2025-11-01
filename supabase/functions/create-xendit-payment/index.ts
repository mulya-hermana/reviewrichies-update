import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface XenditPaymentRequest {
  amount: number;
  currency: string;
  payment_method: string;
  description?: string;
  success_url: string;
  failure_url: string;
  customer_email: string;
}

async function createXenditPayment(paymentData: XenditPaymentRequest) {
  const secretKey = Deno.env.get('XENDIT_SECRET_KEY');
  
  if (!secretKey) {
    throw new Error('Xendit secret key not configured');
  }

  const auth = btoa(`${secretKey}:`);
  
  let endpoint = '';
  let body = {};

  switch (paymentData.payment_method) {
    case 'CREDIT_CARD':
      endpoint = 'https://api.xendit.co/credit_card_charges';
      body = {
        token_id: (paymentData as any).token_id,
        amount: paymentData.amount,
        external_id: `payment-${Date.now()}`,
        currency: paymentData.currency,
        description: paymentData.description || 'Subscription Payment'
      };
      break;
    
    case 'VIRTUAL_ACCOUNT':
      endpoint = 'https://api.xendit.co/callback_virtual_accounts';
      body = {
        external_id: `va-${Date.now()}`,
        bank_code: 'BCA', // Default to BCA
        name: 'Payment',
        expected_amount: paymentData.amount,
        expiration_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours from now
        description: paymentData.description || 'Subscription Payment'
      };
      break;
      
    case 'EWALLET':
      endpoint = 'https://api.xendit.co/ewallets/charges';
      body = {
        reference_id: `ewallet-${Date.now()}`,
        currency: paymentData.currency,
        amount: paymentData.amount,
        checkout_method: 'ONE_TIME_PAYMENT',
        channel_code: 'ID_OVO', // Default to OVO
        channel_properties: {
          success_redirect_url: paymentData.success_url,
          failure_redirect_url: paymentData.failure_url
        },
        customer: {
          email: paymentData.customer_email
        },
        metadata: {
          description: paymentData.description || 'Subscription Payment'
        }
      };
      break;
      
    case 'QR_CODE':
      endpoint = 'https://api.xendit.co/qr_codes';
      body = {
        external_id: `qr-${Date.now()}`,
        type: 'DYNAMIC',
        callback_url: paymentData.success_url,
        amount: paymentData.amount,
        currency: paymentData.currency
      };
      break;
      
    default:
      throw new Error(`Unsupported payment method: ${paymentData.payment_method}`);
  }

  console.log('Creating Xendit payment:', paymentData.payment_method, 'amount:', paymentData.amount);

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const error = await response.text();
    console.error('Xendit payment creation failed:', error);
    throw new Error(`Failed to create Xendit payment: ${error}`);
  }

  return response.json();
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

    const secretKey = Deno.env.get('XENDIT_SECRET_KEY');
    
    if (!secretKey) {
      console.error('Xendit secret key not found');
      return new Response(
        JSON.stringify({ error: 'Xendit integration not configured' }), 
        { 
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const paymentData: XenditPaymentRequest = await req.json();
    
    if (!paymentData.amount || !paymentData.currency || !paymentData.payment_method) {
      return new Response(
        JSON.stringify({ error: 'Missing required payment data' }), 
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        }
      );
    }

    const payment = await createXenditPayment(paymentData);

    console.log('Xendit payment created successfully:', payment.id || payment.external_id);

    return new Response(
      JSON.stringify(payment),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );

  } catch (error) {
    console.error('Error in create-xendit-payment:', error);
    return new Response(
      JSON.stringify({ error: error.message }), 
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});