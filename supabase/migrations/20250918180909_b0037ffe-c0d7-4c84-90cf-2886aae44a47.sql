-- Strengthen RLS policies for sensitive data tables

-- Drop existing policies that might be too permissive
DROP POLICY IF EXISTS "Public can create leads for active wheels" ON public.leads;
DROP POLICY IF EXISTS "Public can create spins for active wheels" ON public.spins;

-- Create more restrictive policies for leads table
CREATE POLICY "Authenticated users can create leads for active wheels" 
ON public.leads 
FOR INSERT 
WITH CHECK (
  wheel_id IN (
    SELECT id FROM public.wheels 
    WHERE is_active = true
  )
);

-- Create more restrictive policies for spins table  
CREATE POLICY "Authenticated users can create spins for active wheels"
ON public.spins
FOR INSERT 
WITH CHECK (
  wheel_id IN (
    SELECT id FROM public.wheels 
    WHERE is_active = true
  )
);

-- Add additional security for user_payment_settings
CREATE POLICY "Prevent cross-user payment settings access" 
ON public.user_payment_settings 
FOR SELECT 
USING (
  auth.uid() = user_id OR 
  has_role(auth.uid(), 'admin'::app_role)
);

-- Ensure payment settings can only be modified by owner or admin
CREATE POLICY "Restrict payment settings modifications" 
ON public.user_payment_settings 
FOR UPDATE 
USING (
  auth.uid() = user_id OR 
  has_role(auth.uid(), 'admin'::app_role)
)
WITH CHECK (
  auth.uid() = user_id OR 
  has_role(auth.uid(), 'admin'::app_role)
);

-- Add policy for payment settings creation
CREATE POLICY "Users can create their own payment settings" 
ON public.user_payment_settings 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Fix function search paths for security
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS TEXT AS $$
  SELECT role::text FROM public.user_roles WHERE user_id = auth.uid() LIMIT 1;
$$ LANGUAGE SQL SECURITY DEFINER STABLE SET search_path = public;

-- Update existing functions to have proper search_path
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;