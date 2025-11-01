-- Create subscription plans table
CREATE TABLE public.subscription_plans (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  description text,
  price_monthly decimal(10,2) NOT NULL,
  price_yearly decimal(10,2),
  features jsonb DEFAULT '[]'::jsonb,
  max_wheels integer DEFAULT 1,
  max_rewards_per_wheel integer DEFAULT 5,
  max_spins_per_month integer DEFAULT 100,
  analytics_enabled boolean DEFAULT false,
  team_members_allowed integer DEFAULT 1,
  custom_branding boolean DEFAULT false,
  priority_support boolean DEFAULT false,
  active boolean DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create subscriptions table
CREATE TABLE public.subscriptions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  plan_id uuid NOT NULL REFERENCES public.subscription_plans(id),
  status text NOT NULL DEFAULT 'trial', -- trial, active, past_due, canceled, expired
  payment_method text, -- paypal, stripe, etc
  payment_id text, -- external payment system ID
  current_period_start TIMESTAMP WITH TIME ZONE,
  current_period_end TIMESTAMP WITH TIME ZONE,
  trial_end TIMESTAMP WITH TIME ZONE,
  canceled_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, plan_id)
);

-- Create teams table
CREATE TABLE public.teams (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  owner_id uuid NOT NULL,
  subscription_id uuid REFERENCES public.subscriptions(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create team members table
CREATE TABLE public.team_members (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id uuid NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  role text NOT NULL DEFAULT 'member', -- owner, admin, member
  invited_by uuid,
  invited_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  joined_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(team_id, user_id)
);

-- Create wheels table
CREATE TABLE public.wheels (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  team_id uuid REFERENCES public.teams(id),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  is_active boolean DEFAULT true,
  background_color text DEFAULT '#ffffff',
  text_color text DEFAULT '#000000',
  logo_url text,
  thank_you_message text DEFAULT 'Thank you for spinning!',
  google_review_url text,
  facebook_page_url text,
  website_url text,
  spin_limit_per_user integer DEFAULT 1,
  require_email boolean DEFAULT true,
  require_phone boolean DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create rewards table  
CREATE TABLE public.rewards (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  wheel_id uuid NOT NULL REFERENCES public.wheels(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  type text NOT NULL DEFAULT 'discount', -- discount, freebie, coupon, no_luck
  value text, -- "20%", "$5 off", "Free Coffee", etc
  probability integer NOT NULL DEFAULT 10, -- percentage chance 1-100
  color text DEFAULT '#ff6b6b',
  is_active boolean DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create spins table
CREATE TABLE public.spins (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  wheel_id uuid NOT NULL REFERENCES public.wheels(id) ON DELETE CASCADE,
  reward_id uuid REFERENCES public.rewards(id),
  user_email text,
  user_phone text,
  user_name text,
  user_ip_address inet,
  user_agent text,
  result_type text, -- won, no_luck
  coupon_code text,
  is_redeemed boolean DEFAULT false,
  redeemed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create coupons table
CREATE TABLE public.coupons (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  wheel_id uuid NOT NULL REFERENCES public.wheels(id) ON DELETE CASCADE,
  spin_id uuid REFERENCES public.spins(id),
  code text UNIQUE NOT NULL,
  reward_title text NOT NULL,
  reward_description text,
  expires_at TIMESTAMP WITH TIME ZONE,
  is_used boolean DEFAULT false,
  used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create analytics events table
CREATE TABLE public.analytics_events (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  wheel_id uuid NOT NULL REFERENCES public.wheels(id) ON DELETE CASCADE,
  event_type text NOT NULL, -- spin, email_collected, coupon_generated, coupon_redeemed, review_clicked
  user_email text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wheels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- RLS Policies for subscription_plans (public read, admin write)
CREATE POLICY "Anyone can view active subscription plans" ON public.subscription_plans
  FOR SELECT USING (active = true);

CREATE POLICY "Admins can manage subscription plans" ON public.subscription_plans
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for subscriptions
CREATE POLICY "Users can view their own subscriptions" ON public.subscriptions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own subscriptions" ON public.subscriptions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own subscriptions" ON public.subscriptions
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all subscriptions" ON public.subscriptions
  FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for teams
CREATE POLICY "Users can view their teams" ON public.teams
  FOR SELECT USING (
    auth.uid() = owner_id OR 
    auth.uid() IN (SELECT user_id FROM public.team_members WHERE team_id = id)
  );

CREATE POLICY "Users can create teams" ON public.teams
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Team owners can update their teams" ON public.teams
  FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Admins can view all teams" ON public.teams
  FOR SELECT USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for team_members  
CREATE POLICY "Team members can view team membership" ON public.team_members
  FOR SELECT USING (
    auth.uid() = user_id OR
    auth.uid() IN (SELECT owner_id FROM public.teams WHERE id = team_id) OR
    auth.uid() IN (SELECT user_id FROM public.team_members WHERE team_id = team_members.team_id AND role IN ('owner', 'admin'))
  );

CREATE POLICY "Team owners and admins can manage members" ON public.team_members
  FOR ALL USING (
    auth.uid() IN (SELECT owner_id FROM public.teams WHERE id = team_id) OR
    auth.uid() IN (SELECT user_id FROM public.team_members WHERE team_id = team_members.team_id AND role IN ('owner', 'admin'))
  );

-- RLS Policies for wheels
CREATE POLICY "Users can view their own wheels" ON public.wheels
  FOR SELECT USING (
    auth.uid() = user_id OR
    (team_id IS NOT NULL AND auth.uid() IN (SELECT user_id FROM public.team_members WHERE team_id = wheels.team_id))
  );

CREATE POLICY "Users can create wheels" ON public.wheels
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own wheels" ON public.wheels
  FOR UPDATE USING (
    auth.uid() = user_id OR
    (team_id IS NOT NULL AND auth.uid() IN (SELECT user_id FROM public.team_members WHERE team_id = wheels.team_id AND role IN ('owner', 'admin')))
  );

CREATE POLICY "Anyone can view active public wheels by slug" ON public.wheels
  FOR SELECT USING (is_active = true);

-- RLS Policies for rewards
CREATE POLICY "Users can manage rewards for their wheels" ON public.rewards
  FOR ALL USING (
    wheel_id IN (
      SELECT id FROM public.wheels WHERE 
        auth.uid() = user_id OR
        (team_id IS NOT NULL AND auth.uid() IN (SELECT user_id FROM public.team_members WHERE team_id = wheels.team_id))
    )
  );

CREATE POLICY "Anyone can view rewards for public wheels" ON public.rewards
  FOR SELECT USING (
    wheel_id IN (SELECT id FROM public.wheels WHERE is_active = true)
  );

-- RLS Policies for spins  
CREATE POLICY "Users can view spins for their wheels" ON public.spins
  FOR SELECT USING (
    wheel_id IN (
      SELECT id FROM public.wheels WHERE 
        auth.uid() = user_id OR
        (team_id IS NOT NULL AND auth.uid() IN (SELECT user_id FROM public.team_members WHERE team_id = wheels.team_id))
    )
  );

CREATE POLICY "Anyone can create spins" ON public.spins
  FOR INSERT WITH CHECK (true);

-- RLS Policies for coupons
CREATE POLICY "Users can view coupons for their wheels" ON public.coupons
  FOR SELECT USING (
    wheel_id IN (
      SELECT id FROM public.wheels WHERE 
        auth.uid() = user_id OR
        (team_id IS NOT NULL AND auth.uid() IN (SELECT user_id FROM public.team_members WHERE team_id = wheels.team_id))
    )
  );

CREATE POLICY "Anyone can view coupons by code" ON public.coupons
  FOR SELECT USING (true);

CREATE POLICY "System can create coupons" ON public.coupons
  FOR INSERT WITH CHECK (true);

-- RLS Policies for analytics_events
CREATE POLICY "Users can view analytics for their wheels" ON public.analytics_events
  FOR SELECT USING (
    wheel_id IN (
      SELECT id FROM public.wheels WHERE 
        auth.uid() = user_id OR
        (team_id IS NOT NULL AND auth.uid() IN (SELECT user_id FROM public.team_members WHERE team_id = wheels.team_id))
    )
  );

CREATE POLICY "System can create analytics events" ON public.analytics_events
  FOR INSERT WITH CHECK (true);

-- Insert default subscription plans
INSERT INTO public.subscription_plans (name, description, price_monthly, price_yearly, features, max_wheels, max_rewards_per_wheel, max_spins_per_month, analytics_enabled, team_members_allowed, custom_branding, priority_support) VALUES
('Free', 'Perfect for trying out the service', 0.00, 0.00, '["1 Wheel", "5 Rewards per Wheel", "100 Spins per Month", "Basic Analytics"]', 1, 5, 100, false, 1, false, false),
('Starter', 'Great for small businesses', 29.00, 290.00, '["3 Wheels", "10 Rewards per Wheel", "1,000 Spins per Month", "Advanced Analytics", "Email Support"]', 3, 10, 1000, true, 3, false, false),
('Pro', 'Perfect for growing businesses', 79.00, 790.00, '["10 Wheels", "Unlimited Rewards", "10,000 Spins per Month", "Advanced Analytics", "Team Collaboration", "Custom Branding", "Priority Support"]', 10, -1, 10000, true, 10, true, true),
('Enterprise', 'For large organizations', 199.00, 1990.00, '["Unlimited Wheels", "Unlimited Rewards", "Unlimited Spins", "Advanced Analytics", "Unlimited Team Members", "Custom Branding", "Priority Support", "API Access"]', -1, -1, -1, true, -1, true, true);

-- Create function to update user role based on subscription
CREATE OR REPLACE FUNCTION update_user_role_on_subscription()
RETURNS TRIGGER AS $$
BEGIN
  -- When subscription becomes active, promote user to business_owner
  IF NEW.status = 'active' AND (OLD.status IS NULL OR OLD.status != 'active') THEN
    UPDATE public.user_roles 
    SET role = 'business_owner'::app_role
    WHERE user_id = NEW.user_id AND role = 'user'::app_role;
    
    -- If no user role exists, create business_owner role
    INSERT INTO public.user_roles (user_id, role)
    SELECT NEW.user_id, 'business_owner'::app_role
    WHERE NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = NEW.user_id);
  END IF;
  
  -- When subscription becomes inactive, demote user back to regular user
  IF NEW.status IN ('canceled', 'expired', 'past_due') AND OLD.status = 'active' THEN
    UPDATE public.user_roles 
    SET role = 'user'::app_role
    WHERE user_id = NEW.user_id AND role = 'business_owner'::app_role;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for subscription role updates
CREATE TRIGGER subscription_role_trigger
  AFTER INSERT OR UPDATE ON public.subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_user_role_on_subscription();

-- Update user_roles enum to include 'user' role
ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'user';

-- Create triggers for updated_at
CREATE TRIGGER update_subscription_plans_updated_at
  BEFORE UPDATE ON public.subscription_plans
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_subscriptions_updated_at
  BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_teams_updated_at
  BEFORE UPDATE ON public.teams
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_team_members_updated_at
  BEFORE UPDATE ON public.team_members
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_wheels_updated_at
  BEFORE UPDATE ON public.wheels
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_rewards_updated_at
  BEFORE UPDATE ON public.rewards
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();