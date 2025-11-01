-- Fix RLS policies for spins table to protect sensitive data
DROP POLICY IF EXISTS "Anyone can create spins" ON public.spins;
DROP POLICY IF EXISTS "Users can view spins for their wheels" ON public.spins;

-- Create more restrictive policies for spins table
CREATE POLICY "System can create spins" 
ON public.spins 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Business owners can view spins for their wheels" 
ON public.spins 
FOR SELECT 
USING (
  wheel_id IN (
    SELECT wheels.id 
    FROM wheels 
    WHERE (
      auth.uid() = wheels.user_id 
      OR (
        wheels.team_id IS NOT NULL 
        AND auth.uid() IN (
          SELECT team_members.user_id 
          FROM team_members 
          WHERE team_members.team_id = wheels.team_id
        )
      )
    )
  )
);

-- Add is_admin field to profiles table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin boolean DEFAULT false;

-- Create admin management policies
CREATE POLICY "Admins can manage admin status" 
ON public.profiles 
FOR UPDATE 
USING (
  has_role(auth.uid(), 'admin'::app_role) 
  AND OLD.is_admin != NEW.is_admin
);

-- Add trial functionality to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS trial_expiry timestamp with time zone;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS subscription_status text DEFAULT 'trial';

-- Create leads table for capturing user information
CREATE TABLE IF NOT EXISTS public.leads (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  wheel_id uuid NOT NULL,
  name text,
  email text,
  phone text,
  user_ip_address inet,
  user_agent text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on leads table
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for leads table
CREATE POLICY "Business owners can view leads for their wheels" 
ON public.leads 
FOR SELECT 
USING (
  wheel_id IN (
    SELECT wheels.id 
    FROM wheels 
    WHERE (
      auth.uid() = wheels.user_id 
      OR (
        wheels.team_id IS NOT NULL 
        AND auth.uid() IN (
          SELECT team_members.user_id 
          FROM team_members 
          WHERE team_members.team_id = wheels.team_id
        )
      )
    )
  )
);

CREATE POLICY "System can create leads" 
ON public.leads 
FOR INSERT 
WITH CHECK (true);

-- Create payment_settings table for admin-only PayPal configuration
CREATE TABLE IF NOT EXISTS public.payment_settings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  paypal_client_id text,
  paypal_client_secret text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on payment_settings
ALTER TABLE public.payment_settings ENABLE ROW LEVEL SECURITY;

-- Only admins can manage payment settings
CREATE POLICY "Admins can manage payment settings" 
ON public.payment_settings 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Update handle_new_user function to include trial period
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- Insert profile with 7-day trial
  INSERT INTO public.profiles (
    user_id, 
    display_name, 
    avatar_url, 
    business_name,
    trial_expiry,
    subscription_status
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name'),
    NEW.raw_user_meta_data ->> 'avatar_url',
    NEW.raw_user_meta_data ->> 'business_name',
    NOW() + INTERVAL '7 days',
    'trial'
  );
  
  -- Assign user role by default
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');
  
  RETURN NEW;
END;
$function$;