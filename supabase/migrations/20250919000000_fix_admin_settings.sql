-- Ensure admin_settings table has proper structure and default values
-- This migration fixes any potential issues with the admin_settings table

-- Add missing columns if they don't exist
ALTER TABLE public.admin_settings 
ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'general';

-- Ensure proper RLS policies exist
DROP POLICY IF EXISTS "Only admins can manage admin settings" ON public.admin_settings;
CREATE POLICY "Only admins can manage admin settings" 
ON public.admin_settings 
FOR ALL 
USING (has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Insert or update default payment gateway settings with proper JSON structure
INSERT INTO public.admin_settings (setting_key, setting_value, description) 
VALUES 
  ('paypal_settings', '{"client_id": "", "client_secret": "", "environment": "sandbox", "enabled": false}', 'PayPal payment gateway configuration'),
  ('xendit_settings', '{"secret_key": "", "public_key": "", "environment": "test", "enabled": false, "webhook_token": ""}', 'Xendit payment gateway configuration'),
  ('manual_transfer_settings', '{"enabled": false, "bank_accounts": [], "instructions": "Please transfer to the account below and send proof of payment", "auto_confirm": false}', 'Manual bank transfer payment configuration'),
  ('qris_settings', '{"enabled": false, "qris_image_url": "", "merchant_name": "", "account_number": "", "instructions": "Scan the QR code below to make payment"}', 'QRIS static payment configuration'),
  ('whatsapp_settings', '{"enabled": false, "phone_number": "", "message_template": "Hello, I would like to confirm my payment for order #ORDER_ID#.", "button_text": "Contact via WhatsApp"}', 'WhatsApp contact configuration for manual payments')
ON CONFLICT (setting_key) 
DO UPDATE SET 
  setting_value = EXCLUDED.setting_value,
  description = EXCLUDED.description;

-- Ensure the update_updated_at_column function exists
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = now();
   RETURN NEW;
END;
$$ language 'plpgsql';

-- Ensure the trigger exists for admin_settings
DROP TRIGGER IF EXISTS update_admin_settings_updated_at ON public.admin_settings;
CREATE TRIGGER update_admin_settings_updated_at
  BEFORE UPDATE ON public.admin_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();