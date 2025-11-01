-- Create admin_settings table for centralized admin configurations
CREATE TABLE public.admin_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  setting_key TEXT NOT NULL UNIQUE,
  setting_value JSONB,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for admin_settings
ALTER TABLE public.admin_settings ENABLE ROW LEVEL SECURITY;

-- Only admins can manage admin settings
CREATE POLICY "Only admins can manage admin settings" 
ON public.admin_settings 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create user_statistics table for tracking user metrics
CREATE TABLE public.user_statistics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  total_spins INTEGER DEFAULT 0,
  total_emails_collected INTEGER DEFAULT 0,
  total_coupons_issued INTEGER DEFAULT 0,
  total_review_clicks INTEGER DEFAULT 0,
  total_wheels_created INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS for user_statistics
ALTER TABLE public.user_statistics ENABLE ROW LEVEL SECURITY;

-- Users can view their own statistics
CREATE POLICY "Users can view their own statistics" 
ON public.user_statistics 
FOR SELECT 
USING (auth.uid() = user_id);

-- Admins can view all statistics
CREATE POLICY "Admins can view all statistics" 
ON public.user_statistics 
FOR SELECT 
USING (has_role(auth.uid(), 'admin'::app_role));

-- System can insert/update statistics
CREATE POLICY "System can manage statistics" 
ON public.user_statistics 
FOR ALL 
USING (true)
WITH CHECK (true);

-- Update payment_settings to be admin-only
DROP POLICY IF EXISTS "Only authenticated admins can manage payment settings" ON public.payment_settings;
CREATE POLICY "Only authenticated admins can manage payment settings" 
ON public.payment_settings 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create function to update user statistics
CREATE OR REPLACE FUNCTION update_user_statistics()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert or update user statistics based on the action
  IF TG_TABLE_NAME = 'spins' THEN
    INSERT INTO public.user_statistics (user_id, total_spins)
    SELECT w.user_id, 1
    FROM public.wheels w
    WHERE w.id = NEW.wheel_id
    ON CONFLICT (user_id)
    DO UPDATE SET 
      total_spins = user_statistics.total_spins + 1,
      updated_at = now();
      
    -- Update coupons issued if coupon_code exists
    IF NEW.coupon_code IS NOT NULL THEN
      INSERT INTO public.user_statistics (user_id, total_coupons_issued)
      SELECT w.user_id, 1
      FROM public.wheels w
      WHERE w.id = NEW.wheel_id
      ON CONFLICT (user_id)
      DO UPDATE SET 
        total_coupons_issued = user_statistics.total_coupons_issued + 1,
        updated_at = now();
    END IF;
  END IF;
  
  IF TG_TABLE_NAME = 'leads' THEN
    INSERT INTO public.user_statistics (user_id, total_emails_collected)
    SELECT w.user_id, 1
    FROM public.wheels w
    WHERE w.id = NEW.wheel_id
    ON CONFLICT (user_id)
    DO UPDATE SET 
      total_emails_collected = user_statistics.total_emails_collected + 1,
      updated_at = now();
  END IF;
  
  IF TG_TABLE_NAME = 'analytics_events' AND NEW.event_type = 'review_click' THEN
    INSERT INTO public.user_statistics (user_id, total_review_clicks)
    SELECT w.user_id, 1
    FROM public.wheels w
    WHERE w.id = NEW.wheel_id
    ON CONFLICT (user_id)
    DO UPDATE SET 
      total_review_clicks = user_statistics.total_review_clicks + 1,
      updated_at = now();
  END IF;
  
  IF TG_TABLE_NAME = 'wheels' THEN
    INSERT INTO public.user_statistics (user_id, total_wheels_created)
    VALUES (NEW.user_id, 1)
    ON CONFLICT (user_id)
    DO UPDATE SET 
      total_wheels_created = user_statistics.total_wheels_created + 1,
      updated_at = now();
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updating statistics
CREATE TRIGGER update_statistics_on_spin
  AFTER INSERT ON public.spins
  FOR EACH ROW EXECUTE FUNCTION update_user_statistics();

CREATE TRIGGER update_statistics_on_lead
  AFTER INSERT ON public.leads
  FOR EACH ROW EXECUTE FUNCTION update_user_statistics();

CREATE TRIGGER update_statistics_on_analytics
  AFTER INSERT ON public.analytics_events
  FOR EACH ROW EXECUTE FUNCTION update_user_statistics();

CREATE TRIGGER update_statistics_on_wheel
  AFTER INSERT ON public.wheels
  FOR EACH ROW EXECUTE FUNCTION update_user_statistics();

-- Create updated_at trigger for admin_settings
CREATE TRIGGER update_admin_settings_updated_at
  BEFORE UPDATE ON public.admin_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create updated_at trigger for user_statistics
CREATE TRIGGER update_user_statistics_updated_at
  BEFORE UPDATE ON public.user_statistics
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default PayPal settings for admin
INSERT INTO public.admin_settings (setting_key, setting_value, description) 
VALUES 
  ('paypal_client_id', '""', 'PayPal Client ID for payment processing'),
  ('paypal_client_secret', '""', 'PayPal Client Secret for payment processing'),
  ('paypal_environment', '"sandbox"', 'PayPal environment (sandbox or live)')
ON CONFLICT (setting_key) DO NOTHING;