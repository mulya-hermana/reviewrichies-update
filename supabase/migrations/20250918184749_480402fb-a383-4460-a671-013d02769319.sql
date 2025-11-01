-- Fix function search path security issue
-- Update all existing functions to have immutable search_path

-- Update get_coupon_by_code function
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

-- Update has_role function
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

-- Update get_current_user_role function
CREATE OR REPLACE FUNCTION public.get_current_user_role()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path = 'public'
AS $function$
  SELECT role::text FROM public.user_roles WHERE user_id = auth.uid() LIMIT 1;
$function$;

-- Update handle_new_user function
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

-- Update sync_public_profile function
CREATE OR REPLACE FUNCTION public.sync_public_profile()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
BEGIN
  INSERT INTO public.public_profiles (
    user_id,
    username,
    display_name,
    business_name,
    business_description,
    business_address,
    business_phone,
    business_email,
    website_url,
    google_review_url,
    logo_url,
    banner_url,
    is_public
  )
  VALUES (
    NEW.user_id,
    NEW.username,
    NEW.display_name,
    NEW.business_name,
    NEW.business_description,
    NEW.business_address,
    NEW.business_phone,
    NEW.business_email,
    NEW.website_url,
    NEW.google_review_url,
    NEW.logo_url,
    NEW.banner_url,
    COALESCE(NEW.username IS NOT NULL, false)
  )
  ON CONFLICT (user_id)
  DO UPDATE SET
    username = NEW.username,
    display_name = NEW.display_name,
    business_name = NEW.business_name,
    business_description = NEW.business_description,
    business_address = NEW.business_address,
    business_phone = NEW.business_phone,
    business_email = NEW.business_email,
    website_url = NEW.website_url,
    google_review_url = NEW.google_review_url,
    logo_url = NEW.logo_url,
    banner_url = NEW.banner_url,
    is_public = COALESCE(NEW.username IS NOT NULL, false),
    updated_at = now();
  
  RETURN NEW;
END;
$function$;

-- Update update_user_statistics function
CREATE OR REPLACE FUNCTION public.update_user_statistics()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
BEGIN
  -- Insert or update user statistics based on the action
  IF TG_TABLE_NAME = 'spins' THEN
    INSERT INTO public.user_statistics (user_id, total_spins)
    SELECT w.user_id, 1
    FROM public.wheels w
    WHERE w.id = NEW.wheel_id
    ON CONFLICT (user_id)
    DO UPDATE SET 
      total_spins = user_statistics.total_spins + 1,
      updated_at = now();
      
    -- Update coupons issued if coupon_code exists
    IF NEW.coupon_code IS NOT NULL THEN
      INSERT INTO public.user_statistics (user_id, total_coupons_issued)
      SELECT w.user_id, 1
      FROM public.wheels w
      WHERE w.id = NEW.wheel_id
      ON CONFLICT (user_id)
      DO UPDATE SET 
        total_coupons_issued = user_statistics.total_coupons_issued + 1,
        updated_at = now();
    END IF;
  END IF;
  
  IF TG_TABLE_NAME = 'leads' THEN
    INSERT INTO public.user_statistics (user_id, total_emails_collected)
    SELECT w.user_id, 1
    FROM public.wheels w
    WHERE w.id = NEW.wheel_id
    ON CONFLICT (user_id)
    DO UPDATE SET 
      total_emails_collected = user_statistics.total_emails_collected + 1,
      updated_at = now();
  END IF;
  
  IF TG_TABLE_NAME = 'analytics_events' AND NEW.event_type = 'review_click' THEN
    INSERT INTO public.user_statistics (user_id, total_review_clicks)
    SELECT w.user_id, 1
    FROM public.wheels w
    WHERE w.id = NEW.wheel_id
    ON CONFLICT (user_id)
    DO UPDATE SET 
      total_review_clicks = user_statistics.total_review_clicks + 1,
      updated_at = now();
  END IF;
  
  IF TG_TABLE_NAME = 'wheels' THEN
    INSERT INTO public.user_statistics (user_id, total_wheels_created)
    VALUES (NEW.user_id, 1)
    ON CONFLICT (user_id)
    DO UPDATE SET 
      total_wheels_created = user_statistics.total_wheels_created + 1,
      updated_at = now();
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Update update_user_role_on_subscription function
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