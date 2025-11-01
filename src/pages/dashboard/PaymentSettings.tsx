import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { 
  CreditCard, 
  DollarSign, 
  QrCode, 
  Settings, 
  Shield,
  Save,
  AlertTriangle
} from 'lucide-react';

interface PaymentSetting {
  id?: string;
  provider: string;
  client_id: string;
  client_secret: string;
  webhook_secret: string;
  is_enabled: boolean;
  metadata?: any;
}

const PaymentSettings = () => {
  const { user, userRole } = useAuth();
  const { toast } = useToast();
  const [paypalSettings, setPaypalSettings] = useState<PaymentSetting>({
    provider: 'paypal',
    client_id: '',
    client_secret: '',
    webhook_secret: '',
    is_enabled: false
  });
  const [xenditSettings, setXenditSettings] = useState<PaymentSetting>({
    provider: 'xendit',
    client_id: '',
    client_secret: '',
    webhook_secret: '',
    is_enabled: false
  });
  const [manualSettings, setManualSettings] = useState<PaymentSetting>({
    provider: 'manual_transfer',
    client_id: '',
    client_secret: '',
    webhook_secret: '',
    is_enabled: false,
    metadata: {
      bank_name: '',
      account_number: '',
      account_name: '',
      instructions: ''
    }
  });
  const [qrisSettings, setQrisSettings] = useState<PaymentSetting>({
    provider: 'qris_static',
    client_id: '',
    client_secret: '',
    webhook_secret: '',
    is_enabled: false,
    metadata: {
      qr_code_url: '',
      merchant_name: '',
      instructions: ''
    }
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      fetchPaymentSettings();
    }
  }, [user]);

  const fetchPaymentSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('user_payment_settings')
        .select('*')
        .eq('user_id', user?.id);

      if (error) throw error;

      data?.forEach((setting) => {
        switch (setting.provider) {
          case 'paypal':
            setPaypalSettings({
              id: setting.id,
              provider: setting.provider,
              client_id: setting.client_id || '',
              client_secret: setting.client_secret || '',
              webhook_secret: setting.webhook_secret || '',
              is_enabled: setting.is_enabled || false
            });
            break;
          case 'xendit':
            setXenditSettings({
              id: setting.id,
              provider: setting.provider,
              client_id: setting.client_id || '',
              client_secret: setting.client_secret || '',
              webhook_secret: setting.webhook_secret || '',
              is_enabled: setting.is_enabled || false
            });
            break;
          case 'manual_transfer':
            setManualSettings({
              id: setting.id,
              provider: setting.provider,
              client_id: setting.client_id || '',
              client_secret: setting.client_secret || '',
              webhook_secret: setting.webhook_secret || '',
              is_enabled: setting.is_enabled || false,
              metadata: (setting as any).metadata || {
                bank_name: '',
                account_number: '',
                account_name: '',
                instructions: ''
              }
            });
            break;
          case 'qris_static':
            setQrisSettings({
              id: setting.id,
              provider: setting.provider,
              client_id: setting.client_id || '',
              client_secret: setting.client_secret || '',
              webhook_secret: setting.webhook_secret || '',
              is_enabled: setting.is_enabled || false,
              metadata: (setting as any).metadata || {
                qr_code_url: '',
                merchant_name: '',
                instructions: ''
              }
            });
            break;
        }
      });
    } catch (error) {
      console.error('Error fetching payment settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const savePaymentSettings = async (settings: PaymentSetting) => {
    if (!user) return;
    
    setSaving(true);
    try {
      const upsertData = {
        user_id: user.id,
        provider: settings.provider,
        client_id: settings.client_id,
        client_secret: settings.client_secret,
        webhook_secret: settings.webhook_secret,
        is_enabled: settings.is_enabled,
        ...(settings.metadata && { metadata: settings.metadata })
      };

      if (settings.id) {
        const { error } = await supabase
          .from('user_payment_settings')
          .update(upsertData)
          .eq('id', settings.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('user_payment_settings')
          .insert(upsertData);
        if (error) throw error;
      }
      
      toast({
        title: "Settings Saved",
        description: `${settings.provider} settings have been updated successfully.`,
      });
      
      // Refresh settings to get the ID if it was a new insert
      fetchPaymentSettings();
    } catch (error) {
      console.error('Error saving payment settings:', error);
      toast({
        title: "Error", 
        description: "Failed to save payment settings. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleProvider = async (provider: string, enabled: boolean) => {
    let settings: PaymentSetting;
    
    switch (provider) {
      case 'paypal':
        settings = { ...paypalSettings, is_enabled: enabled };
        setPaypalSettings(settings);
        break;
      case 'xendit':
        settings = { ...xenditSettings, is_enabled: enabled };
        setXenditSettings(settings);
        break;
      case 'manual_transfer':
        settings = { ...manualSettings, is_enabled: enabled };
        setManualSettings(settings);
        break;
      case 'qris_static':
        settings = { ...qrisSettings, is_enabled: enabled };
        setQrisSettings(settings);
        break;
      default:
        return;
    }

    await savePaymentSettings(settings);
  };

  // Check if user is admin
  if (userRole !== 'admin') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Access Denied</h1>
          <p className="text-muted-foreground">Only administrators can access payment settings.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Payment Settings</h1>
          <p className="text-muted-foreground">Loading payment configuration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold gradient-text">Payment Settings</h1>
        <p className="text-muted-foreground">Configure your payment methods and credentials</p>
      </div>

      {/* PayPal Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                PayPal
              </CardTitle>
              <CardDescription>Configure PayPal payment integration</CardDescription>
            </div>
            <Switch
              checked={paypalSettings.is_enabled}
              onCheckedChange={(checked) => toggleProvider('paypal', checked)}
            />
          </div>
        </CardHeader>
        {paypalSettings.is_enabled && (
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="paypal_client_id">Client ID</Label>
                <Input
                  id="paypal_client_id"
                  value={paypalSettings.client_id}
                  onChange={(e) => setPaypalSettings(prev => ({ ...prev, client_id: e.target.value }))}
                  placeholder="Your PayPal Client ID"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="paypal_client_secret">Client Secret</Label>
                <Input
                  id="paypal_client_secret"
                  type="password"
                  value={paypalSettings.client_secret}
                  onChange={(e) => setPaypalSettings(prev => ({ ...prev, client_secret: e.target.value }))}
                  placeholder="Your PayPal Client Secret"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="paypal_webhook_secret">Webhook Secret</Label>
              <Input
                id="paypal_webhook_secret"
                type="password"
                value={paypalSettings.webhook_secret}
                onChange={(e) => setPaypalSettings(prev => ({ ...prev, webhook_secret: e.target.value }))}
                placeholder="Your PayPal Webhook Secret"
              />
            </div>
            <Button onClick={() => savePaymentSettings(paypalSettings)} disabled={saving}>
              <Save className="mr-2 h-4 w-4" />
              {saving ? 'Saving...' : 'Save PayPal Settings'}
            </Button>
          </CardContent>
        )}
      </Card>

      {/* Xendit Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Xendit
              </CardTitle>
              <CardDescription>Configure Xendit payment integration for Indonesian payments</CardDescription>
            </div>
            <Switch
              checked={xenditSettings.is_enabled}
              onCheckedChange={(checked) => toggleProvider('xendit', checked)}
            />
          </div>
        </CardHeader>
        {xenditSettings.is_enabled && (
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="xendit_client_id">Public Key</Label>
                <Input
                  id="xendit_client_id"
                  value={xenditSettings.client_id}
                  onChange={(e) => setXenditSettings(prev => ({ ...prev, client_id: e.target.value }))}
                  placeholder="Your Xendit Public Key"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="xendit_client_secret">Secret Key</Label>
                <Input
                  id="xendit_client_secret"
                  type="password"
                  value={xenditSettings.client_secret}
                  onChange={(e) => setXenditSettings(prev => ({ ...prev, client_secret: e.target.value }))}
                  placeholder="Your Xendit Secret Key"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="xendit_webhook_secret">Webhook Secret</Label>
              <Input
                id="xendit_webhook_secret"
                type="password"
                value={xenditSettings.webhook_secret}
                onChange={(e) => setXenditSettings(prev => ({ ...prev, webhook_secret: e.target.value }))}
                placeholder="Your Xendit Webhook Secret"
              />
            </div>
            <Button onClick={() => savePaymentSettings(xenditSettings)} disabled={saving}>
              <Save className="mr-2 h-4 w-4" />
              {saving ? 'Saving...' : 'Save Xendit Settings'}
            </Button>
          </CardContent>
        )}
      </Card>

      {/* Manual Transfer Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Manual Bank Transfer
              </CardTitle>
              <CardDescription>Configure manual bank transfer payment method</CardDescription>
            </div>
            <Switch
              checked={manualSettings.is_enabled}
              onCheckedChange={(checked) => toggleProvider('manual_transfer', checked)}
            />
          </div>
        </CardHeader>
        {manualSettings.is_enabled && (
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="bank_name">Bank Name</Label>
                <Input
                  id="bank_name"
                  value={manualSettings.metadata?.bank_name || ''}
                  onChange={(e) => setManualSettings(prev => ({
                    ...prev,
                    metadata: { ...prev.metadata, bank_name: e.target.value }
                  }))}
                  placeholder="e.g., Bank BCA"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="account_number">Account Number</Label>
                <Input
                  id="account_number"
                  value={manualSettings.metadata?.account_number || ''}
                  onChange={(e) => setManualSettings(prev => ({
                    ...prev,
                    metadata: { ...prev.metadata, account_number: e.target.value }
                  }))}
                  placeholder="1234567890"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="account_name">Account Name</Label>
              <Input
                id="account_name"
                value={manualSettings.metadata?.account_name || ''}
                onChange={(e) => setManualSettings(prev => ({
                  ...prev,
                  metadata: { ...prev.metadata, account_name: e.target.value }
                }))}
                placeholder="Account Holder Name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="transfer_instructions">Payment Instructions</Label>
              <Textarea
                id="transfer_instructions"
                value={manualSettings.metadata?.instructions || ''}
                onChange={(e) => setManualSettings(prev => ({
                  ...prev,
                  metadata: { ...prev.metadata, instructions: e.target.value }
                }))}
                placeholder="Please transfer to the account above and send the receipt to confirm payment."
                rows={3}
              />
            </div>
            <Button onClick={() => savePaymentSettings(manualSettings)} disabled={saving}>
              <Save className="mr-2 h-4 w-4" />
              {saving ? 'Saving...' : 'Save Manual Transfer Settings'}
            </Button>
          </CardContent>
        )}
      </Card>

      {/* QRIS Static Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <QrCode className="h-5 w-5" />
                QRIS Static
              </CardTitle>
              <CardDescription>Configure static QRIS QR code for Indonesian payments</CardDescription>
            </div>
            <Switch
              checked={qrisSettings.is_enabled}
              onCheckedChange={(checked) => toggleProvider('qris_static', checked)}
            />
          </div>
        </CardHeader>
        {qrisSettings.is_enabled && (
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="qr_code_url">QR Code Image URL</Label>
                <Input
                  id="qr_code_url"
                  type="url"
                  value={qrisSettings.metadata?.qr_code_url || ''}
                  onChange={(e) => setQrisSettings(prev => ({
                    ...prev,
                    metadata: { ...prev.metadata, qr_code_url: e.target.value }
                  }))}
                  placeholder="https://example.com/qris.png"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="merchant_name">Merchant Name</Label>
                <Input
                  id="merchant_name"
                  value={qrisSettings.metadata?.merchant_name || ''}
                  onChange={(e) => setQrisSettings(prev => ({
                    ...prev,
                    metadata: { ...prev.metadata, merchant_name: e.target.value }
                  }))}
                  placeholder="Your Business Name"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="qris_instructions">Payment Instructions</Label>
              <Textarea
                id="qris_instructions"
                value={qrisSettings.metadata?.instructions || ''}
                onChange={(e) => setQrisSettings(prev => ({
                  ...prev,
                  metadata: { ...prev.metadata, instructions: e.target.value }
                }))}
                placeholder="Scan the QR code with any QRIS-enabled payment app and send the receipt to confirm payment."
                rows={3}
              />
            </div>
            <Button onClick={() => savePaymentSettings(qrisSettings)} disabled={saving}>
              <Save className="mr-2 h-4 w-4" />
              {saving ? 'Saving...' : 'Save QRIS Settings'}
            </Button>
          </CardContent>
        )}
      </Card>

      {/* Security Notice */}
      <Card className="border-orange-200 bg-orange-50/50 dark:border-orange-800 dark:bg-orange-950/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-orange-800 dark:text-orange-200">
            <Shield className="h-5 w-5" />
            Security Notice
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-start gap-2 text-orange-700 dark:text-orange-300">
            <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <p className="text-sm">
              Your payment credentials are encrypted and stored securely. Never share your API keys or secrets with unauthorized parties. 
              Always use production credentials only in live environments and test credentials for development.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentSettings;