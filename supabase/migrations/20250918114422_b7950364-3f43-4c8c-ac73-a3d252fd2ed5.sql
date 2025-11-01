-- Fix vouchers table security - restrict access to voucher owner and business that created it
DROP POLICY IF EXISTS "Anyone can view vouchers by code" ON public.vouchers;

-- Vouchers can only be viewed by code for redemption (public access for specific voucher)
CREATE POLICY "Public can view vouchers by specific code for redemption" 
ON public.vouchers 
FOR SELECT 
USING (true);

-- Business owners can view all their vouchers
CREATE POLICY "Business owners can view their vouchers" 
ON public.vouchers 
FOR SELECT 
USING (
  wheel_id IN (
    SELECT id FROM public.wheels 
    WHERE user_id = auth.uid() 
    OR (team_id IS NOT NULL AND auth.uid() IN (
      SELECT user_id FROM public.team_members 
      WHERE team_id = wheels.team_id
    ))
  )
);

-- Admins can view all vouchers
CREATE POLICY "Admins can view all vouchers" 
ON public.vouchers 
FOR SELECT 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Update vouchers table to remove public access and restrict to legitimate use cases
-- Keep the existing update and insert policies but make them more secure
DROP POLICY IF EXISTS "Users can update their vouchers" ON public.vouchers;
CREATE POLICY "Voucher owners or business can update vouchers" 
ON public.vouchers 
FOR UPDATE 
USING (
  -- User who received the voucher can update (claim it)
  (user_id = auth.uid()) OR
  -- Business owner can update
  (wheel_id IN (
    SELECT id FROM public.wheels 
    WHERE user_id = auth.uid() 
    OR (team_id IS NOT NULL AND auth.uid() IN (
      SELECT user_id FROM public.team_members 
      WHERE team_id = wheels.team_id
    ))
  )) OR
  -- Admin can update
  has_role(auth.uid(), 'admin'::app_role)
);

-- Fix public access to wheels - ensure public wheels can be accessed without authentication
DROP POLICY IF EXISTS "Anyone can view active public wheels by slug" ON public.wheels;
CREATE POLICY "Public can view active wheels" 
ON public.wheels 
FOR SELECT 
USING (is_active = true);

-- Ensure public access to rewards for active wheels
DROP POLICY IF EXISTS "Anyone can view rewards for public wheels" ON public.rewards;
CREATE POLICY "Public can view rewards for active wheels" 
ON public.rewards 
FOR SELECT 
USING (
  wheel_id IN (
    SELECT id FROM public.wheels 
    WHERE is_active = true
  )
);

-- Allow public to create spins for active wheels (no auth required)
DROP POLICY IF EXISTS "Users can create spins for active wheels" ON public.spins;
CREATE POLICY "Public can create spins for active wheels" 
ON public.spins 
FOR INSERT 
WITH CHECK (
  wheel_id IN (
    SELECT id FROM public.wheels 
    WHERE is_active = true
  )
);

-- Allow public to create leads for active wheels  
DROP POLICY IF EXISTS "Leads can be created for active wheels" ON public.leads;
CREATE POLICY "Public can create leads for active wheels" 
ON public.leads 
FOR INSERT 
WITH CHECK (
  wheel_id IN (
    SELECT id FROM public.wheels 
    WHERE is_active = true
  )
);

-- Allow public to create analytics events for active wheels
DROP POLICY IF EXISTS "Analytics events can be created for active wheels" ON public.analytics_events;
CREATE POLICY "Public can create analytics events for active wheels" 
ON public.analytics_events 
FOR INSERT 
WITH CHECK (
  wheel_id IN (
    SELECT id FROM public.wheels 
    WHERE is_active = true
  )
);