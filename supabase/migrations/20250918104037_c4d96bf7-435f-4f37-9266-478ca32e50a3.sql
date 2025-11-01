-- Add missing username column to profiles table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS username text UNIQUE;

-- Create wheels table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.wheels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  is_active boolean DEFAULT true,
  background_color text DEFAULT '#ffffff',
  text_color text DEFAULT '#000000',
  logo_url text,
  thank_you_message text DEFAULT 'Thank you for spinning!',
  google_review_url text,
  facebook_page_url text,
  website_url text,
  spin_limit_per_user integer DEFAULT 1,
  require_email boolean DEFAULT true,
  require_phone boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on wheels
ALTER TABLE public.wheels ENABLE ROW LEVEL SECURITY;

-- Create rewards table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.rewards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wheel_id uuid NOT NULL REFERENCES public.wheels(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  type text NOT NULL DEFAULT 'discount',
  value text,
  color text DEFAULT '#ff6b6b',
  probability integer NOT NULL DEFAULT 10,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on rewards
ALTER TABLE public.rewards ENABLE ROW LEVEL SECURITY;

-- Create coupons table for voucher management
CREATE TABLE IF NOT EXISTS public.coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wheel_id uuid NOT NULL REFERENCES public.wheels(id) ON DELETE CASCADE,
  code text NOT NULL UNIQUE,
  title text NOT NULL,
  description text,
  discount_type text DEFAULT 'percentage',
  discount_value numeric DEFAULT 0,
  min_purchase_amount numeric DEFAULT 0,
  usage_limit integer DEFAULT 1,
  usage_count integer DEFAULT 0,
  expires_at timestamp with time zone,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on coupons
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;

-- Update vouchers table to link with wheels
ALTER TABLE public.vouchers ADD COLUMN IF NOT EXISTS wheel_id uuid REFERENCES public.wheels(id);