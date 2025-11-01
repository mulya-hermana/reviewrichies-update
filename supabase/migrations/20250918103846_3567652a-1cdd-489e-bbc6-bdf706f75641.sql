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

-- Create RLS policies for wheels
CREATE POLICY IF NOT EXISTS "Users can create wheels" ON public.wheels
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can view their own wheels" ON public.wheels
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can update their own wheels" ON public.wheels
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Anyone can view active public wheels by slug" ON public.wheels
  FOR SELECT USING (is_active = true);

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

-- Create RLS policies for rewards
CREATE POLICY IF NOT EXISTS "Users can manage rewards for their wheels" ON public.rewards
  FOR ALL USING (wheel_id IN (
    SELECT id FROM public.wheels WHERE auth.uid() = user_id
  ));

CREATE POLICY IF NOT EXISTS "Anyone can view rewards for public wheels" ON public.wheels
  FOR SELECT USING (wheel_id IN (
    SELECT id FROM public.wheels WHERE is_active = true
  ));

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

-- Create RLS policies for coupons
CREATE POLICY IF NOT EXISTS "Users can manage coupons for their wheels" ON public.coupons
  FOR ALL USING (wheel_id IN (
    SELECT id FROM public.wheels WHERE auth.uid() = user_id
  ));

CREATE POLICY IF NOT EXISTS "Anyone can view active coupons" ON public.coupons
  FOR SELECT USING (is_active = true AND (expires_at IS NULL OR expires_at > now()));

-- Update vouchers table to link with wheels
ALTER TABLE public.vouchers ADD COLUMN IF NOT EXISTS wheel_id uuid REFERENCES public.wheels(id);

-- Add trigger to update updated_at columns
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Add triggers for updated_at
DROP TRIGGER IF EXISTS update_wheels_updated_at ON public.wheels;
CREATE TRIGGER update_wheels_updated_at
  BEFORE UPDATE ON public.wheels
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_rewards_updated_at ON public.rewards;
CREATE TRIGGER update_rewards_updated_at
  BEFORE UPDATE ON public.rewards
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_coupons_updated_at ON public.coupons;
CREATE TRIGGER update_coupons_updated_at
  BEFORE UPDATE ON public.coupons
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();