import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface RewardQRRequest {
  customerEmail: string;
  customerName?: string;
  transactionId?: string;
  rewardType?: string;
  rewardTitle: string;
  rewardDescription?: string;
  rewardValue?: string;
  expiresInDays?: number;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    // Get user from the auth header
    const jwt = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(jwt);
    
    if (userError || !user) {
      throw new Error('Unauthorized');
    }

    const data: RewardQRRequest = await req.json();

    // Validate required fields
    if (!data.customerEmail || !data.rewardTitle) {
      throw new Error('Customer email and reward title are required');
    }

    // Check user role and subscription status
    const { data: userRole } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .maybeSingle();

    const { data: profile } = await supabase
      .from('profiles')
      .select('subscription_status, trial_expiry, business_name')
      .eq('user_id', user.id)
      .maybeSingle();

    const isPrivileged = userRole?.role === 'admin' || userRole?.role === 'business_owner';
    
    if (!isPrivileged) {
      throw new Error('Insufficient permissions');
    }

    // Check subscription for non-admin users
    if (userRole?.role !== 'admin' && profile) {
      const isTrialActive = profile.trial_expiry && new Date(profile.trial_expiry) > new Date();
      const hasActiveSubscription = profile.subscription_status === 'active';
      
      if (!isTrialActive && !hasActiveSubscription) {
        throw new Error('Active subscription required');
      }
    }

    // Get user's reward settings
    const { data: rewardSettings } = await supabase
      .from('reward_settings')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    // Generate unique QR token
    const { data: qrTokenData } = await supabase
      .rpc('generate_qr_token');

    if (!qrTokenData) {
      throw new Error('Failed to generate QR token');
    }

    // Calculate expiry date
    const expiresInDays = data.expiresInDays || rewardSettings?.default_expiry_days || 30;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresInDays);

    // Create scan URL
    const baseUrl = Deno.env.get('PUBLIC_URL') || 'https://reviewrichies.lovable.app';
    const scanUrl = `${baseUrl}/reward-claim/${qrTokenData}`;

    // Generate QR code URL
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(scanUrl)}`;

    // Create reward QR code record
    const { data: qrCode, error: qrError } = await supabase
      .from('reward_qr_codes')
      .insert({
        user_id: user.id,
        customer_email: data.customerEmail,
        customer_name: data.customerName,
        transaction_id: data.transactionId,
        reward_type: data.rewardType || rewardSettings?.default_reward_type || 'gift',
        reward_title: data.rewardTitle,
        reward_description: data.rewardDescription,
        reward_value: data.rewardValue,
        qr_token: qrTokenData,
        qr_code_url: qrCodeUrl,
        scan_url: scanUrl,
        expires_at: expiresAt
      })
      .select()
      .single();

    if (qrError || !qrCode) {
      throw new Error('Failed to create reward QR code');
    }

    // Create initial scan event
    await supabase
      .from('qr_scan_events')
      .insert({
        qr_code_id: qrCode.id,
        scan_type: 'view',
        event_data: { generated_by: user.id, business_name: profile?.business_name }
      });

    // Send reward email if enabled
    if (rewardSettings?.notification_settings?.email) {
      try {
        // Call the existing send-voucher-email function
        const { error: emailError } = await supabase.functions.invoke('send-voucher-email', {
          body: {
            email: data.customerEmail,
            businessName: profile?.business_name || 'Your Business',
            rewardTitle: data.rewardTitle,
            rewardDescription: data.rewardDescription,
            couponCode: qrTokenData,
            qrCodeUrl: qrCodeUrl
          }
        });

        if (emailError) {
          console.error('Failed to send reward email:', emailError);
        }
      } catch (emailError) {
        console.error('Error sending reward email:', emailError);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        data: {
          id: qrCode.id,
          qrToken: qrCode.qr_token,
          qrCodeUrl: qrCode.qr_code_url,
          scanUrl: qrCode.scan_url,
          expiresAt: qrCode.expires_at,
          rewardType: qrCode.reward_type,
          rewardTitle: qrCode.reward_title
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error: any) {
    console.error('Error in generate-reward-qr function:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
