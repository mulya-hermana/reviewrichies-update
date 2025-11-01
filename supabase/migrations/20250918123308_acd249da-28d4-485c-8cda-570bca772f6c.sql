-- Add payment settings table
CREATE TABLE IF NOT EXISTS public.payment_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL,
  client_id TEXT,
  client_secret TEXT,
  webhook_secret TEXT,
  is_enabled BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, provider)
);

-- Enable RLS
ALTER TABLE public.payment_settings ENABLE ROW LEVEL SECURITY;

-- Create policies for payment settings
CREATE POLICY "Users can manage their payment settings" ON public.payment_settings
FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all payment settings" ON public.payment_settings
FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));

-- Add membership duration to subscription_plans
ALTER TABLE public.subscription_plans ADD COLUMN IF NOT EXISTS membership_duration_days INTEGER DEFAULT 30;

-- Add more admin settings for global configuration
ALTER TABLE public.admin_settings ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'general';

-- Create reset password tokens table
CREATE TABLE IF NOT EXISTS public.password_reset_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS for password reset tokens
ALTER TABLE public.password_reset_tokens ENABLE ROW LEVEL SECURITY;

-- Add trigger for updated_at on payment_settings
CREATE TRIGGER update_payment_settings_updated_at
  BEFORE UPDATE ON public.payment_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert admin user (will create via edge function for security)
-- This is handled by the create-admin-user edge function