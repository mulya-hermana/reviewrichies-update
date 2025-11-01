// Script to create admin user with email tutitato4@gmail.com
// Run this script using: deno run --allow-net --allow-env --allow-read create-admin-user.ts

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';

// Get environment variables (you'll need to set these)
const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Error: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables are required');
  Deno.exit(1);
}

// Initialize Supabase client with service role key (admin privileges)
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Admin user details
const adminEmail = 'tutitato4@gmail.com';
const adminPassword = 'AdminPass123!'; // Change this to a secure password

console.log(`Creating admin user with email: ${adminEmail}`);

async function createAdminUser() {
  try {
    // Create the user in auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
      user_metadata: {
        full_name: 'Tutik Admin',
        display_name: 'Tutik Admin',
        business_name: 'Admin Account'
      }
    });

    if (authError) {
      console.error('Auth error:', authError);
      throw authError;
    }

    const userId = authData.user.id;
    console.log('User created successfully with ID:', userId);

    // Create profile entry
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        user_id: userId,
        display_name: 'Tutik Admin',
        business_name: 'Admin Account',
        subscription_status: 'active',
        trial_expiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString() // 1 year trial
      });

    if (profileError) {
      console.error('Profile creation error:', profileError);
      throw profileError;
    }

    console.log('Profile created successfully');

    // Assign admin role
    const { error: roleError } = await supabase
      .from('user_roles')
      .insert({
        user_id: userId,
        role: 'admin'
      });

    if (roleError) {
      console.error('Role assignment error:', roleError);
      throw roleError;
    }

    console.log('Admin role assigned successfully');

    // Create subscription (optional, but good for completeness)
    const { data: plansData, error: plansError } = await supabase
      .from('subscription_plans')
      .select('id')
      .eq('name', 'Enterprise')
      .single();

    if (plansError) {
      console.warn('Could not find Enterprise plan, using first available plan');
      const { data: allPlans, error: allPlansError } = await supabase
        .from('subscription_plans')
        .select('id')
        .eq('active', true)
        .limit(1);

      if (allPlansError) {
        console.warn('Could not find any active plans');
      } else if (allPlans && allPlans.length > 0) {
        const planId = allPlans[0].id;
        const { error: subscriptionError } = await supabase
          .from('subscriptions')
          .insert({
            user_id: userId,
            plan_id: planId,
            status: 'active',
            payment_method: 'manual_transfer',
            current_period_start: new Date().toISOString(),
            current_period_end: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString() // 1 year
          });

        if (subscriptionError) {
          console.warn('Subscription creation error:', subscriptionError);
        } else {
          console.log('Subscription created successfully');
        }
      }
    } else if (plansData) {
      const planId = plansData.id;
      const { error: subscriptionError } = await supabase
        .from('subscriptions')
        .insert({
          user_id: userId,
          plan_id: planId,
          status: 'active',
          payment_method: 'manual_transfer',
          current_period_start: new Date().toISOString(),
          current_period_end: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString() // 1 year
        });

      if (subscriptionError) {
        console.warn('Subscription creation error:', subscriptionError);
      } else {
        console.log('Subscription created successfully');
      }
    }

    console.log('\n=== ADMIN USER CREATED SUCCESSFULLY ===');
    console.log(`Email: ${adminEmail}`);
    console.log(`Password: ${adminPassword}`);
    console.log(`User ID: ${userId}`);
    console.log('=====================================\n');
    console.log('Please change the password after first login for security.');

  } catch (error) {
    console.error('Error creating admin user:', error);
    Deno.exit(1);
  }
}

// Run the function
createAdminUser();