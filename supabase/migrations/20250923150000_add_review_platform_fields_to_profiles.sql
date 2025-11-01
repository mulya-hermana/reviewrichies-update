-- Add review platform fields to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS tripadvisor_url TEXT,
ADD COLUMN IF NOT EXISTS trustpilot_url TEXT,
ADD COLUMN IF NOT EXISTS facebook_page_url TEXT;

-- Update RLS policies if needed (they should automatically apply to new columns)