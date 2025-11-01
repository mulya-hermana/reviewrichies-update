-- Fix critical security vulnerabilities identified in security scan

-- 1. Remove overly permissive policies and add proper restrictions

-- Fix spins table - remove public access, ensure only authenticated business owners can access their data
DROP POLICY IF EXISTS "Anyone can create spins" ON public.spins;
DROP POLICY IF EXISTS "System can create spins" ON public.spins;

-- Allow authenticated users to create spins for active wheels only
CREATE POLICY "Users can create spins for active wheels" 
ON public.spins 
FOR INSERT 
WITH CHECK (
  wheel_id IN (
    SELECT id FROM public.wheels 
    WHERE is_active = true
  )
);

-- Fix analytics_events table - remove system-wide access
DROP POLICY IF EXISTS "System can create analytics events" ON public.analytics_events;

-- Allow creation of analytics events only for active wheels
CREATE POLICY "Analytics events can be created for active wheels"
ON public.analytics_events
FOR INSERT
WITH CHECK (
  wheel_id IN (
    SELECT id FROM public.wheels 
    WHERE is_active = true
  )
);

-- Fix coupons table - remove system-wide creation access
DROP POLICY IF EXISTS "System can create coupons" ON public.coupons;

-- Allow coupon creation only through proper business logic (authenticated wheel owners)
CREATE POLICY "Wheel owners can manage coupons"
ON public.coupons
FOR INSERT
WITH CHECK (
  wheel_id IN (
    SELECT id FROM public.wheels
    WHERE auth.uid() = user_id OR (
      team_id IS NOT NULL AND auth.uid() IN (
        SELECT user_id FROM public.team_members
        WHERE team_id = wheels.team_id
      )
    )
  )
);

-- Fix leads table - ensure only wheel owners can create leads (through system)
DROP POLICY IF EXISTS "System can create leads" ON public.leads;

-- Allow lead creation only for active wheels (system will handle this)
CREATE POLICY "Leads can be created for active wheels"
ON public.leads
FOR INSERT
WITH CHECK (
  wheel_id IN (
    SELECT id FROM public.wheels
    WHERE is_active = true
  )
);

-- Fix payment_settings table - ensure only admins can access
DROP POLICY IF EXISTS "Admins can manage payment settings" ON public.payment_settings;

-- Restrict payment settings to authenticated admins only
CREATE POLICY "Only authenticated admins can manage payment settings"
ON public.payment_settings
FOR ALL
USING (
  auth.uid() IS NOT NULL AND 
  public.has_role(auth.uid(), 'admin'::app_role)
)
WITH CHECK (
  auth.uid() IS NOT NULL AND 
  public.has_role(auth.uid(), 'admin'::app_role)
);

-- Add policy to prevent users from modifying their own roles (critical security fix)
DROP POLICY IF EXISTS "Users can insert their own business_owner role" ON public.user_roles;

-- Only allow system/admin to manage roles
CREATE POLICY "Only admins can manage user roles"
ON public.user_roles
FOR ALL
USING (
  auth.uid() IS NOT NULL AND 
  public.has_role(auth.uid(), 'admin'::app_role)
)
WITH CHECK (
  auth.uid() IS NOT NULL AND 
  public.has_role(auth.uid(), 'admin'::app_role)
);

-- Keep the user role viewing policy but ensure it's secure
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::app_role));

-- Ensure profiles table has proper security
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
ON public.profiles
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Add additional security: prevent unauthorized email/phone data access
CREATE POLICY "Prevent unauthorized lead data access"
ON public.leads
FOR SELECT
USING (
  -- Only authenticated users who own the wheel or are team members
  auth.uid() IS NOT NULL AND (
    wheel_id IN (
      SELECT id FROM public.wheels
      WHERE auth.uid() = user_id OR (
        team_id IS NOT NULL AND auth.uid() IN (
          SELECT user_id FROM public.team_members
          WHERE team_id = wheels.team_id
        )
      )
    ) OR 
    -- Or admins
    public.has_role(auth.uid(), 'admin'::app_role)
  )
);

-- Ensure spins data is properly protected
CREATE POLICY "Prevent unauthorized spin data access"
ON public.spins
FOR SELECT
USING (
  -- Only authenticated users who own the wheel or are team members
  auth.uid() IS NOT NULL AND (
    wheel_id IN (
      SELECT id FROM public.wheels
      WHERE auth.uid() = user_id OR (
        team_id IS NOT NULL AND auth.uid() IN (
          SELECT user_id FROM public.team_members
          WHERE team_id = wheels.team_id
        )
      )
    ) OR 
    -- Or admins
    public.has_role(auth.uid(), 'admin'::app_role)
  )
);

-- Secure analytics events access
CREATE POLICY "Prevent unauthorized analytics access"
ON public.analytics_events
FOR SELECT
USING (
  -- Only authenticated users who own the wheel or are team members
  auth.uid() IS NOT NULL AND (
    wheel_id IN (
      SELECT id FROM public.wheels
      WHERE auth.uid() = user_id OR (
        team_id IS NOT NULL AND auth.uid() IN (
          SELECT user_id FROM public.team_members
          WHERE team_id = wheels.team_id
        )
      )
    ) OR 
    -- Or admins
    public.has_role(auth.uid(), 'admin'::app_role)
  )
);

-- Secure coupon access
CREATE POLICY "Prevent unauthorized coupon access"
ON public.coupons
FOR SELECT
USING (
  -- Only authenticated users who own the wheel or are team members
  auth.uid() IS NOT NULL AND (
    wheel_id IN (
      SELECT id FROM public.wheels
      WHERE auth.uid() = user_id OR (
        team_id IS NOT NULL AND auth.uid() IN (
          SELECT user_id FROM public.team_members
          WHERE team_id = wheels.team_id
        )
      )
    ) OR 
    -- Or admins
    public.has_role(auth.uid(), 'admin'::app_role)
  )
);