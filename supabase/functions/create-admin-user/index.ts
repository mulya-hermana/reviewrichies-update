import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Parse the request body
    let requestData;
    try {
      requestData = await req.json();
    } catch (parseError) {
      console.error('Error parsing request body:', parseError);
      return new Response(
        JSON.stringify({ error: 'Invalid JSON in request body' }),
        { status: 400, headers: corsHeaders }
      )
    }

    const { email, password, display_name, business_name, business_phone, role, plan_id } = requestData;

    console.log('Creating user with data:', { email, display_name, business_name, business_phone, role, plan_id })

    if (!email || !password) {
      return new Response(
        JSON.stringify({ error: 'Email and password are required' }),
        { status: 400, headers: corsHeaders }
      )
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Create the user in auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        display_name,
        business_name
      }
    })

    if (authError) {
      console.error('Auth error:', authError)
      
      // Handle specific error cases
      if (authError.message.includes('already registered')) {
        return new Response(
          JSON.stringify({ error: 'A user with this email already exists' }),
          { status: 409, headers: corsHeaders }
        )
      }
      
      return new Response(
        JSON.stringify({ error: authError.message }),
        { status: 400, headers: corsHeaders }
      )
    }

    const userId = authData.user.id
    console.log('User created with ID:', userId)

    // Create profile
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        user_id: userId,
        display_name: display_name || '',
        business_name: business_name || '',
        business_phone: business_phone || '',
        subscription_status: plan_id ? 'active' : 'trial',
        trial_expiry: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      })

    if (profileError) {
      console.error('Profile error:', profileError)
      // Don't fail the whole operation if profile creation fails
    } else {
      console.log('Profile created successfully for user:', userId)
    }

    // Set user role
    const { error: roleError } = await supabase
      .from('user_roles')
      .insert({
        user_id: userId,
        role: role || 'user'
      })

    if (roleError) {
      console.error('Role error:', roleError)
      // Don't fail the whole operation if role setting fails
    } else {
      console.log('Role set successfully for user:', userId)
    }

    // Create subscription if plan_id provided
    if (plan_id) {
      const { error: subscriptionError } = await supabase
        .from('subscriptions')
        .insert({
          user_id: userId,
          plan_id,
          status: 'active',
          current_period_start: new Date().toISOString(),
          current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        })

      if (subscriptionError) {
        console.error('Subscription error:', subscriptionError)
        // Don't fail the whole operation if subscription creation fails
      } else {
        console.log('Subscription created successfully for user:', userId)
      }
    }

    return new Response(
      JSON.stringify({ 
        message: 'User created successfully',
        user_id: userId
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Function error:', error)
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      { status: 500, headers: corsHeaders }
    )
  }
})