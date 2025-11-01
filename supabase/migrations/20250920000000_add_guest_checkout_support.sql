-- Update checkout_sessions table to support guest checkout
-- Make user_id nullable and add guest_email field

-- Add guest_email column for guest users
ALTER TABLE public.checkout_sessions 
ADD COLUMN IF NOT EXISTS guest_email TEXT,
ADD COLUMN IF NOT EXISTS guest_name TEXT,
ADD COLUMN IF NOT EXISTS guest_business_name TEXT,
ADD COLUMN IF NOT EXISTS guest_password TEXT;

-- Make user_id nullable to support guest checkout
ALTER TABLE public.checkout_sessions 
ALTER COLUMN user_id DROP NOT NULL;

-- Update RLS policies to allow guest sessions
DROP POLICY IF EXISTS "Users can create their own checkout sessions" ON public.checkout_sessions;
CREATE POLICY "Users can create their own checkout sessions"
ON public.checkout_sessions
FOR INSERT 
WITH CHECK (auth.uid() = user_id OR (user_id IS NULL AND guest_email IS NOT NULL));

-- Update the foreign key constraint to allow NULL user_id
ALTER TABLE public.checkout_sessions 
DROP CONSTRAINT IF EXISTS checkout_sessions_user_id_fkey;

-- Add a new constraint that allows NULL user_id
ALTER TABLE public.checkout_sessions 
ADD CONSTRAINT checkout_sessions_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE 
NOT VALID;

-- Create a function to handle guest checkout session creation
CREATE OR REPLACE FUNCTION create_guest_checkout_session(
  p_plan_id UUID,
  p_amount NUMERIC,
  p_currency TEXT,
  p_guest_email TEXT,
  p_guest_name TEXT,
  p_guest_business_name TEXT,
  p_guest_password TEXT
)
RETURNS UUID AS $$
DECLARE
  session_id UUID;
BEGIN
  INSERT INTO public.checkout_sessions (
    plan_id,
    amount,
    currency,
    guest_email,
    guest_name,
    guest_business_name,
    guest_password,
    status
  ) VALUES (
    p_plan_id,
    p_amount,
    p_currency,
    p_guest_email,
    p_guest_name,
    p_guest_business_name,
    p_guest_password,
    'pending'
  )
  RETURNING id INTO session_id;
  
  RETURN session_id;
END;
$$ LANGUAGE plpgsql;

-- Create a function to convert guest session to user session after account creation
CREATE OR REPLACE FUNCTION convert_guest_session_to_user_session(
  p_session_id UUID,
  p_user_id UUID
)
RETURNS VOID AS $$
BEGIN
  UPDATE public.checkout_sessions
  SET user_id = p_user_id,
      guest_email = NULL,
      guest_name = NULL,
      guest_business_name = NULL,
      guest_password = NULL
  WHERE id = p_session_id;
END;
$$ LANGUAGE plpgsql;