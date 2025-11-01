-- Remove the overly permissive policy that allows unrestricted access
DROP POLICY IF EXISTS "System can manage statistics" ON public.user_statistics;

-- Update the trigger function to be SECURITY DEFINER so it can bypass RLS
-- This allows the trigger to work without the overly permissive policy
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

-- Create triggers for automatic statistics updates
DROP TRIGGER IF EXISTS update_spins_statistics ON public.spins;
CREATE TRIGGER update_spins_statistics
  AFTER INSERT ON public.spins
  FOR EACH ROW
  EXECUTE FUNCTION public.update_user_statistics();

DROP TRIGGER IF EXISTS update_leads_statistics ON public.leads;
CREATE TRIGGER update_leads_statistics
  AFTER INSERT ON public.leads
  FOR EACH ROW
  EXECUTE FUNCTION public.update_user_statistics();

DROP TRIGGER IF EXISTS update_analytics_statistics ON public.analytics_events;
CREATE TRIGGER update_analytics_statistics
  AFTER INSERT ON public.analytics_events
  FOR EACH ROW
  EXECUTE FUNCTION public.update_user_statistics();

DROP TRIGGER IF EXISTS update_wheels_statistics ON public.wheels;
CREATE TRIGGER update_wheels_statistics
  AFTER INSERT ON public.wheels
  FOR EACH ROW
  EXECUTE FUNCTION public.update_user_statistics();