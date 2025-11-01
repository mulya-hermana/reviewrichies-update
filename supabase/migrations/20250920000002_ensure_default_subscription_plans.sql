-- Ensure default subscription plans exist
-- This migration inserts default subscription plans if they don't already exist

INSERT INTO public.subscription_plans (name, description, price_monthly, price_yearly, features, max_wheels, max_rewards_per_wheel, max_spins_per_month, analytics_enabled, team_members_allowed, custom_branding, priority_support)
SELECT 'Free', 'Perfect for trying out the service', 0.00, 0.00, '["1 Wheel", "5 Rewards per Wheel", "100 Spins per Month", "Basic Analytics"]', 1, 5, 100, false, 1, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.subscription_plans WHERE name = 'Free');

INSERT INTO public.subscription_plans (name, description, price_monthly, price_yearly, features, max_wheels, max_rewards_per_wheel, max_spins_per_month, analytics_enabled, team_members_allowed, custom_branding, priority_support)
SELECT 'Starter', 'Great for small businesses', 29.00, 290.00, '["3 Wheels", "10 Rewards per Wheel", "1,000 Spins per Month", "Advanced Analytics", "Email Support"]', 3, 10, 1000, true, 3, false, false
WHERE NOT EXISTS (SELECT 1 FROM public.subscription_plans WHERE name = 'Starter');

INSERT INTO public.subscription_plans (name, description, price_monthly, price_yearly, features, max_wheels, max_rewards_per_wheel, max_spins_per_month, analytics_enabled, team_members_allowed, custom_branding, priority_support)
SELECT 'Pro', 'Perfect for growing businesses', 79.00, 790.00, '["10 Wheels", "Unlimited Rewards", "10,000 Spins per Month", "Advanced Analytics", "Team Collaboration", "Custom Branding", "Priority Support"]', 10, -1, 10000, true, 10, true, true
WHERE NOT EXISTS (SELECT 1 FROM public.subscription_plans WHERE name = 'Pro');

INSERT INTO public.subscription_plans (name, description, price_monthly, price_yearly, features, max_wheels, max_rewards_per_wheel, max_spins_per_month, analytics_enabled, team_members_allowed, custom_branding, priority_support)
SELECT 'Enterprise', 'For large organizations', 199.00, 1990.00, '["Unlimited Wheels", "Unlimited Rewards", "Unlimited Spins", "Advanced Analytics", "Unlimited Team Members", "Custom Branding", "Priority Support", "API Access"]', -1, -1, -1, true, -1, true, true
WHERE NOT EXISTS (SELECT 1 FROM public.subscription_plans WHERE name = 'Enterprise');