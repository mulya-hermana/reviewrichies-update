// Script to change user role to admin for mhrmna_@upi.edu
// Run with: deno run --allow-net --allow-env --allow-read make-user-admin.ts

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// Environment variables - you'll need to set these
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

// User email to make admin
const userEmail = 'mhrmna_@upi.edu';

console.log(`Making user with email ${userEmail} an admin...`);

async function makeUserAdmin() {
  try {
    // First, check if the user exists
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, email')
      .eq('email', userEmail)
      .single();

    if (userError) {
      console.error('Error finding user:', userError);
      throw userError;
    }

    if (!userData) {
      console.error(`User with email ${userEmail} not found`);
      throw new Error(`User with email ${userEmail} not found`);
    }

    const userId = userData.id;
    console.log(`Found user: ${userData.email} with ID: ${userId}`);

    // Insert or update user role to admin
    const { error: roleError } = await supabase
      .from('user_roles')
      .upsert({
        user_id: userId,
        role: 'admin'
      }, {
        onConflict: 'user_id, role'
      });

    if (roleError) {
      console.error('Error updating user role:', roleError);
      throw roleError;
    }

    console.log(`Successfully made user ${userEmail} an admin!`);

    // Verify the role was set correctly
    const { data: roleData, error: verifyError } = await supabase
      .from('user_roles')
      .select('user_id, role')
      .eq('user_id', userId)
      .eq('role', 'admin');

    if (verifyError) {
      console.error('Error verifying user role:', verifyError);
      throw verifyError;
    }

    if (roleData && roleData.length > 0) {
      console.log(`Verified: User ${userEmail} now has admin role`);
    } else {
      console.warn(`Warning: Could not verify admin role for user ${userEmail}`);
    }

    console.log('\n=== USER ROLE UPDATED SUCCESSFULLY ===');
    console.log(`Email: ${userEmail}`);
    console.log(`User ID: ${userId}`);
    console.log(`New Role: admin`);
    console.log('=====================================\n');

  } catch (error) {
    console.error('Error making user admin:', error);
    Deno.exit(1);
  }
}

// Run the function
makeUserAdmin();