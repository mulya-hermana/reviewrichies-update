import React, { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Star, Zap, Users, Mail, QrCode, TrendingUp, Crown, ArrowRight } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price_monthly: number;
  price_yearly: number;
  features: string[] | Record<string, unknown> | unknown;
  max_wheels: number;
  max_spins_per_month: number;
  custom_branding: boolean;
  analytics_enabled: boolean;
  email_reminders?: boolean;
  qr_rewards?: boolean;
  priority_support?: boolean;
  active?: boolean;
  max_rewards_per_wheel?: number;
  created_at?: string;
  updated_at?: string;
  popular?: boolean;
}

const Pricing = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const { data, error } = await supabase
        .from('subscription_plans')
        .select('*')
        .order('price_monthly', { ascending: true });

      if (error) throw error;
      setPlans(data || []);
    } catch (error) {
      console.error('Error fetching plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlan = (planId: string) => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate(`/checkout?plan=${planId}&billing=${billingCycle}`);
  };

  // Default plans if database is empty
  const defaultPlans: SubscriptionPlan[] = [
    {
      id: 'starter',
      name: 'Starter',
      description: 'Perfect for small businesses just getting started',
      price_monthly: 29,
      price_yearly: 290,
      features: [
        '1 Wheel Game',
        '100 Spins per month',
        'Basic Analytics',
        'Email Support',
        'Standard Templates',
        'QR Code Generation',
        'Basic Review Collection'
      ],
      max_wheels: 1,
      max_spins_per_month: 100,
      custom_branding: false,
      analytics_enabled: true,
      email_reminders: false,
      qr_rewards: false,
      priority_support: false
    },
    {
      id: 'professional',
      name: 'Professional',
      description: 'Ideal for growing businesses with multiple locations',
      price_monthly: 79,
      price_yearly: 790,
      features: [
        '3 Wheel Games',
        '500 Spins per month',
        'Advanced Analytics',
        'Priority Support',
        'Custom Branding',
        'Email Reminders',
        'QR Rewards System',
        'Advanced Templates',
        'Customer Segmentation'
      ],
      max_wheels: 3,
      max_spins_per_month: 500,
      custom_branding: true,
      analytics_enabled: true,
      email_reminders: true,
      qr_rewards: true,
      priority_support: true,
      popular: true
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      description: 'Complete solution for large businesses and agencies',
      price_monthly: 199,
      price_yearly: 1990,
      features: [
        'Unlimited Wheel Games',
        'Unlimited Spins',
        'White Label Solution',
        'Dedicated Support',
        'Custom Integrations',
        'Advanced Analytics Suite',
        'Multi-Location Management',
        'API Access',
        'Custom Training',
        'Priority Feature Requests'
      ],
      max_wheels: -1,
      max_spins_per_month: -1,
      custom_branding: true,
      analytics_enabled: true,
      email_reminders: true,
      qr_rewards: true,
      priority_support: true
    }
  ];

  const displayPlans = plans.length > 0 ? plans : defaultPlans;

  const getIcon = (feature: string) => {
    if (feature.toLowerCase().includes('wheel')) return <Zap className="h-4 w-4" />;
    if (feature.toLowerCase().includes('spin')) return <Star className="h-4 w-4" />;
    if (feature.toLowerCase().includes('analytics')) return <TrendingUp className="h-4 w-4" />;
    if (feature.toLowerCase().includes('email')) return <Mail className="h-4 w-4" />;
    if (feature.toLowerCase().includes('qr')) return <QrCode className="h-4 w-4" />;
    if (feature.toLowerCase().includes('support')) return <Users className="h-4 w-4" />;
    if (feature.toLowerCase().includes('brand')) return <Crown className="h-4 w-4" />;
    return <Check className="h-4 w-4" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="animate-pulse text-lg">Loading pricing plans...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        {/* Simple Hero Section */}
        <section className="py-16 bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-blue-900/20">
          <div className="container text-center">
            <h1 className="text-4xl font-bold mb-4">
              Simple, Transparent Pricing
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Choose the perfect plan for your business. No hidden fees.
            </p>
            
            {/* Billing Toggle */}
            <div className="inline-flex items-center bg-white rounded-lg p-1 shadow-sm border">
              <button
                onClick={() => setBillingCycle('monthly')}
                className={`px-6 py-2 rounded-md transition-all ${
                  billingCycle === 'monthly'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingCycle('yearly')}
                className={`px-6 py-2 rounded-md transition-all flex items-center gap-2 ${
                  billingCycle === 'yearly'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Yearly
                <Badge className="bg-green-500 text-white text-xs">Save 20%</Badge>
              </button>
            </div>
          </div>
        </section>

        {/* Pricing Cards */}
        <section className="py-16 bg-muted/30">
          <div className="container">
            <div className={`grid gap-8 max-w-6xl mx-auto ${displayPlans.length <= 2 ? 'lg:grid-cols-2 lg:gap-12' : 'md:grid-cols-2 lg:grid-cols-3'}`}>
              {displayPlans.map((plan, index) => (
                <Card key={plan.id} className={`relative ${plan.popular || index === 1 ? 'border-primary shadow-lg' : ''}`}>
                  {(plan.popular || index === 1) && (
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
                          ${billingCycle === 'monthly' ? plan.price_monthly : plan.price_yearly}
                        </span>
                        <span className="text-muted-foreground ml-1">/{billingCycle === 'monthly' ? 'month' : 'year'}</span>
                      </div>
                      {billingCycle === 'yearly' && (
                        <p className="text-sm text-muted-foreground mt-1">
                          or ${plan.price_monthly * 12}/year (save ${(plan.price_monthly * 12) - plan.price_yearly})
                        </p>
                      )}
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-0">
                    <ul className="space-y-3">
                      {(Array.isArray(plan.features) ? plan.features : []).map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-start space-x-3">
                          <Check className="h-5 w-5 text-success mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  
                  <CardFooter className="pt-6">
                    <Button 
                      onClick={() => handleSelectPlan(plan.id)}
                      className={`w-full ${plan.popular || index === 1 ? 'gradient-bg' : ''}`}
                      variant={plan.popular || index === 1 ? 'default' : 'outline'}
                    >
                      {user ? `Upgrade to ${plan.name}` : 'Start Free Trial'}
                    </Button>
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

        {/* Simple FAQ */}
        <section className="py-16 bg-gray-50 dark:bg-gray-900/50">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-2xl font-bold mb-4">Frequently Asked Questions</h2>
            </div>
            
            <div className="max-w-2xl mx-auto space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Can I change plans anytime?</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm text-gray-600">
                    Yes! You can upgrade or downgrade your plan at any time.
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">Do you offer a free trial?</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm text-gray-600">
                    We offer a 14-day free trial for all new customers.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t bg-background py-12">
        <div className="container">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <div className="h-8 w-8 rounded-lg gradient-bg flex items-center justify-center">
                  <span className="text-sm font-bold text-primary-foreground">RR</span>
                </div>
                <span className="text-xl font-semibold gradient-text">ReviewRiches</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Turn customers into reviewers with interactive wheels.
              </p>
            </div>
            
            <div className="space-y-3">
              <h3 className="font-semibold">Product</h3>
              <ul className="space-y-2 text-sm">
                <li><Link to="/#features" className="text-muted-foreground hover:text-foreground">Features</Link></li>
                <li><Link to="/pricing" className="text-muted-foreground hover:text-foreground">Pricing</Link></li>
                <li><Link to="/demo" className="text-muted-foreground hover:text-foreground">Demo</Link></li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h3 className="font-semibold">Support</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="mailto:support@reviewriches.io" className="text-muted-foreground hover:text-foreground">Contact</a></li>
                <li><Link to="/help" className="text-muted-foreground hover:text-foreground">Help Center</Link></li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h3 className="font-semibold">Legal</h3>
              <ul className="space-y-2 text-sm">
                <li><Link to="/legal/privacy" className="text-muted-foreground hover:text-foreground">Privacy Policy</Link></li>
                <li><Link to="/legal/terms" className="text-muted-foreground hover:text-foreground">Terms of Service</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="mt-8 border-t pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2024 ReviewRiches. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Pricing;
