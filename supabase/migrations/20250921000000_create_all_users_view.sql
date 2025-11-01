-- Create a view that combines auth.users with profiles and user_roles
-- This will allow admins to see all registered users, even those without profiles

DROP VIEW IF EXISTS public.all_users;
CREATE VIEW public.all_users AS
SELECT
  u.id as user_id,
  u.email,
  u.created_at,
  u.updated_at,
  u.last_sign_in_at,
  u.email_confirmed_at,
  u.phone,
  u.confirmed_at,
  u.raw_user_meta_data,
  p.display_name,
  p.business_name,
  p.business_phone,
  p.business_email,
  p.subscription_status,
  p.trial_expiry,
  COALESCE(ur.role, 'user') as role,
  p.avatar_url,
  p.business_address,
  p.business_description,
  p.logo_url,
  p.banner_url,
  p.currency_preference
FROM auth.users u
LEFT JOIN public.profiles p ON u.id = p.user_id
LEFT JOIN public.user_roles ur ON u.id = ur.user_id
ORDER BY u.created_at DESC;

-- Grant access to the view for admins
GRANT SELECT ON public.all_users TO authenticated;
GRANT SELECT ON public.all_users TO service_role;

-- Create RLS policy for the view
CREATE POLICY "Admins can view all users" ON public.all_users
FOR SELECT
USING (has_role(auth.uid(), 'admin') OR has_role(auth.uid(), 'business_owner'));

-- Create a function to refresh the view (if needed)
CREATE OR REPLACE FUNCTION public.refresh_all_users_view()
RETURNS void AS $$
BEGIN
  -- This is a regular view, not materialized, so no need to refresh
  NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;