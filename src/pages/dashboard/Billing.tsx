import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { 
  CreditCard, 
  Check, 
  Shield, 
  Users, 
  BarChart3, 
  Zap,
  Crown,
  Star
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

export default function Billing() {
  const { user, userRole } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [currentSubscription, setCurrentSubscription] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Check if user is loaded
  if (!user) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <span className="ml-2">Loading user information...</span>
        </div>
      </div>
    );
  }
      useEffect(() => {
    fetchPlansAndSubscription();
  }, [user]);

  const fetchPlansAndSubscription = async () => {
    try {
      // Fetch active subscription plans
      const { data: plansData, error: plansError } = await supabase
        .from('subscription_plans')
        .select('*')
        .eq('active', true)
        .order('price_monthly', { ascending: true });

      if (plansError) {
        console.error('Error fetching plans:', plansError);
        throw plansError;
      }
      
      console.log('Fetched plans:', plansData);
      setPlans(plansData || []);

      // Fetch current subscription
      if (user) {
        try {
          const { data: subscriptionData, error: subscriptionError } = await supabase
            .from('subscriptions')
            .select('*, subscription_plans(*)')
            .eq('user_id', user.id)
            .in('status', ['active', 'trial'])
            .maybeSingle();

          if (subscriptionError && subscriptionError.code !== 'PGRST116') {
            console.error('Error fetching subscription:', subscriptionError);
            throw subscriptionError;
          }
          
          console.log('Fetched subscription:', subscriptionData);
          setCurrentSubscription(subscriptionData);
        } catch (subscriptionError) {
          console.error('Error fetching subscription:', subscriptionError);
          // Don't throw here, just continue with no subscription
        }
      }
      
    } catch (error) {
      console.error('Error fetching billing data:', error);
      toast({
        title: "Error",
        description: "Failed to load billing information.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlan = (planId: string) => {
    navigate(`/checkout?plan=${planId}`);
  };

  const parseFeatures = (features: any) => {
    try {
      const featuresArray = Array.isArray(features) 
        ? features 
        : typeof features === 'string' 
          ? JSON.parse(features)
          : [];
          
      return featuresArray.map((feature: string, index: number) => (
        <div key={index} className="flex items-center gap-2 text-sm">
          <Check className="h-4 w-4 text-primary" />
          <span>{feature}</span>
        </div>
      ));
    } catch (e) {
      console.error('Error parsing features:', e);
      return [];
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <span className="ml-2">Loading billing information...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold gradient-text">Billing & Subscription</h1>
        <p className="text-muted-foreground">Choose the perfect plan for your business needs</p>
      </div>

      {/* Current Subscription */}
      {currentSubscription && currentSubscription.subscription_plans && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-primary" />
              Current Plan: {currentSubscription.subscription_plans?.name}
            </CardTitle>
            <CardDescription>
              Your active subscription and billing information
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <div className="text-sm text-muted-foreground">Status</div>
                <Badge className="bg-success text-success-foreground">Active</Badge>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Next Billing Date</div>
                <div className="font-medium">
                  {currentSubscription.current_period_end 
                    ? new Date(currentSubscription.current_period_end).toLocaleDateString()
                    : 'N/A'
                  }
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Available Plans */}
      {plans.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan) => {
            const isPopular = plan.name.toLowerCase().includes('pro');
            const isCurrent = currentSubscription?.plan_id === plan.id;
            
            return (
              <Card key={plan.id} className={`relative ${isPopular ? 'border-primary shadow-lg' : ''}`}>
                {isPopular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-primary text-primary-foreground px-3 py-1">
                      Most Popular
                    </Badge>
                  </div>
                )}
                
                <CardHeader className="text-center">
                  <CardTitle className="flex items-center justify-center gap-2">
                    {plan.name === 'Starter' && <Zap className="h-5 w-5" />}
                    {plan.name === 'Pro' && <Crown className="h-5 w-5 text-primary" />}
                    {plan.name === 'Enterprise' && <Star className="h-5 w-5 text-warning" />}
                    {plan.name}
                  </CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="py-4">
                    <div className="text-3xl font-bold">${plan.price_monthly}</div>
                    <div className="text-sm text-muted-foreground">/month</div>
                    {plan.price_yearly < plan.price_monthly * 12 && (
                      <div className="text-xs text-success">
                        Save ${(plan.price_monthly * 12) - plan.price_yearly} annually
                      </div>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-primary" />
                      <span>
                        {plan.max_spins_per_month === -1 
                          ? 'Unlimited spins' 
                          : `${plan.max_spins_per_month.toLocaleString()} spins per month`
                        }
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-primary" />
                      <span>Up to {plan.max_wheels} wheels</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-primary" />
                      <span>{plan.team_members_allowed} team members</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-primary" />
                      <span>Up to {plan.max_rewards_per_wheel} rewards per wheel</span>
                    </div>
                    
                    {plan.analytics_enabled && (
                      <div className="flex items-center gap-2 text-sm">
                        <BarChart3 className="h-4 w-4 text-primary" />
                        <span>Advanced analytics</span>
                      </div>
                    )}
                    
                    {plan.custom_branding && (
                      <div className="flex items-center gap-2 text-sm">
                        <Shield className="h-4 w-4 text-primary" />
                        <span>Custom branding</span>
                      </div>
                    )}
                    
                    {plan.priority_support && (
                      <div className="flex items-center gap-2 text-sm">
                        <Users className="h-4 w-4 text-primary" />
                        <span>Priority support</span>
                      </div>
                    )}

                    {/* Additional features from the features array */}
                  {plan.features && parseFeatures(plan.features)}
                  </div>

                  <Separator />

                  <Button 
                    className="w-full" 
                    variant={isPopular ? 'default' : 'outline'}
                    onClick={() => handleSelectPlan(plan.id)}
                    disabled={isCurrent}
                  >
                    {isCurrent ? (
                      <>
                        <Check className="mr-2 h-4 w-4" />
                        Current Plan
                      </>
                    ) : (
                      <>
                        <CreditCard className="mr-2 h-4 w-4" />
                        Choose {plan.name}
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>No Plans Available</CardTitle>
            <CardDescription>There are currently no subscription plans available. Please contact support.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => fetchPlansAndSubscription()}>Retry</Button>
          </CardContent>
        </Card>
      )}

      {/* Billing FAQ */}
      <Card>
        <CardHeader>
          <CardTitle>Frequently Asked Questions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="font-medium mb-2">Can I upgrade or downgrade anytime?</h4>
              <p className="text-sm text-muted-foreground">
                Yes, you can change your plan at any time. Changes will be prorated and 
                reflected in your next billing cycle.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-2">What payment methods do you accept?</h4>
              <p className="text-sm text-muted-foreground">
                We accept all major credit cards and PayPal for secure payment processing.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-2">Is there a free trial?</h4>
              <p className="text-sm text-muted-foreground">
                Yes, all new accounts come with a 7-day free trial with full access to 
                premium features.
              </p>
            </div>
            <div>
              <h4 className="font-medium mb-2">Can I cancel anytime?</h4>
              <p className="text-sm text-muted-foreground">
                Absolutely. You can cancel your subscription at any time. You'll continue 
                to have access until the end of your billing period.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}