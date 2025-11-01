-- Fix search_path for all existing functions to resolve security warning
-- Update existing functions to have proper search_path settings

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$function$;

CREATE OR REPLACE FUNCTION public.get_coupon_by_code(p_code text)
RETURNS SETOF coupons
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $function$
  SELECT c.*
  FROM public.coupons c
  WHERE c.code = p_code
  LIMIT 1
$function$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER 
SET search_path = 'public'
AS $function$
BEGIN
  -- Insert profile with 7-day trial
  INSERT INTO public.profiles (
    user_id, 
    display_name, 
    avatar_url, 
    business_name,
    trial_expiry,
    subscription_status
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name'),
    NEW.raw_user_meta_data ->> 'avatar_url',
    NEW.raw_user_meta_data ->> 'business_name',
    NOW() + INTERVAL '7 days',
    'trial'
  );
  
  -- Assign user role by default
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user');
  
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.update_user_role_on_subscription()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $function$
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
$function$;