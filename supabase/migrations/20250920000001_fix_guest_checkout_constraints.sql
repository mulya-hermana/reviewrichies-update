-- Fix checkout_sessions table constraints to properly support guest checkout
-- This migration ensures the foreign key constraint allows NULL user_id

-- Drop existing constraint if it exists
ALTER TABLE public.checkout_sessions 
DROP CONSTRAINT IF EXISTS checkout_sessions_user_id_fkey;

-- Add new constraint that allows NULL user_id
ALTER TABLE public.checkout_sessions 
ADD CONSTRAINT checkout_sessions_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE 
NOT VALID;