-- SQL script to change user role to admin for mhrmna_@upi.edu
-- Run this in your Supabase SQL editor

-- First, check if the user exists
SELECT id, email, created_at 
FROM auth.users 
WHERE email = 'mhrmna_@upi.edu';

-- If the user exists, get their user ID
-- Then insert or update their role in the user_roles table
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::app_role
FROM auth.users
WHERE email = 'mhrmna_@upi.edu'
ON CONFLICT (user_id, role) DO UPDATE
SET role = 'admin'::app_role;

-- Verify the role was set correctly
SELECT ur.user_id, u.email, ur.role, ur.created_at
FROM public.user_roles ur
JOIN auth.users u ON ur.user_id = u.id
WHERE u.email = 'mhrmna_@upi.edu';