import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { 
  CreditCard, 
  Wallet,
  Save,
  Upload
} from 'lucide-react';
import { toast } from 'sonner';

interface PaymentSettings {
  paypal: {
    enabled: boolean;
    client_id: string;
    client_secret: string;
    environment: 'sandbox' | 'live';
  };
  xendit: {
    enabled: boolean;
    secret_key: string;
    public_key: string;
    environment: 'test' | 'live';
  };
  manual_transfer: {
    enabled: boolean;
    instructions: string;
    bank_accounts: string[];
  };
  qris: {
    enabled: boolean;
    merchant_name: string;
    account_number: string;
    instructions: string;
    qris_image_url: string;
  };
  whatsapp: {
    enabled: boolean;
    phone_number: string;
    message_template: string;
    button_text: string;
  };
}

export default function PaymentConfiguration() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<PaymentSettings>({
    paypal: {
      enabled: false,
      client_id: '',
      client_secret: '',
      environment: 'sandbox'
    },
    xendit: {
      enabled: false,
      secret_key: '',
      public_key: '',
      environment: 'test'
    },
    manual_transfer: {
      enabled: false,
      instructions: 'Please transfer to the account below and send proof of payment',
      bank_accounts: []
    },
    qris: {
      enabled: false,
      merchant_name: '',
      account_number: '',
      instructions: 'Scan the QR code below to make payment',
      qris_image_url: ''
    },
    whatsapp: {
      enabled: false,
      phone_number: '',
      message_template: 'Hello, I would like to confirm my payment for order #ORDER_ID#.',
      button_text: 'Contact via WhatsApp'
    }
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPaymentSettings();
  }, []);

  const fetchPaymentSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('admin_settings')
        .select('*')
        .in('setting_key', [
          'paypal_settings',
          'xendit_settings',
          'manual_transfer_settings',
          'qris_settings'
        ]);

      if (error) throw error;

      // Parse settings
      data.forEach(setting => {
        try {
          const value = typeof setting.setting_value === 'string' 
            ? JSON.parse(setting.setting_value) 
            : setting.setting_value;
            
          switch (setting.setting_key) {
            case 'paypal_settings':
              setSettings(prev => ({
                ...prev,
                paypal: {
                  enabled: value.enabled || false,
                  client_id: value.client_id || '',
                  client_secret: value.client_secret || '',
                  environment: value.environment || 'sandbox'
                }
              }));
              break;
            case 'xendit_settings':
              setSettings(prev => ({
                ...prev,
                xendit: {
                  enabled: value.enabled || false,
                  secret_key: value.secret_key || '',
                  public_key: value.public_key || '',
                  environment: value.environment || 'test'
                }
              }));
              break;
            case 'manual_transfer_settings':
              setSettings(prev => ({
                ...prev,
                manual_transfer: {
                  enabled: value.enabled || false,
                  instructions: value.instructions || 'Please transfer to the account below and send proof of payment',
                  bank_accounts: Array.isArray(value.bank_accounts) ? value.bank_accounts : []
                }
              }));
              break;
            case 'qris_settings':
              setSettings(prev => ({
                ...prev,
                qris: {
                  enabled: value.enabled || false,
                  merchant_name: value.merchant_name || '',
                  account_number: value.account_number || '',
                  instructions: value.instructions || 'Scan the QR code below to make payment',
                  qris_image_url: value.qris_image_url || ''
                }
              }));
              break;
            case 'whatsapp_settings':
              setSettings(prev => ({
                ...prev,
                whatsapp: {
                  enabled: value.enabled || false,
                  phone_number: value.phone_number || '',
                  message_template: value.message_template || 'Hello, I would like to confirm my payment for order #ORDER_ID#.',
                  button_text: value.button_text || 'Contact via WhatsApp'
                }
              }));
              break;
          }
        } catch (e) {
          console.error(`Error parsing ${setting.setting_key}:`, e);
        }
      });
    } catch (error) {
      console.error('Error fetching payment settings:', error);
      toast.error('Failed to fetch payment settings');
    } finally {
      setLoading(false);
    }
  };

  const savePaymentSettings = async () => {
    setSaving(true);
    
    try {
      // Save PayPal settings
      const { error: paypalError } = await supabase
        .from('admin_settings')
        .upsert({
          setting_key: 'paypal_settings',
          setting_value: settings.paypal,
          description: 'PayPal payment gateway configuration'
        }, {
          onConflict: 'setting_key'
        });

      if (paypalError) throw paypalError;

      // Save Xendit settings
      const { error: xenditError } = await supabase
        .from('admin_settings')
        .upsert({
          setting_key: 'xendit_settings',
          setting_value: settings.xendit,
          description: 'Xendit payment gateway configuration'
        }, {
          onConflict: 'setting_key'
        });

      if (xenditError) throw xenditError;

      // Save Manual Transfer settings
      const { error: manualTransferError } = await supabase
        .from('admin_settings')
        .upsert({
          setting_key: 'manual_transfer_settings',
          setting_value: settings.manual_transfer,
          description: 'Manual bank transfer payment configuration'
        }, {
          onConflict: 'setting_key'
        });

      if (manualTransferError) throw manualTransferError;

      // Save QRIS settings
      const { error: qrisError } = await supabase
        .from('admin_settings')
        .upsert({
          setting_key: 'qris_settings',
          setting_value: settings.qris,
          description: 'QRIS static payment configuration'
        }, {
          onConflict: 'setting_key'
        });

      if (qrisError) throw qrisError;

      // Save WhatsApp settings
      const { error: whatsappError } = await supabase
        .from('admin_settings')
        .upsert({
          setting_key: 'whatsapp_settings',
          setting_value: settings.whatsapp,
          description: 'WhatsApp contact configuration for manual payments'
        }, {
          onConflict: 'setting_key'
        });

      if (whatsappError) throw whatsappError;

      toast.success('Payment settings saved successfully');
    } catch (error) {
      console.error('Error saving payment settings:', error);
      toast.error('Failed to save payment settings');
    } finally {
      setSaving(false);
    }
  };

  const handleQrisImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    // Validate file type and size
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      toast.error('Image size should be less than 5MB');
      return;
    }

    try {
      // Create a unique filename with user folder structure
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('business-assets')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('business-assets')
        .getPublicUrl(fileName);

      if (publicUrl) {
        setSettings(prev => ({
          ...prev,
          qris: {
            ...prev.qris,
            qris_image_url: publicUrl
          }
        }));
        toast.success('QRIS image uploaded successfully');
      } else {
        throw new Error('Failed to get public URL');
      }
    } catch (error: any) {
      console.error('Error uploading QRIS image:', error);
      toast.error(`Failed to upload QRIS image: ${error.message}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold gradient-text flex items-center gap-2">
          <CreditCard className="h-8 w-8" />
          Payment Configuration
        </h1>
        <p className="text-muted-foreground">Manage payment gateway settings and configurations</p>
      </div>

      <div className="grid gap-6">
        {/* PayPal Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              PayPal Integration
            </CardTitle>
            <CardDescription>
              Configure PayPal settings for payment processing
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Enable PayPal</Label>
                <div className="text-sm text-muted-foreground">
                  Enable PayPal payment processing
                </div>
              </div>
              <Switch 
                checked={settings.paypal.enabled}
                onCheckedChange={(checked) => setSettings(prev => ({
                  ...prev,
                  paypal: {
                    ...prev.paypal,
                    enabled: checked
                  }
                }))}
              />
            </div>

            {settings.paypal.enabled && (
              <div className="space-y-4 pt-4 border-t">
                <div className="space-y-2">
                  <Label htmlFor="paypal-client-id">PayPal Client ID</Label>
                  <Input
                    id="paypal-client-id"
                    type="text"
                    value={settings.paypal.client_id}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      paypal: {
                        ...prev.paypal,
                        client_id: e.target.value
                      }
                    }))}
                    placeholder="Enter PayPal Client ID"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="paypal-client-secret">PayPal Client Secret</Label>
                  <Input
                    id="paypal-client-secret"
                    type="password"
                    value={settings.paypal.client_secret}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      paypal: {
                        ...prev.paypal,
                        client_secret: e.target.value
                      }
                    }))}
                    placeholder="Enter PayPal Client Secret"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="paypal-environment">Environment</Label>
                  <Select 
                    value={settings.paypal.environment} 
                    onValueChange={(value) => setSettings(prev => ({
                      ...prev,
                      paypal: {
                        ...prev.paypal,
                        environment: value as 'sandbox' | 'live'
                      }
                    }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select environment" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sandbox">Sandbox (Testing)</SelectItem>
                      <SelectItem value="live">Live (Production)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Xendit Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              Xendit Integration
            </CardTitle>
            <CardDescription>
              Configure Xendit settings for Indonesian payment processing
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Enable Xendit</Label>
                <div className="text-sm text-muted-foreground">
                  Enable Xendit payment processing
                </div>
              </div>
              <Switch 
                checked={settings.xendit.enabled}
                onCheckedChange={(checked) => setSettings(prev => ({
                  ...prev,
                  xendit: {
                    ...prev.xendit,
                    enabled: checked
                  }
                }))}
              />
            </div>

            {settings.xendit.enabled && (
              <div className="space-y-4 pt-4 border-t">
                <div className="space-y-2">
                  <Label htmlFor="xendit-secret-key">Xendit Secret Key</Label>
                  <Input
                    id="xendit-secret-key"
                    type="password"
                    value={settings.xendit.secret_key}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      xendit: {
                        ...prev.xendit,
                        secret_key: e.target.value
                      }
                    }))}
                    placeholder="Enter Xendit Secret Key"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="xendit-public-key">Xendit Public Key</Label>
                  <Input
                    id="xendit-public-key"
                    type="text"
                    value={settings.xendit.public_key}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      xendit: {
                        ...prev.xendit,
                        public_key: e.target.value
                      }
                    }))}
                    placeholder="Enter Xendit Public Key"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="xendit-environment">Environment</Label>
                  <Select 
                    value={settings.xendit.environment} 
                    onValueChange={(value) => setSettings(prev => ({
                      ...prev,
                      xendit: {
                        ...prev.xendit,
                        environment: value as 'test' | 'live'
                      }
                    }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select environment" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="test">Test (Development)</SelectItem>
                      <SelectItem value="live">Live (Production)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Manual Transfer Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              Manual Bank Transfer
            </CardTitle>
            <CardDescription>
              Configure manual bank transfer payment method
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Enable Manual Transfer</Label>
                <div className="text-sm text-muted-foreground">
                  Enable manual bank transfer payment method
                </div>
              </div>
              <Switch 
                checked={settings.manual_transfer.enabled}
                onCheckedChange={(checked) => setSettings(prev => ({
                  ...prev,
                  manual_transfer: {
                    ...prev.manual_transfer,
                    enabled: checked
                  }
                }))}
              />
            </div>

            {settings.manual_transfer.enabled && (
              <div className="space-y-4 pt-4 border-t">
                <div className="space-y-2">
                  <Label htmlFor="transfer-instructions">Payment Instructions</Label>
                  <Textarea
                    id="transfer-instructions"
                    value={settings.manual_transfer.instructions}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      manual_transfer: {
                        ...prev.manual_transfer,
                        instructions: e.target.value
                      }
                    }))}
                    placeholder="Enter instructions for customers on how to make manual transfer"
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bank-accounts">Bank Account Information</Label>
                  <Textarea
                    id="bank-accounts"
                    value={settings.manual_transfer.bank_accounts.join('\n')}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      manual_transfer: {
                        ...prev.manual_transfer,
                        bank_accounts: e.target.value.split('\n').filter(account => account.trim())
                      }
                    }))}
                    placeholder="Bank Name: 123456789 (Account Holder Name)
Bank Name 2: 987654321 (Account Holder Name 2)"
                    rows={6}
                  />
                  <div className="text-sm text-muted-foreground">
                    Enter each bank account on a new line. Format: Bank Name: Account Number (Account Holder Name)
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* QRIS Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              QRIS Static Payment
            </CardTitle>
            <CardDescription>
              Configure QRIS static payment method
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Enable QRIS Payment</Label>
                <div className="text-sm text-muted-foreground">
                  Enable QRIS static payment method
                </div>
              </div>
              <Switch 
                checked={settings.qris.enabled}
                onCheckedChange={(checked) => setSettings(prev => ({
                  ...prev,
                  qris: {
                    ...prev.qris,
                    enabled: checked
                  }
                }))}
              />
            </div>

            {settings.qris.enabled && (
              <div className="space-y-4 pt-4 border-t">
                <div className="space-y-2">
                  <Label htmlFor="merchant-name">Merchant Name</Label>
                  <Input
                    id="merchant-name"
                    value={settings.qris.merchant_name}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      qris: {
                        ...prev.qris,
                        merchant_name: e.target.value
                      }
                    }))}
                    placeholder="Your business/merchant name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="account-number">Account Number</Label>
                  <Input
                    id="account-number"
                    value={settings.qris.account_number}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      qris: {
                        ...prev.qris,
                        account_number: e.target.value
                      }
                    }))}
                    placeholder="Your account number for reference"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="qris-instructions">Payment Instructions</Label>
                  <Textarea
                    id="qris-instructions"
                    value={settings.qris.instructions}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      qris: {
                        ...prev.qris,
                        instructions: e.target.value
                      }
                    }))}
                    placeholder="Enter instructions for customers on how to use QRIS"
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="qris-upload">QRIS Code Image</Label>
                  <div className="space-y-2">
                    <Input
                      id="qris-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleQrisImageUpload}
                    />
                    <div className="text-sm text-muted-foreground">
                      Upload your QRIS code image (JPG, PNG, WEBP). Max size: 5MB.
                    </div>
                    
                    {settings.qris.qris_image_url && (
                      <div className="mt-4">
                        <Label>Current QRIS Image:</Label>
                        <div className="mt-2 p-4 border rounded-lg">
                          <img 
                            src={settings.qris.qris_image_url} 
                            alt="QRIS Code" 
                            className="max-w-64 max-h-64 mx-auto"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* WhatsApp Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5" />
              WhatsApp Contact Configuration
            </CardTitle>
            <CardDescription>
              Configure WhatsApp contact for manual payment confirmations
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Enable WhatsApp Contact</Label>
                <div className="text-sm text-muted-foreground">
                  Enable WhatsApp contact button for manual payments
                </div>
              </div>
              <Switch 
                checked={settings.whatsapp.enabled}
                onCheckedChange={(checked) => setSettings(prev => ({
                  ...prev,
                  whatsapp: {
                    ...prev.whatsapp,
                    enabled: checked
                  }
                }))}
              />
            </div>

            {settings.whatsapp.enabled && (
              <div className="space-y-4 pt-4 border-t">
                <div className="space-y-2">
                  <Label htmlFor="whatsapp-phone">WhatsApp Phone Number</Label>
                  <Input
                    id="whatsapp-phone"
                    value={settings.whatsapp.phone_number}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      whatsapp: {
                        ...prev.whatsapp,
                        phone_number: e.target.value
                      }
                    }))}
                    placeholder="Enter WhatsApp phone number (e.g., +628123456789)"
                  />
                  <div className="text-sm text-muted-foreground">
                    Include country code (e.g., +62 for Indonesia)
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="whatsapp-message">Message Template</Label>
                  <Textarea
                    id="whatsapp-message"
                    value={settings.whatsapp.message_template}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      whatsapp: {
                        ...prev.whatsapp,
                        message_template: e.target.value
                      }
                    }))}
                    placeholder="Enter message template for customers"
                    rows={3}
                  />
                  <div className="text-sm text-muted-foreground">
                    Use #ORDER_ID# as a placeholder for the order ID
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="whatsapp-button-text">Button Text</Label>
                  <Input
                    id="whatsapp-button-text"
                    value={settings.whatsapp.button_text}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      whatsapp: {
                        ...prev.whatsapp,
                        button_text: e.target.value
                      }
                    }))}
                    placeholder="Contact via WhatsApp"
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button onClick={savePaymentSettings} disabled={saving}>
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save All Settings'}
          </Button>
        </div>
      </div>
    </div>
  );
}