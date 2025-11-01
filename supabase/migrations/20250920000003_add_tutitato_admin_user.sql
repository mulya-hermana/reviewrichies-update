-- SQL script to create admin user with email tutitato4@gmail.com
-- Run this directly in your Supabase SQL editor

-- First, create the user in auth.users table (this would normally be done via the auth API)
-- Note: This is a simplified version for demonstration. In practice, you should use the Supabase auth API.

-- For now, let's create the user roles entry assuming the user already exists
-- You can get the user ID from your Supabase auth dashboard after creating the user

-- Insert user role as admin
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::app_role
FROM auth.users
WHERE email = 'tutitato4@gmail.com'
ON CONFLICT (user_id, role) DO UPDATE
SET role = 'admin'::app_role;

-- Also ensure the user has a profile
INSERT INTO public.profiles (user_id, display_name, business_name, subscription_status)
SELECT id, 'Tutik Admin', 'Admin Account', 'active'
FROM auth.users
WHERE email = 'tutitato4@gmail.com'
ON CONFLICT (user_id) DO UPDATE
SET display_name = EXCLUDED.display_name,
    business_name = EXCLUDED.business_name,
    subscription_status = EXCLUDED.subscription_status;

-- Create a subscription for the user (optional)
INSERT INTO public.subscriptions (user_id, plan_id, status, current_period_start, current_period_end)
SELECT 
  u.id,
  p.id,
  'active',
  NOW(),
  NOW() + INTERVAL '1 year'
FROM auth.users u
CROSS JOIN (
  SELECT id FROM public.subscription_plans 
  WHERE name = 'Enterprise' 
  LIMIT 1
) p
WHERE u.email = 'tutitato4@gmail.com'
ON CONFLICT (user_id, plan_id) DO UPDATE
SET status = 'active',
    current_period_start = NOW(),
    current_period_end = NOW() + INTERVAL '1 year';

-- If the user doesn't exist yet, you'll need to create them first using the Supabase auth API
-- Then run this script to assign the admin role