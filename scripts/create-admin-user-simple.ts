// Script to create admin user with email tutitato4@gmail.com using the existing create-admin function
// Run this script using: deno run --allow-net --allow-env --allow-read scripts/create-admin-user-simple.ts

// Get environment variables (you'll need to set these)
const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY');

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('Error: SUPABASE_URL and SUPABASE_ANON_KEY environment variables are required');
  Deno.exit(1);
}

// Admin user details
const adminEmail = 'tutitato4@gmail.com';
const adminPassword = 'AdminPass123!'; // Change this to a secure password

console.log(`Creating admin user with email: ${adminEmail}`);

async function createAdminUser() {
  try {
    // Call the create-admin function
    const response = await fetch(`${SUPABASE_URL}/functions/v1/create-admin`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
      },
      body: JSON.stringify({
        email: adminEmail,
        password: adminPassword
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Error creating admin user:', data);
      throw new Error(data.error || 'Failed to create admin user');
    }

    console.log('\n=== ADMIN USER CREATED SUCCESSFULLY ===');
    console.log(`Email: ${adminEmail}`);
    console.log(`Password: ${adminPassword}`);
    console.log(`User ID: ${data.userId}`);
    console.log('=====================================\n');
    console.log('Please change the password after first login for security.');

  } catch (error) {
    console.error('Error creating admin user:', error);
    Deno.exit(1);
  }
}

// Run the function
createAdminUser();