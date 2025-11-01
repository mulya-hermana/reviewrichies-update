-- Remove overly permissive public SELECT on coupons and add secure RPC for code lookup

-- 1) Drop public policy that allowed full-table reads
DROP POLICY IF EXISTS "Anyone can view coupons by code" ON public.coupons;

-- 2) Create a SECURITY DEFINER RPC that returns a coupon by exact code
CREATE OR REPLACE FUNCTION public.get_coupon_by_code(p_code text)
RETURNS SETOF public.coupons
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT c.*
  FROM public.coupons c
  WHERE c.code = p_code
  LIMIT 1
$$;

-- 3) Allow anonymous and authenticated callers to invoke the RPC
GRANT EXECUTE ON FUNCTION public.get_coupon_by_code(text) TO anon, authenticated;