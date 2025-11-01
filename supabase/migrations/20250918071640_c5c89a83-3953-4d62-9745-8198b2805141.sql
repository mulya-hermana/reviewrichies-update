-- Create admin user creation function with service role (run manually once)
-- This is a one-time setup migration to create the admin account

-- First, let's create the admin user via Edge Function
-- The Edge Function will be called manually once to create admin@example.com

-- Update the handle_new_user function to not auto-assign business_owner role anymore
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  -- Insert profile
  INSERT INTO public.profiles (user_id, display_name, avatar_url, business_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name'),
    NEW.raw_user_meta_data ->> 'avatar_url',
    NEW.raw_user_meta_data ->> 'business_name'
  );
  
  -- Assign user role by default (users need to subscribe to become business_owner)
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');
  
  RETURN NEW;
END;
$$;