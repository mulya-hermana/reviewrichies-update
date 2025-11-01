import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  CreditCard, 
  CheckCircle, 
  Copy, 
  Shield, 
  Crown,
  ArrowLeft,
  Loader2,
  QrCode,
  Banknote,
  AlertTriangle,
  Calendar,
  Check,
  ExternalLink
} from 'lucide-react';

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price_monthly: number;
  price_yearly: number;
  max_spins_per_month: number;
  max_wheels: number;
  max_rewards_per_wheel: number;
  team_members_allowed: number;
  analytics_enabled: boolean;
  custom_branding: boolean;
  priority_support: boolean;
  features: any;
  active: boolean;
}

interface PaymentSettings {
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

interface CheckoutSession {
  id: string;
  user_id: string | null;
  plan_id: string;
  amount: number;
  currency: string;
  status: string;
  metadata: {
    payment_method: 'manual_transfer' | 'qris';
    [key: string]: any;
  };
  created_at: string;
  completed_at: string | null;
  guest_email: string | null;
  guest_name: string | null;
  guest_business_name: string | null;
  guest_password: string | null;
}

export default function OrderConfirmation() {
  // All hooks must be called at the top level, in the same order, every time
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<CheckoutSession | null>(null);
  const [plan, setPlan] = useState<SubscriptionPlan | null>(null);
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>({
    manual_transfer: {
      enabled: false,
      instructions: '',
      bank_accounts: []
    },
    qris: {
      enabled: false,
      merchant_name: '',
      account_number: '',
      instructions: '',
      qris_image_url: ''
    },
    whatsapp: {
      enabled: false,
      phone_number: '',
      message_template: '',
      button_text: 'Contact via WhatsApp'
    }
  });
  const [copied, setCopied] = useState(false);

  const sessionId = searchParams.get('session');
  console.log('=== ORDER CONFIRMATION COMPONENT INITIALIZED ===', { sessionId });

  // Early return for cases where we're redirecting
  if (!sessionId) {
    console.log('Rendering redirect UI because sessionId is missing');
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center space-y-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <div className="text-center">
                <h3 className="text-lg font-medium">Redirecting...</h3>
                <p className="text-muted-foreground text-sm">No order session found. Redirecting to billing page.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  console.log('Session ID exists, proceeding with component render', { sessionId });

  useEffect(() => {
    console.log('=== MAIN USE EFFECT TRIGGERED ===', { sessionId, user });
    if (sessionId) {
      fetchSessionDetails();
    }
  }, [sessionId, user]);

  const fetchSessionDetails = async () => {
    try {
      setLoading(true);
      console.log('Fetching session details for session:', sessionId);
      
      // Fetch checkout session
      const { data: sessionData, error: sessionError } = await supabase
        .from('checkout_sessions')
        .select('*')
        .eq('id', sessionId)
        .single();

      if (sessionError) throw sessionError;
      
      console.log('Fetched session data:', sessionData);
      
      // Only proceed if session is pending and payment method is manual_transfer or qris
      if (sessionData.status !== 'pending' || 
          (sessionData.metadata.payment_method !== 'manual_transfer' && 
           sessionData.metadata.payment_method !== 'qris')) {
        console.log('Invalid session status or payment method, redirecting to billing');
        navigate('/dashboard/billing');
        return;
      }
      
      // Check if session is expired (older than 3 days)
      const createdDate = new Date(sessionData.created_at);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - createdDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays > 3) {
        toast({
          title: "Order Expired",
          description: "This order has expired as it was not completed within 3 days. Please create a new order.",
          variant: "destructive",
        });
        // Try to delete the expired session
        await supabase
          .from('checkout_sessions')
          .delete()
          .eq('id', sessionId);
        navigate('/dashboard/billing');
        return;
      }
      
      setSession(sessionData);
      
      // Fetch plan details
      const { data: planData, error: planError } = await supabase
        .from('subscription_plans')
        .select('*')
        .eq('id', sessionData.plan_id)
        .single();

      if (planError) throw planError;
      console.log('Fetched plan data:', planData);
      setPlan(planData);
      
      // Fetch payment settings
      await fetchPaymentSettings();
      
    } catch (error) {
      console.error('Error fetching session details:', error);
      toast({
        title: "Error",
        description: "Failed to load order details",
        variant: "destructive",
      });
      navigate('/dashboard/billing');
    } finally {
      setLoading(false);
    }
  };

  const fetchPaymentSettings = async () => {
    try {
      const { data: settings, error } = await supabase
        .from('admin_settings')
        .select('setting_key, setting_value')
        .in('setting_key', ['manual_transfer_settings', 'qris_settings', 'whatsapp_settings']);

      if (error) throw error;

      console.log('Fetched payment settings for order confirmation:', settings);

      // Parse settings and update state
      settings?.forEach(setting => {
        try {
          const value = typeof setting.setting_value === 'object' 
            ? setting.setting_value 
            : JSON.parse(String(setting.setting_value));
            
          console.log(`Parsing ${setting.setting_key}:`, value);
            
          switch (setting.setting_key) {
            case 'manual_transfer_settings':
              setPaymentSettings(prev => ({
                ...prev,
                manual_transfer: {
                  enabled: value.enabled ?? prev.manual_transfer.enabled,
                  instructions: value.instructions || prev.manual_transfer.instructions,
                  bank_accounts: Array.isArray(value.bank_accounts) ? value.bank_accounts : prev.manual_transfer.bank_accounts
                }
              }));
              break;
            case 'qris_settings':
              setPaymentSettings(prev => ({
                ...prev,
                qris: {
                  enabled: value.enabled ?? prev.qris.enabled,
                  merchant_name: value.merchant_name || prev.qris.merchant_name,
                  account_number: value.account_number || prev.qris.account_number,
                  instructions: value.instructions || prev.qris.instructions,
                  qris_image_url: value.qris_image_url || prev.qris.qris_image_url
                }
              }));
              break;
            case 'whatsapp_settings':
              setPaymentSettings(prev => ({
                ...prev,
                whatsapp: {
                  enabled: value.enabled ?? prev.whatsapp.enabled,
                  phone_number: value.phone_number || prev.whatsapp.phone_number,
                  message_template: value.message_template || prev.whatsapp.message_template,
                  button_text: value.button_text || prev.whatsapp.button_text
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
      // Continue with defaults if settings can't be loaded
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast({
      title: "Copied!",
      description: "Payment details copied to clipboard",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const markAsPaid = async () => {
    if (!session) return;
    
    try {
      // Update session status to 'awaiting_confirmation'
      const { error } = await supabase
        .from('checkout_sessions')
        .update({
          status: 'awaiting_confirmation',
          metadata: {
            ...session.metadata,
            payment_confirmed_at: new Date().toISOString()
          }
        })
        .eq('id', session.id);

      if (error) throw error;

      toast({
        title: "Payment Marked as Paid",
        description: "We'll process your payment shortly. You'll receive a confirmation email.",
      });
      
      // Redirect to dashboard after a short delay
      setTimeout(() => {
        navigate('/dashboard');
      }, 3000);
      
    } catch (error) {
      console.error('Error updating session:', error);
      toast({
        title: "Error",
        description: "Failed to mark payment as paid. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Handle case where session is not found or invalid
  if (!loading && (!session || !plan)) {
    console.log('Rendering error UI because session or plan is missing', { session, plan });
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <h3 className="text-lg font-medium">Order Not Found</h3>
                <p className="text-muted-foreground text-sm">
                  We couldn't find the order details. This might be because:
                </p>
              </div>
              <ul className="text-left text-sm text-muted-foreground space-y-1 max-w-md mx-auto">
                <li>• The order session has expired (older than 3 days)</li>
                <li>• The order has already been processed</li>
                <li>• The order ID in the URL is invalid</li>
              </ul>
              <Button onClick={() => navigate('/dashboard/billing')} className="mt-2">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Billing
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  console.log('About to render main component JSX', { session, plan, paymentSettings });
  
  // Add null checks before rendering the main component
  if (!session || !plan) {
    if (!loading) {
      return (
        <div className="container mx-auto py-8">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6 text-destructive" />
                </div>
                <div>
                  <h3 className="text-lg font-medium">Order Not Found</h3>
                  <p className="text-muted-foreground text-sm">
                    We couldn't find the order details. This might be because:
                  </p>
                </div>
                <ul className="text-left text-sm text-muted-foreground space-y-1 max-w-md mx-auto">
                  <li>• The order session has expired (older than 3 days)</li>
                  <li>• The order has already been processed</li>
                  <li>• The order ID in the URL is invalid</li>
                </ul>
                <Button onClick={() => navigate('/dashboard/billing')} className="mt-2">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Billing
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }
    return null; // Still loading
  }
  
  return (
    <div className="container mx-auto py-8 max-w-4xl">
      <div className="mb-6">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/dashboard/billing')}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Plans
        </Button>
        <div>
          <h1 className="text-3xl font-bold gradient-text">Order Confirmation</h1>
          <p className="text-muted-foreground">Please complete your payment using the details below</p>
        </div>
      </div>

      {/* Expiration Warning */}
      {(() => {
        // Calculate expiration date (3 days from creation)
        const createdDate = new Date(session.created_at);
        const expirationDate = new Date(createdDate.getTime() + (3 * 24 * 60 * 60 * 1000));
        const timeLeft = expirationDate.getTime() - new Date().getTime();
        const daysLeft = Math.ceil(timeLeft / (1000 * 60 * 60 * 24));
        const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60));
        const minutesLeft = Math.floor(timeLeft / (1000 * 60));

        // Format expiration date
        const formattedExpirationDate = expirationDate.toLocaleDateString('id-ID', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });

        return (
          <Card className="border-destructive/50 bg-destructive/10 mb-6">
            <CardContent className="pt-4">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-destructive">Important: Order Expiration</h4>
                  <p className="text-sm text-destructive/80">
                    This order will expire in <strong>{daysLeft} day{daysLeft !== 1 ? 's' : ''}</strong> 
                    ({formattedExpirationDate}). Please complete your payment before this time 
                    to avoid losing your order.
                  </p>
                  {hoursLeft < 24 && (
                    <p className="text-sm text-destructive/80 mt-1">
                      <strong>Hurry!</strong> Less than {hoursLeft} hours ({minutesLeft} minutes) remaining.
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })()}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Order Details */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-primary" />
                  {plan?.name || 'Unknown Plan'}
                </CardTitle>
                <CardDescription>Order #{session?.id?.substring(0, 8) || 'N/A'}</CardDescription>
              </div>
              <Badge className="bg-primary text-primary-foreground">
                {session?.metadata?.payment_method === 'manual_transfer' ? 'Bank Transfer' : 'QRIS Payment'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <h4 className="font-medium">Order Summary</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Subscription Plan</span>
                  <span className="font-medium">{plan?.name || 'Unknown Plan'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Amount</span>
                  <span className="font-medium">${session?.amount || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>Payment Method</span>
                  <span className="font-medium">
                    {session?.metadata?.payment_method === 'manual_transfer' ? 'Bank Transfer' : 'QRIS Payment'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Date</span>
                  <span className="font-medium">
                    {session?.created_at ? new Date(session.created_at).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <h4 className="font-medium">Status</h4>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span className="text-sm">Awaiting Payment</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Your order is confirmed. Please complete the payment using the details provided.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Payment Instructions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {session?.metadata?.payment_method === 'manual_transfer' ? (
                <>
                  <Banknote className="h-5 w-5" />
                  Bank Transfer Instructions
                </>
              ) : (
                <>
                  <QrCode className="h-5 w-5" />
                  QRIS Payment Instructions
                </>
              )}
            </CardTitle>
            <CardDescription>
              {session?.metadata?.payment_method === 'manual_transfer' 
                ? 'Complete your payment using bank transfer' 
                : 'Scan the QR code to complete your payment'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {session?.metadata?.payment_method === 'manual_transfer' ? (
              <>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Transfer Details</h4>
                    <div className="bg-muted p-4 rounded-lg space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Amount to Transfer</span>
                        <div>
                          <span className="font-bold">${session?.amount || 0}</span>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="ml-2 h-6 w-6 p-0"
                            onClick={() => copyToClipboard((session?.amount || 0).toString())}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <Separator />
                      {paymentSettings?.manual_transfer?.bank_accounts?.map((account, index) => (
                        <div key={index} className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm">Bank Account</span>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="ml-2 h-6 w-6 p-0"
                              onClick={() => copyToClipboard(account)}
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                          <p className="font-mono text-sm bg-background p-2 rounded">{account}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {paymentSettings?.manual_transfer?.instructions && (
                    <div>
                      <h4 className="font-medium mb-2">Instructions</h4>
                      <p className="text-sm text-muted-foreground bg-muted p-4 rounded-lg">
                        {paymentSettings.manual_transfer.instructions}
                      </p>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="space-y-4">
                  <div className="flex flex-col items-center">
                    {paymentSettings?.qris?.qris_image_url ? (
                      <img 
                        src={paymentSettings.qris.qris_image_url} 
                        alt="QRIS Payment" 
                        className="w-48 h-48 object-contain"
                      />
                    ) : (
                      <div className="w-48 h-48 border-2 border-dashed rounded-lg flex items-center justify-center">
                        <QrCode className="h-12 w-12 text-muted-foreground" />
                      </div>
                    )}
                    <p className="text-sm text-muted-foreground mt-2 text-center">
                      Scan this QR code using your mobile banking app
                    </p>
                  </div>

                  <div className="bg-muted p-4 rounded-lg space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Merchant</span>
                      <span className="font-medium">{paymentSettings?.qris?.merchant_name || 'Merchant'}</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Amount</span>
                      <div>
                        <span className="font-bold">${session?.amount || 0}</span>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="ml-2 h-6 w-6 p-0"
                          onClick={() => copyToClipboard((session?.amount || 0).toString())}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <Separator />
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Account Number</span>
                      <div>
                        <span className="font-medium text-sm">{paymentSettings?.qris?.account_number || 'N/A'}</span>
                        {paymentSettings?.qris?.account_number && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="ml-2 h-6 w-6 p-0"
                            onClick={() => copyToClipboard(paymentSettings.qris.account_number || '')}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>

                  {paymentSettings?.qris?.instructions && (
                    <div>
                      <h4 className="font-medium mb-2">Instructions</h4>
                      <p className="text-sm text-muted-foreground bg-muted p-4 rounded-lg">
                        {paymentSettings.qris.instructions}
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}

            <Separator />

            <div className="space-y-4">
              <h4 className="font-medium">After Payment</h4>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>Once payment is complete, click "I've Made Payment" below</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>We'll verify your payment and activate your subscription</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>You'll receive a confirmation email with your subscription details</span>
                </li>
              </ul>

              <div className="space-y-2 pt-2">
                <Button 
                  onClick={markAsPaid}
                  className="w-full"
                  size="lg"
                  disabled={!session}
                >
                  <CheckCircle className="mr-2 h-4 w-4" />
                  I've Made Payment
                </Button>
                
                {paymentSettings?.whatsapp?.enabled && paymentSettings?.whatsapp?.phone_number && (
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      const message = paymentSettings.whatsapp.message_template
                        .replace('#ORDER_ID#', session?.id?.substring(0, 8) || 'N/A');
                      const whatsappUrl = `https://wa.me/${paymentSettings.whatsapp.phone_number.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
                      window.open(whatsappUrl, '_blank');
                    }}
                    className="w-full"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="mr-2">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.297-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                    {paymentSettings.whatsapp.button_text}
                  </Button>
                )}
                
                <Button 
                  variant="outline" 
                  onClick={() => navigate('/dashboard/billing')}
                  className="w-full"
                >
                  Back to Dashboard
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 text-center">
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Shield className="h-4 w-4" />
          <span>Secure payment processing. Your payment details are protected.</span>
        </div>
      </div>
    </div>
  );
}