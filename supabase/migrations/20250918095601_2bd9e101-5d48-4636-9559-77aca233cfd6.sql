-- Add admin settings for payment gateways
-- Update admin_settings table to support payment gateway configurations

-- Insert default PayPal settings
INSERT INTO public.admin_settings (setting_key, setting_value, description)
VALUES (
  'paypal_settings',
  '{"client_id": "", "client_secret": "", "environment": "sandbox", "enabled": false}',
  'PayPal payment gateway configuration'
) ON CONFLICT (setting_key) DO NOTHING;

-- Insert default Xendit settings  
INSERT INTO public.admin_settings (setting_key, setting_value, description)
VALUES (
  'xendit_settings',
  '{"secret_key": "", "public_key": "", "environment": "test", "enabled": false}',
  'Xendit payment gateway configuration'
) ON CONFLICT (setting_key) DO NOTHING;