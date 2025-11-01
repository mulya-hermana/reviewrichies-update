-- Add new payment method configurations to admin_settings
INSERT INTO admin_settings (setting_key, setting_value, description) VALUES 
  ('xendit_settings', '{
    "secret_key": "",
    "public_key": "",
    "environment": "test",
    "enabled": false,
    "webhook_token": ""
  }', 'Xendit payment gateway configuration'),
  ('manual_transfer_settings', '{
    "enabled": false,
    "bank_accounts": [],
    "instructions": "Please transfer to the account below and send proof of payment",
    "auto_confirm": false
  }', 'Manual bank transfer payment configuration'),
  ('qris_settings', '{
    "enabled": false,
    "qris_image_url": "",
    "merchant_name": "",
    "account_number": "",
    "instructions": "Scan the QR code below to make payment"
  }', 'QRIS static payment configuration')
ON CONFLICT (setting_key) DO NOTHING;