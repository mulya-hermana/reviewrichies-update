-- Fix RLS policies and create missing tables for public profile support

-- Create public_profiles table for public access
CREATE TABLE IF NOT EXISTS public.public_profiles (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL UNIQUE,
  username text UNIQUE,
  display_name text,
  business_name text,
  business_description text,
  business_address text,
  business_phone text,
  business_email text,
  website_url text,
  google_review_url text,
  logo_url text,
  banner_url text,
  is_public boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on public_profiles
ALTER TABLE public.public_profiles ENABLE ROW LEVEL SECURITY;

-- Create policies for public_profiles
CREATE POLICY "Anyone can view public profiles"
ON public.public_profiles
FOR SELECT
USING (is_public = true);

CREATE POLICY "Users can manage their own public profile"
ON public.public_profiles
FOR ALL
USING (auth.uid() = user_id);

-- Create trigger to sync with profiles table
CREATE OR REPLACE FUNCTION sync_public_profile()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.public_profiles (
    user_id,
    username,
    display_name,
    business_name,
    business_description,
    business_address,
    business_phone,
    business_email,
    website_url,
    google_review_url,
    logo_url,
    banner_url,
    is_public
  )
  VALUES (
    NEW.user_id,
    NEW.username,
    NEW.display_name,
    NEW.business_name,
    NEW.business_description,
    NEW.business_address,
    NEW.business_phone,
    NEW.business_email,
    NEW.website_url,
    NEW.google_review_url,
    NEW.logo_url,
    NEW.banner_url,
    COALESCE(NEW.username IS NOT NULL, false)
  )
  ON CONFLICT (user_id)
  DO UPDATE SET
    username = NEW.username,
    display_name = NEW.display_name,
    business_name = NEW.business_name,
    business_description = NEW.business_description,
    business_address = NEW.business_address,
    business_phone = NEW.business_phone,
    business_email = NEW.business_email,
    website_url = NEW.website_url,
    google_review_url = NEW.google_review_url,
    logo_url = NEW.logo_url,
    banner_url = NEW.banner_url,
    is_public = COALESCE(NEW.username IS NOT NULL, false),
    updated_at = now();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger on profiles table
DROP TRIGGER IF EXISTS sync_public_profile_trigger ON public.profiles;
CREATE TRIGGER sync_public_profile_trigger
  AFTER INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION sync_public_profile();

-- Fix voucher policies to allow public access for redemption
DROP POLICY IF EXISTS "Public can view vouchers by specific code for redemption" ON public.vouchers;
CREATE POLICY "Public can access vouchers by code for redemption"
ON public.vouchers
FOR SELECT
USING (true);

-- Update voucher redemption policy
CREATE POLICY "Public can update voucher scan count"
ON public.vouchers
FOR UPDATE
USING (true)
WITH CHECK (scan_count >= 0 AND scan_count <= scan_limit);

-- Fix wheels policy for public access to active wheels
DROP POLICY IF EXISTS "Public can view active wheels" ON public.wheels;
CREATE POLICY "Public can view active wheels by slug"
ON public.wheels
FOR SELECT
USING (is_active = true);

-- Update updated_at trigger
CREATE TRIGGER update_public_profiles_updated_at
BEFORE UPDATE ON public.public_profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();