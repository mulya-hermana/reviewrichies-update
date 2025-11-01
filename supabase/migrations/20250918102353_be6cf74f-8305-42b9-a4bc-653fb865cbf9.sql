-- Create user_spins table to track IP-based spin limits
CREATE TABLE public.user_spins (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(user_id),
  ip_address INET NOT NULL,
  spin_date DATE NOT NULL DEFAULT CURRENT_DATE,
  spin_count INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(ip_address, spin_date, user_id)
);

-- Enable RLS
ALTER TABLE public.user_spins ENABLE ROW LEVEL SECURITY;

-- Create policies for user_spins
CREATE POLICY "Anyone can create spin records"
ON public.user_spins 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Users can view their own spin records"
ON public.user_spins 
FOR SELECT 
USING (user_id IN (
  SELECT profiles.user_id 
  FROM profiles 
  WHERE auth.uid() = profiles.user_id
));

-- Create vouchers table for generated QR codes  
CREATE TABLE public.vouchers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES profiles(user_id),
  reward_title TEXT NOT NULL,
  reward_description TEXT,
  qr_code_url TEXT,
  email TEXT,
  is_claimed BOOLEAN DEFAULT false,
  claimed_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE,
  scan_limit INTEGER DEFAULT 1,
  scan_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS  
ALTER TABLE public.vouchers ENABLE ROW LEVEL SECURITY;

-- Create policies for vouchers
CREATE POLICY "Anyone can view vouchers by code"
ON public.vouchers 
FOR SELECT 
USING (true);

CREATE POLICY "Users can create vouchers"
ON public.vouchers 
FOR INSERT 
WITH CHECK (user_id IN (
  SELECT profiles.user_id 
  FROM profiles 
  WHERE auth.uid() = profiles.user_id
));

CREATE POLICY "Users can update their vouchers"
ON public.vouchers 
FOR UPDATE 
USING (user_id IN (
  SELECT profiles.user_id 
  FROM profiles 
  WHERE auth.uid() = profiles.user_id
));

-- Add username field to profiles for public URLs
ALTER TABLE public.profiles 
ADD COLUMN username TEXT UNIQUE;

-- Create index on username for faster lookups
CREATE INDEX profiles_username_idx ON public.profiles(username);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at columns
CREATE TRIGGER update_user_spins_updated_at
BEFORE UPDATE ON public.user_spins
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_vouchers_updated_at  
BEFORE UPDATE ON public.vouchers
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();