-- Update currency_preference constraint to include all supported currencies
ALTER TABLE public.profiles 
DROP CONSTRAINT IF EXISTS profiles_currency_preference_check;

ALTER TABLE public.profiles 
ADD CONSTRAINT profiles_currency_preference_check 
CHECK (currency_preference IN ('USD', 'IDR', 'EUR', 'GBP'));