-- Add review platform fields to public_profiles table
ALTER TABLE public.public_profiles 
ADD COLUMN IF NOT EXISTS tripadvisor_url TEXT,
ADD COLUMN IF NOT EXISTS trustpilot_url TEXT,
ADD COLUMN IF NOT EXISTS facebook_page_url TEXT;

-- Update the sync function to include the new fields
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
    tripadvisor_url,
    trustpilot_url,
    facebook_page_url,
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
    NEW.tripadvisor_url,
    NEW.trustpilot_url,
    NEW.facebook_page_url,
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
    tripadvisor_url = NEW.tripadvisor_url,
    trustpilot_url = NEW.trustpilot_url,
    facebook_page_url = NEW.facebook_page_url,
    logo_url = NEW.logo_url,
    banner_url = NEW.banner_url,
    is_public = COALESCE(NEW.username IS NOT NULL, false),
    updated_at = now();
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Recreate the trigger
DROP TRIGGER IF EXISTS sync_public_profile_trigger ON public.profiles;
CREATE TRIGGER sync_public_profile_trigger
  AFTER INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION sync_public_profile();