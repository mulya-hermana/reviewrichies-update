import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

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
  features: any; // Changed from string[] to any to handle Json type
}

export const PricingSection = () => {
  const { user } = useAuth();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const { data, error } = await supabase
        .from('subscription_plans')
        .select('*')
        .eq('active', true)
        .order('price_monthly', { ascending: true });

      if (error) throw error;
      setPlans(data || []);
    } catch (error) {
      console.error('Error fetching plans:', error);
      // Fallback to default plans if fetch fails
      setPlans([
        {
          id: 'starter',
          name: 'Starter',
          description: 'Perfect for small businesses getting started',
          price_monthly: 19,
          price_yearly: 190,
          max_spins_per_month: 1000,
          max_wheels: 1,
          max_rewards_per_wheel: 5,
          team_members_allowed: 1,
          analytics_enabled: false,
          custom_branding: false,
          priority_support: false,
          features: [
            'Up to 1,000 spins/month',
            'Basic wheel customization',
            'Email collection & coupons',
            'Google Review integration',
            'Basic analytics',
            'Email support'
          ]
        },
        {
          id: 'pro',
          name: 'Pro',
          description: 'For growing businesses that need more',
          price_monthly: 49,
          price_yearly: 490,
          max_spins_per_month: 10000,
          max_wheels: 5,
          max_rewards_per_wheel: 10,
          team_members_allowed: 5,
          analytics_enabled: true,
          custom_branding: true,
          priority_support: true,
          features: [
            'Up to 10,000 spins/month',
            'Advanced wheel customization',
            'Multi-location support',
            'Advanced analytics & insights',
            'QR code generation',
            'Team collaboration',
            'Priority support',
            'Custom branding'
          ]
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const formatFeatures = (plan: SubscriptionPlan) => {
    const baseFeatures = [
      `${plan.max_spins_per_month === -1 ? 'Unlimited' : plan.max_spins_per_month.toLocaleString()} spins per month`,
      `Up to ${plan.max_wheels} wheels`,
      `${plan.max_rewards_per_wheel} rewards per wheel`,
      `${plan.team_members_allowed} team members`,
    ];

    if (plan.analytics_enabled) baseFeatures.push('Advanced analytics');
    if (plan.custom_branding) baseFeatures.push('Custom branding');
    if (plan.priority_support) baseFeatures.push('Priority support');

    // Add custom features from the database
    if (Array.isArray(plan.features)) {
      baseFeatures.push(...plan.features);
    } else if (plan.features && typeof plan.features === 'object') {
      // Handle case where features might be a JSON object
      const featuresArray = Object.values(plan.features);
      if (featuresArray.length > 0) {
        baseFeatures.push(...featuresArray.filter(f => typeof f === 'string'));
      }
    }

    return baseFeatures;
  };

  if (loading) {
    return (
      <section id="pricing" className="py-20 bg-muted/30">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-xl text-muted-foreground">
              Loading plans...
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="pricing" className="py-20 bg-muted/30">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-xl text-muted-foreground">
            Choose the perfect plan for your business. Start free, upgrade anytime.
          </p>
        </div>
        
        <div className={`grid gap-8 max-w-6xl mx-auto ${plans.length <= 2 ? 'lg:grid-cols-2 lg:gap-12' : 'md:grid-cols-2 lg:grid-cols-3'}`}>
          {plans.map((plan, index) => (
            <Card key={plan.id} className={`relative ${index === 1 ? 'border-primary shadow-lg' : ''}`}>
              {index === 1 && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 gradient-bg">
                  Most Popular
                </Badge>
              )}
              
              <CardHeader className="text-center pb-6">
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <CardDescription className="text-base">{plan.description}</CardDescription>
                <div className="mt-4">
                  <div className="flex items-baseline justify-center">
                    <span className="text-4xl font-bold gradient-text">
                      ${plan.price_monthly}
                    </span>
                    <span className="text-muted-foreground ml-1">/month</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    or ${plan.price_yearly}/year (save ${(plan.price_monthly * 12) - plan.price_yearly})
                  </p>
                </div>
              </CardHeader>
              
              <CardContent className="pt-0">
                <ul className="space-y-3">
                  {formatFeatures(plan).map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start space-x-3">
                      <Check className="h-5 w-5 text-success mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              
              <CardFooter className="pt-6">
                {user ? (
                  <Button 
                    asChild 
                    className={`w-full ${index === 1 ? 'gradient-bg' : ''}`}
                    variant={index === 1 ? 'default' : 'outline'}
                  >
                    <Link to={`/checkout?plan=${plan.id}`}>Upgrade to {plan.name}</Link>
                  </Button>
                ) : (
                  <Button 
                    asChild 
                    className={`w-full ${index === 1 ? 'gradient-bg' : ''}`}
                    variant={index === 1 ? 'default' : 'outline'}
                  >
                    <Link to="/register">Start Free Trial</Link>
                  </Button>
                )}
              </CardFooter>
            </Card>
          ))}
        </div>
        
        <div className="text-center mt-12">
          <p className="text-muted-foreground">
            All plans include 14-day free trial. No credit card required.
          </p>
        </div>
      </div>
    </section>
  );
};