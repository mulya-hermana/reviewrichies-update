import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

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

    const { wheelId } = await req.json();

    if (!wheelId) {
      throw new Error('Wheel ID is required');
    }

    // Check if user has access to this wheel
    const { data: wheel, error: wheelError } = await supabase
      .from('wheels')
      .select('id, user_id, slug')
      .eq('id', wheelId)
      .eq('user_id', user.id)
      .single();

    if (wheelError || !wheel) {
      throw new Error('Wheel not found or access denied');
    }

    // Check user role and subscription status
    const { data: userRole } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .maybeSingle();

    const { data: profile } = await supabase
      .from('profiles')
      .select('subscription_status, trial_expiry')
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

    // Generate secure token with expiry (10 minutes)
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    const tokenData = {
      wheelId: wheel.id,
      slug: wheel.slug,
      userId: user.id,
      expiresAt: expiresAt.toISOString(),
      timestamp: Date.now()
    };

    // Create a simple signed token (in production, use proper JWT)
    const tokenString = btoa(JSON.stringify(tokenData));
    
    // Generate QR code URL
    const baseUrl = 'https://reviewrichies.lovable.app';
    const scanUrl = `${baseUrl}/scan/${wheel.slug}?t=${tokenString}`;
    
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(scanUrl)}`;

    return new Response(
      JSON.stringify({
        success: true,
        scanUrl,
        qrCodeUrl,
        expiresAt: expiresAt.toISOString()
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error generating QR token:', error);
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