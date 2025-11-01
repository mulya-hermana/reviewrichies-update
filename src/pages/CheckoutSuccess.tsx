import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  CheckCircle, 
  Crown, 
  Loader2,
  ArrowRight
} from 'lucide-react';

interface CheckoutSession {
  id: string;
  user_id: string | null;
  plan_id: string;
  paypal_order_id: string | null;
  status: string;
  amount: number;
  currency: string;
  created_at: string;
  completed_at: string | null;
  metadata: any;
  guest_email: string | null;
  guest_name: string | null;
  guest_business_name: string | null;
  guest_password: string | null;
  subscription_plans: {
    id: string;
    name: string;
    description: string;
    price_monthly: number;
    price_yearly: number;
    max_spins_per_month: number;
    max_wheels: number;
    team_members_allowed: number;
    analytics_enabled: boolean;
    custom_branding: boolean;
    priority_support: boolean;
    features: any;
  };
}

export default function CheckoutSuccess() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);

  const sessionId = searchParams.get('session');
  const paypalOrderId = searchParams.get('token');

  useEffect(() => {
    if (sessionId) {
      // If we have a PayPal order ID, process PayPal payment
      if (paypalOrderId) {
        processPayPalPayment();
      } else {
        // For manual transfer or QRIS, check session status
        checkSessionStatus();
      }
    } else {
      navigate('/dashboard/billing');
    }
  }, [sessionId, paypalOrderId]);

  const processPayPalPayment = async () => {
    try {
      // Capture PayPal payment
      const { data: captureResult, error: captureError } = await supabase.functions.invoke('capture-paypal-order', {
        body: { orderId: paypalOrderId }
      });

      if (captureError) throw captureError;

      // Get checkout session
      const { data: session, error: sessionError } = await supabase
        .from('checkout_sessions')
        .select('*, subscription_plans(*)')
        .eq('id', sessionId)
        .single();

      if (sessionError) throw sessionError;

      // If this is a guest session, create an account for the user
      let userId = session.user_id;
      if (!userId && session.guest_email && session.guest_password) {
        // Create account for guest user
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email: session.guest_email,
          password: session.guest_password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
            data: {
              display_name: session.guest_name,
              business_name: session.guest_business_name
            }
          }
        });

        if (signUpError) throw signUpError;
        
        userId = signUpData.user?.id;
        
        // Update the checkout session with the new user ID
        await supabase.rpc('convert_guest_session_to_user_session', {
          p_session_id: sessionId,
          p_user_id: userId
        });
      }

      // Update checkout session status
      const { error: updateError } = await supabase
        .from('checkout_sessions')
        .update({
          user_id: userId,
          status: 'completed',
          completed_at: new Date().toISOString(),
          metadata: { 
            ...((await supabase
              .from('checkout_sessions')
              .select('metadata')
              .eq('id', sessionId)
              .single()).data?.metadata || {}),
            paypal_capture: captureResult,
            payment_confirmed_at: new Date().toISOString()
          }
        })
        .eq('id', sessionId);

      if (updateError) throw updateError;

      // Create or update subscription
      const subscriptionEnd = new Date();
      subscriptionEnd.setFullYear(subscriptionEnd.getFullYear() + 1); // 1 year from now
      
      const { error: subscriptionError } = await supabase
        .from('subscriptions')
        .upsert({
          user_id: userId,
          plan_id: session.plan_id,
          status: 'active',
          payment_id: paypalOrderId,
          payment_method: 'paypal',
          current_period_start: new Date().toISOString(),
          current_period_end: subscriptionEnd.toISOString()
        }, {
          onConflict: 'user_id, plan_id'
        });

      if (subscriptionError) throw subscriptionError;

      // Update user profile subscription status
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ 
          subscription_status: 'active'
        })
        .eq('user_id', userId);

      if (profileError) throw profileError;

      setSuccess(true);
      toast({
        title: "Payment Successful!",
        description: "Your subscription has been activated.",
      });

    } catch (error) {
      console.error('Error processing payment:', error);
      toast({
        title: "Payment Processing Error",
        description: "There was an issue processing your payment. Please contact support.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const checkSessionStatus = async () => {
    try {
      // Check checkout session status
      const { data: session, error: sessionError } = await supabase
        .from('checkout_sessions')
        .select('*, subscription_plans(*)')
        .eq('id', sessionId)
        .single();

      if (sessionError) throw sessionError;

      // If this is a guest session with completed payment, create an account for the user
      if ((session.status === 'completed' || session.status === 'awaiting_confirmation') && 
          !session.user_id && session.guest_email && session.guest_password) {
        // Create account for guest user
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email: session.guest_email,
          password: session.guest_password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
            data: {
              display_name: session.guest_name,
              business_name: session.guest_business_name
            }
          }
        });

        if (!signUpError && signUpData.user?.id) {
          // Update the checkout session with the new user ID
          await supabase.rpc('convert_guest_session_to_user_session', {
            p_session_id: sessionId,
            p_user_id: signUpData.user.id
          });
          
          // Sign in the user
          await supabase.auth.signInWithPassword({
            email: session.guest_email,
            password: session.guest_password
          });
        }
      }

      // If session is completed, show success
      if (session.status === 'completed') {
        setSuccess(true);
        toast({
          title: "Payment Successful!",
          description: "Your subscription has been activated.",
        });
      } 
      // If session is awaiting confirmation, show success but with different message
      else if (session.status === 'awaiting_confirmation') {
        setSuccess(true);
        toast({
          title: "Payment Submitted!",
          description: "Your payment is being processed. Your subscription will be activated shortly.",
        });
      }
      // For manual transfer or QRIS payments that are still pending, show a different message
      else if (session.status === 'pending' && 
               (session.metadata?.payment_method === 'manual_transfer' || 
                session.metadata?.payment_method === 'qris')) {
        navigate(`/order-confirmation?session=${sessionId}`);
        return;
      }
      // For any other status, show error
      else {
        throw new Error('Invalid session status');
      }

    } catch (error) {
      console.error('Error checking session status:', error);
      toast({
        title: "Error",
        description: "There was an issue verifying your payment. Please contact support.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center space-y-4">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <h3 className="text-lg font-medium">Processing Payment...</h3>
              <p className="text-sm text-muted-foreground">
                Please wait while we confirm your payment.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!success) {
    return (
      <div className="container mx-auto py-8">
        <Card className="max-w-md mx-auto">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <h3 className="text-lg font-medium">Payment Failed</h3>
              <p className="text-sm text-muted-foreground">
                There was an issue processing your payment. Please try again or contact support.
              </p>
              <div className="space-y-2">
                <Button onClick={() => navigate('/dashboard/billing')} className="w-full">
                  Try Again
                </Button>
                <Button variant="outline" onClick={() => navigate('/dashboard')} className="w-full">
                  Back to Dashboard
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <Card className="max-w-md mx-auto">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-12 h-12 bg-success/10 rounded-full flex items-center justify-center">
            <CheckCircle className="h-6 w-6 text-success" />
          </div>
          <CardTitle className="text-2xl gradient-text">
            {success ? "Payment Successful!" : "Payment Submitted!"}
          </CardTitle>
          <CardDescription>
            {success ? "Your subscription has been activated and you now have access to all premium features." : ""}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
            <div className="flex items-center gap-3">
              <Crown className="h-5 w-5 text-primary" />
              <div>
                <h4 className="font-medium">
                  {success ? "Welcome to Premium!" : "Payment Submitted!"}
                </h4>
                <p className="text-sm text-muted-foreground">
                  {success 
                    ? "You can now create unlimited wheels and access advanced analytics." 
                    : "Your payment is being processed. Your subscription will be activated shortly."}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-medium">{success ? "What's Next?" : "What Happens Next?"}</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              {success ? (
                <>
                  <li>• Create your first premium wheel</li>
                  <li>• Set up your business profile</li>
                  <li>• Invite team members</li>
                  <li>• Explore advanced analytics</li>
                </>
              ) : (
                <>
                  <li>• Your payment is being verified by our team</li>
                  <li>• Your subscription will be activated within 1 business day</li>
                  <li>• You'll receive a confirmation email when activated</li>
                  <li>• Contact support if you have any questions</li>
                </>
              )}
            </ul>
          </div>

          <div className="space-y-2">
            {success ? (
              <Button onClick={() => navigate('/dashboard/wheel')} className="w-full">
                <ArrowRight className="mr-2 h-4 w-4" />
                Create Your First Wheel
              </Button>
            ) : (
              <Button onClick={() => navigate('/dashboard')} className="w-full">
                <ArrowRight className="mr-2 h-4 w-4" />
                Go to Dashboard
              </Button>
            )}
            <Button variant="outline" onClick={() => navigate('/dashboard')} className="w-full">
              Go to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}