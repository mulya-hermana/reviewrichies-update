import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getUserCurrencyPreference } from '@/utils/currencyUtils';
import { 
  CreditCard, 
  Check, 
  Shield, 
  Users, 
  BarChart3, 
  Zap,
  Crown,
  ArrowLeft,
  Loader2
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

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
}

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
}

interface GuestInfo {
  email: string;
  name: string;
  businessName: string;
  password: string;
  confirmPassword: string;
}

export default function Checkout() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [plan, setPlan] = useState<SubscriptionPlan | null>(null);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [paymentMethod, setPaymentMethod] = useState<'paypal' | 'xendit' | 'manual_transfer' | 'qris'>('paypal');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const [guestInfo, setGuestInfo] = useState<GuestInfo>({
    email: '',
    name: '',
    businessName: '',
    password: '',
    confirmPassword: ''
  });
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>({
    paypal: {
      enabled: true,
      client_id: '',
      client_secret: '',
      environment: 'sandbox'
    },
    xendit: {
      enabled: true,
      secret_key: '',
      public_key: '',
      environment: 'test'
    },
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
    }
  });

  const planId = searchParams.get('plan');

  useEffect(() => {
    if (planId) {
      fetchPlanDetails(planId);
      fetchPaymentSettings();
    } else {
      toast({
        title: "Missing Plan",
        description: "No subscription plan selected. Redirecting to plans page.",
        variant: "destructive",
      });
      navigate('/dashboard/billing');
    }
  }, [planId]);

  const fetchPlanDetails = async (id: string) => {
    try {
      // Validate that id is a valid UUID
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(id)) {
        throw new Error('Invalid plan ID format');
      }
      
      setLoading(true);
      const { data, error } = await supabase
        .from('subscription_plans')
        .select('*')
        .eq('id', id)
        .eq('active', true)
        .single();

      if (error) throw error;
      setPlan(data);
    } catch (error) {
      console.error('Error fetching plan:', error);
      toast({
        title: "Error",
        description: "Failed to load plan details. Please try again.",
        variant: "destructive",
      });
      navigate('/dashboard/billing');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestInfoChange = (field: keyof GuestInfo, value: string) => {
    setGuestInfo(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateGuestInfo = () => {
    if (!guestInfo.email) {
      toast({
        title: "Email Required",
        description: "Please enter your email address.",
        variant: "destructive",
      });
      return false;
    }
    
    if (!/\S+@\S+\.\S+/.test(guestInfo.email)) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return false;
    }
    
    if (!guestInfo.name) {
      toast({
        title: "Name Required",
        description: "Please enter your name.",
        variant: "destructive",
      });
      return false;
    }
    
    if (!guestInfo.businessName) {
      toast({
        title: "Business Name Required",
        description: "Please enter your business name.",
        variant: "destructive",
      });
      return false;
    }
    
    if (isGuest && (!guestInfo.password || guestInfo.password.length < 6)) {
      toast({
        title: "Password Too Short",
        description: "Password must be at least 6 characters long.",
        variant: "destructive",
      });
      return false;
    }
    
    if (isGuest && guestInfo.password !== guestInfo.confirmPassword) {
      toast({
        title: "Password Mismatch",
        description: "Passwords do not match.",
        variant: "destructive",
      });
      return false;
    }
    
    return true;
  };

  const fetchPaymentSettings = async () => {
    try {
      const { data: settings, error } = await supabase
        .from('admin_settings')
        .select('setting_key, setting_value')
        .in('setting_key', ['paypal_settings', 'xendit_settings', 'manual_transfer_settings', 'qris_settings']);

      if (error) throw error;

      console.log('Fetched payment settings:', settings);

      // Parse settings and update state
      settings?.forEach(setting => {
        try {
          const value = typeof setting.setting_value === 'object' 
            ? setting.setting_value 
            : JSON.parse(setting.setting_value);
            
          console.log(`Parsing ${setting.setting_key}:`, value);
            
          switch (setting.setting_key) {
            case 'paypal_settings':
              setPaymentSettings(prev => ({
                ...prev,
                paypal: {
                  enabled: value.enabled ?? prev.paypal.enabled,
                  client_id: value.client_id || prev.paypal.client_id,
                  client_secret: value.client_secret || prev.paypal.client_secret,
                  environment: value.environment || prev.paypal.environment
                }
              }));
              break;
            case 'xendit_settings':
              setPaymentSettings(prev => ({
                ...prev,
                xendit: {
                  enabled: value.enabled ?? prev.xendit.enabled,
                  secret_key: value.secret_key || prev.xendit.secret_key,
                  public_key: value.public_key || prev.xendit.public_key,
                  environment: value.environment || prev.xendit.environment
                }
              }));
              break;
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
          }
        } catch (e) {
          console.error(`Error parsing ${setting.setting_key}:`, e);
        }
      });

      // Log updated payment settings
      console.log('Updated payment settings:', paymentSettings);

      // Set default payment method based on enabled options
      const paypalEnabled = settings?.find(s => s.setting_key === 'paypal_settings')?.setting_value?.enabled ?? true;
      const xenditEnabled = settings?.find(s => s.setting_key === 'xendit_settings')?.setting_value?.enabled ?? true;
      const manualTransferEnabled = settings?.find(s => s.setting_key === 'manual_transfer_settings')?.setting_value?.enabled ?? false;
      const qrisEnabled = settings?.find(s => s.setting_key === 'qris_settings')?.setting_value?.enabled ?? false;
      
      console.log('Payment method availability:', { paypalEnabled, xenditEnabled, manualTransferEnabled, qrisEnabled });
      
      if (manualTransferEnabled) {
        setPaymentMethod('manual_transfer');
      } else if (qrisEnabled) {
        setPaymentMethod('qris');
      } else if (paypalEnabled) {
        setPaymentMethod('paypal');
      } else if (xenditEnabled) {
        setPaymentMethod('xendit');
      }
    } catch (error) {
      console.error('Error fetching payment settings:', error);
      // Continue with defaults if settings can't be loaded
      toast({
        title: "Warning",
        description: "Could not load payment settings. Using default payment methods.",
        variant: "default",
      });
    }
  };

    const createCheckoutSession = async () => {
    if (!plan) return;
    
    // If guest checkout, validate guest info
    if (isGuest) {
      if (!validateGuestInfo()) {
        return;
      }
    } else if (!user) {
      // If not guest and not logged in, redirect to login
      toast({
        title: "Authentication Required",
        description: "Please sign in to continue with your purchase.",
        variant: "destructive",
      });
      navigate('/login');
      return;
    }
    
    setProcessing(true);
    
    try {
      // Check if selected payment method is enabled
      const isPayPalEnabled = paymentSettings.paypal.enabled;
      const isXenditEnabled = paymentSettings.xendit.enabled;
      const isManualTransferEnabled = paymentSettings.manual_transfer.enabled;
      const isQrisEnabled = paymentSettings.qris.enabled;
      
      console.log('Payment method check:', { 
        paymentMethod, 
        isPayPalEnabled, 
        isXenditEnabled, 
        isManualTransferEnabled, 
        isQrisEnabled 
      });
      
      if ((paymentMethod === 'paypal' && !isPayPalEnabled) || 
          (paymentMethod === 'xendit' && !isXenditEnabled) ||
          (paymentMethod === 'manual_transfer' && !isManualTransferEnabled) ||
          (paymentMethod === 'qris' && !isQrisEnabled)) {
        toast({
          title: "Payment Method Unavailable",
          description: `The selected payment method (${paymentMethod}) is currently disabled. Please select another option.`,
          variant: "destructive",
        });
        return;
      }
      
      const amount = billingCycle === 'yearly' ? plan.price_yearly : plan.price_monthly;
      
      // Get user's currency preference
      let userCurrency = 'USD';
      if (user) {
        try {
          userCurrency = await getUserCurrencyPreference(user.id);
          console.log('User currency preference:', userCurrency);
        } catch (error) {
          console.error('Error getting user currency preference:', error);
          userCurrency = 'USD';
        }
      } else {
        console.log('No user logged in, using default USD currency');
        userCurrency = 'USD';
      }
      
      // Create checkout session in database
      let session;
      if (isGuest) {
        // For guest users, use the Supabase function to create a guest session
        try {
          const { data, error: sessionError } = await supabase.rpc('create_guest_checkout_session', {
            p_plan_id: plan.id,
            p_amount: amount,
            p_currency: userCurrency,
            p_guest_email: guestInfo.email,
            p_guest_name: guestInfo.name,
            p_guest_business_name: guestInfo.businessName,
            p_guest_password: guestInfo.password
          });
          
          if (sessionError) throw sessionError;
          
          // Get the full session data
          const { data: sessionData, error: fetchError } = await supabase
            .from('checkout_sessions')
            .select('*')
            .eq('id', data)
            .single();
            
          if (fetchError) throw fetchError;
          session = sessionData;
        } catch (rpcError) {
          console.error('Error creating guest checkout session:', rpcError);
          toast({
            title: "Session Error",
            description: "Failed to create checkout session. Please try again.",
            variant: "destructive",
          });
          (rpcError as any).handled = true;
          throw rpcError;
        }
      } else {
        // For logged-in users
        const { data: sessionData, error: sessionError } = await supabase
          .from('checkout_sessions')
          .insert({
            user_id: user.id,
            plan_id: plan.id,
            amount: amount,
            currency: userCurrency,
            status: 'pending',
            metadata: { payment_method: paymentMethod }
          })
          .select()
          .single();

        if (sessionError) {
          console.error('Error creating checkout session:', sessionError);
          toast({
            title: "Session Error",
            description: "Failed to create checkout session. Please try again.",
            variant: "destructive",
          });
          (sessionError as any).handled = true;
          throw sessionError;
        }
        session = sessionData;
      }
      
      console.log('Created checkout session:', session);

      if (paymentMethod === 'paypal') {
        // Create PayPal order
        try {
          const { data: paypalOrder, error: paypalError } = await supabase.functions.invoke('create-paypal-order', {
            body: {
              amount: amount,
              currency: userCurrency,
              description: `${plan.name} Subscription - ${billingCycle}`,
              return_url: `${window.location.origin}/checkout/success?session=${session.id}`,
              cancel_url: `${window.location.origin}/checkout/cancel?session=${session.id}`
            }
          });

          if (paypalError) throw paypalError;

          // Update session with PayPal order ID
          await supabase
            .from('checkout_sessions')
            .update({ paypal_order_id: paypalOrder.id })
            .eq('id', session.id);

          // Redirect to PayPal
          const approveLink = paypalOrder.links?.find((link: any) => link.rel === 'approve');
          if (approveLink) {
            window.location.href = approveLink.href;
          } else {
            throw new Error('PayPal approval link not found');
          }
        } catch (paypalError) {
          console.error('Error creating PayPal order:', paypalError);
          toast({
            title: "Payment Error",
            description: "Failed to initiate PayPal payment. Please try another payment method.",
            variant: "destructive",
          });
          (paypalError as any).handled = true;
          throw paypalError;
        }
      } else if (paymentMethod === 'xendit') {
        // Create Xendit payment
        try {
          const { data: xenditPayment, error: xenditError } = await supabase.functions.invoke('create-xendit-payment', {
            body: {
              amount: amount,
              currency: userCurrency === 'IDR' ? 'IDR' : userCurrency, // Xendit primarily supports IDR
              payment_method: 'EWALLET',
              description: `${plan.name} Subscription - ${billingCycle}`,
              success_url: `${window.location.origin}/checkout/success?session=${session.id}`,
              failure_url: `${window.location.origin}/checkout/cancel?session=${session.id}`,
              customer_email: isGuest ? guestInfo.email : user.email
            }
          });

          if (xenditError) throw xenditError;

          // Update session with Xendit payment ID
          await supabase
            .from('checkout_sessions')
            .update({ 
              metadata: { 
                payment_method: paymentMethod, 
                xendit_payment_id: xenditPayment.id 
              } 
            })
            .eq('id', session.id);

          // Redirect to Xendit checkout
          if (xenditPayment.actions && xenditPayment.actions.desktop_web_checkout_url) {
            window.location.href = xenditPayment.actions.desktop_web_checkout_url;
          } else {
            throw new Error('Xendit checkout URL not found');
          }
        } catch (xenditError) {
          console.error('Error creating Xendit payment:', xenditError);
          toast({
            title: "Payment Error",
            description: "Failed to initiate Xendit payment. Please try another payment method.",
            variant: "destructive",
          });
          (xenditError as any).handled = true;
          throw xenditError;
        }
      } else {
        // For manual transfer and QRIS, redirect to order confirmation page with instructions
        // The payment details will be shown on the order confirmation page
        console.log('Redirecting to order confirmation for payment method:', paymentMethod);
        try {
          window.location.href = `/order-confirmation?session=${session.id}`;
        } catch (redirectError) {
          console.error('Error redirecting to order confirmation:', redirectError);
          toast({
            title: "Redirect Error",
            description: "Failed to redirect to order confirmation page. Please try again.",
            variant: "destructive",
          });
          (redirectError as any).handled = true;
          throw redirectError;
        }
      }

    } catch (error) {
      console.error('Error creating checkout session:', error);
      // Only show toast if we haven't already shown one
      if (!(error as any).handled) {
        toast({
          title: "Payment Error",
          description: "Failed to initiate payment. Please try again.",
          variant: "destructive",
        });
      }
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="ml-2">Loading checkout information...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <h3 className="text-lg font-medium">Plan not found</h3>
              <p className="text-muted-foreground mt-2">The selected plan could not be found.</p>
              <Button onClick={() => navigate('/dashboard/billing')} className="mt-4">
                Back to Billing
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentPrice = billingCycle === 'yearly' ? plan.price_yearly : plan.price_monthly;
  const savings = billingCycle === 'yearly' ? (plan.price_monthly * 12) - plan.price_yearly : 0;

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
          <h1 className="text-3xl font-bold gradient-text">Complete Your Purchase</h1>
          <p className="text-muted-foreground">Review your subscription details and complete payment</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Plan Details */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-primary" />
                  {plan.name}
                </CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </div>
              {plan.name.toLowerCase().includes('pro') && (
                <Badge className="bg-primary text-primary-foreground">Popular</Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Billing Cycle Toggle */}
            <div className="space-y-3">
              <h4 className="font-medium">Billing Cycle</h4>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant={billingCycle === 'monthly' ? 'default' : 'outline'}
                  onClick={() => setBillingCycle('monthly')}
                  className="flex flex-col gap-1 h-auto py-3"
                >
                  <span className="font-medium">Monthly</span>
                  <span className="text-sm">${plan.price_monthly}/month</span>
                </Button>
                <Button
                  variant={billingCycle === 'yearly' ? 'default' : 'outline'}
                  onClick={() => setBillingCycle('yearly')}
                  className="flex flex-col gap-1 h-auto py-3"
                >
                  <span className="font-medium">Yearly</span>
                  <span className="text-sm">${plan.price_yearly}/year</span>
                  {savings > 0 && (
                    <Badge variant="secondary" className="text-xs">
                      Save ${savings}
                    </Badge>
                  )}
                </Button>
              </div>
            </div>

            <Separator />

            {/* Features */}
            <div className="space-y-3">
              <h4 className="font-medium">What's Included</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Zap className="h-4 w-4 text-primary" />
                  <span>{plan.max_spins_per_month === -1 ? 'Unlimited' : plan.max_spins_per_month.toLocaleString()} spins per month</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Shield className="h-4 w-4 text-primary" />
                  <span>Up to {plan.max_wheels} wheels</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Users className="h-4 w-4 text-primary" />
                  <span>{plan.team_members_allowed} team members</span>
                </div>
                {plan.analytics_enabled && (
                  <div className="flex items-center gap-2 text-sm">
                    <BarChart3 className="h-4 w-4 text-primary" />
                    <span>Advanced analytics</span>
                  </div>
                )}
                {plan.custom_branding && (
                  <div className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary" />
                    <span>Custom branding</span>
                  </div>
                )}
                {plan.priority_support && (
                  <div className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary" />
                    <span>Priority support</span>
                  </div>
                )}
                {plan.features && Array.isArray(plan.features) && plan.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-primary" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Order Summary and Guest Form */}
        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span>{plan.name} - {billingCycle}</span>
                <span className="font-medium">${currentPrice}</span>
              </div>
              
              {billingCycle === 'yearly' && savings > 0 && (
                <div className="flex justify-between text-sm text-success">
                  <span>Annual discount</span>
                  <span>-${savings}</span>
                </div>
              )}

              <Separator />

              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>${currentPrice}</span>
              </div>

              <div className="text-xs text-muted-foreground">
                {billingCycle === 'monthly' 
                  ? 'Billed monthly. Cancel anytime.' 
                  : 'Billed annually. Cancel anytime.'
                }
              </div>
            </div>

            <Separator />

            {/* Guest/Logged-in User Toggle */}
            {!user && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Checkout as Guest</span>
                  <Switch
                    checked={isGuest}
                    onCheckedChange={setIsGuest}
                  />
                </div>
                
                {isGuest && (
                  <div className="space-y-4 p-4 border rounded-lg bg-muted/50">
                    <h4 className="font-medium">Guest Information</h4>
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <Label htmlFor="guest-email">Email</Label>
                        <Input
                          id="guest-email"
                          type="email"
                          value={guestInfo.email}
                          onChange={(e) => handleGuestInfoChange('email', e.target.value)}
                          placeholder="your@email.com"
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <Label htmlFor="guest-name">Full Name</Label>
                        <Input
                          id="guest-name"
                          type="text"
                          value={guestInfo.name}
                          onChange={(e) => handleGuestInfoChange('name', e.target.value)}
                          placeholder="John Doe"
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <Label htmlFor="guest-business">Business Name</Label>
                        <Input
                          id="guest-business"
                          type="text"
                          value={guestInfo.businessName}
                          onChange={(e) => handleGuestInfoChange('businessName', e.target.value)}
                          placeholder="Your Business Name"
                        />
                      </div>
                      
                      <div className="space-y-1">
                        <Label htmlFor="guest-password">Password</Label>
                        <Input
                          id="guest-password"
                          type="password"
                          value={guestInfo.password}
                          onChange={(e) => handleGuestInfoChange('password', e.target.value)}
                          placeholder="Create a password"
                        />
                        <p className="text-xs text-muted-foreground">Minimum 6 characters</p>
                      </div>
                      
                      <div className="space-y-1">
                        <Label htmlFor="guest-confirm-password">Confirm Password</Label>
                        <Input
                          id="guest-confirm-password"
                          type="password"
                          value={guestInfo.confirmPassword}
                          onChange={(e) => handleGuestInfoChange('confirmPassword', e.target.value)}
                          placeholder="Confirm your password"
                        />
                      </div>
                    </div>
                  </div>
                )}
                
                {!isGuest && (
                  <div className="text-center py-4">
                    <p className="text-sm text-muted-foreground">
                      You need to <Button variant="link" onClick={() => navigate('/login')} className="p-0 h-auto">sign in</Button> to continue
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-3">
                <h4 className="font-medium">Payment Method Selection</h4>
                {(paymentSettings.paypal.enabled || paymentSettings.xendit.enabled || paymentSettings.manual_transfer.enabled || paymentSettings.qris.enabled) ? (
                  <div className="grid grid-cols-2 gap-2">
                    {paymentSettings.paypal.enabled && (
                      <Button
                        variant={paymentMethod === 'paypal' ? 'default' : 'outline'}
                        onClick={() => setPaymentMethod('paypal')}
                        className="flex flex-col gap-1 h-auto py-3"
                      >
                        <CreditCard className="h-4 w-4" />
                        <span className="text-sm">PayPal</span>
                      </Button>
                    )}
                    {paymentSettings.xendit.enabled && (
                      <Button
                        variant={paymentMethod === 'xendit' ? 'default' : 'outline'}
                        onClick={() => setPaymentMethod('xendit')}
                        className="flex flex-col gap-1 h-auto py-3"
                      >
                        <CreditCard className="h-4 w-4" />
                        <span className="text-sm">Xendit</span>
                      </Button>
                    )}
                    {paymentSettings.manual_transfer.enabled && (
                      <Button
                        variant={paymentMethod === 'manual_transfer' ? 'default' : 'outline'}
                        onClick={() => setPaymentMethod('manual_transfer')}
                        className="flex flex-col gap-1 h-auto py-3"
                      >
                        <CreditCard className="h-4 w-4" />
                        <span className="text-sm">Bank Transfer</span>
                      </Button>
                    )}
                    {paymentSettings.qris.enabled && (
                      <Button
                        variant={paymentMethod === 'qris' ? 'default' : 'outline'}
                        onClick={() => setPaymentMethod('qris')}
                        className="flex flex-col gap-1 h-auto py-3"
                      >
                        <CreditCard className="h-4 w-4" />
                        <span className="text-sm">QRIS</span>
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-muted-foreground">
                      No payment methods are currently enabled. Please contact support.
                    </p>
                    <Button 
                      variant="outline" 
                      onClick={() => navigate('/dashboard/billing')}
                      className="mt-2"
                    >
                      Back to Plans
                    </Button>
                  </div>
                )}
              </div>

              <Button 
                onClick={createCheckoutSession}
                disabled={processing || (!user && !isGuest)}
                className="w-full"
                size="lg"
              >
                {processing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard className="mr-2 h-4 w-4" />
                    {paymentMethod === 'paypal' ? 'Pay with PayPal' : 
                     paymentMethod === 'xendit' ? 'Pay with Xendit' :
                     paymentMethod === 'manual_transfer' ? 'Continue to Bank Transfer' :
                     'Continue to QRIS Payment'}
                  </>
                )}
              </Button>

              <div className="text-center">
                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                  <Shield className="h-3 w-3" />
                  <span>Secure payment processed by {paymentMethod === 'paypal' ? 'PayPal' : 
                                                  paymentMethod === 'xendit' ? 'Xendit' :
                                                  paymentMethod === 'manual_transfer' ? 'Bank Transfer' :
                                                  'QRIS'}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}