-- Fix the update_user_statistics function to handle different table contexts properly
CREATE OR REPLACE FUNCTION public.update_user_statistics()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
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
  
  -- Fix: Only check event_type for analytics_events table
  IF TG_TABLE_NAME = 'analytics_events' THEN
    IF NEW.event_type = 'review_click' THEN
      INSERT INTO public.user_statistics (user_id, total_review_clicks)
      SELECT w.user_id, 1
      FROM public.wheels w
      WHERE w.id = NEW.wheel_id
      ON CONFLICT (user_id)
      DO UPDATE SET 
        total_review_clicks = user_statistics.total_review_clicks + 1,
        updated_at = now();
    END IF;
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