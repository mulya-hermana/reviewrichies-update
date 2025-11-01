-- Enhanced business profile fields
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS logo_url TEXT,
ADD COLUMN IF NOT EXISTS banner_url TEXT,
ADD COLUMN IF NOT EXISTS business_address TEXT,
ADD COLUMN IF NOT EXISTS business_phone TEXT,
ADD COLUMN IF NOT EXISTS business_email TEXT,
ADD COLUMN IF NOT EXISTS business_description TEXT,
ADD COLUMN IF NOT EXISTS booking_url TEXT,
ADD COLUMN IF NOT EXISTS website_url TEXT;

-- Create subscription checkout sessions table
CREATE TABLE IF NOT EXISTS public.checkout_sessions (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    plan_id UUID NOT NULL REFERENCES public.subscription_plans(id),
    paypal_order_id TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    amount NUMERIC NOT NULL,
    currency TEXT NOT NULL DEFAULT 'USD',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    completed_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}'::jsonb
);

-- Enable RLS on checkout sessions
ALTER TABLE public.checkout_sessions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for checkout sessions
CREATE POLICY "Users can view their own checkout sessions"
ON public.checkout_sessions
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own checkout sessions"
ON public.checkout_sessions
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own checkout sessions"
ON public.checkout_sessions
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all checkout sessions"
ON public.checkout_sessions
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create storage bucket for business assets
INSERT INTO storage.buckets (id, name, public, allowed_mime_types, file_size_limit)
VALUES ('business-assets', 'business-assets', true, ARRAY['image/jpeg', 'image/png', 'image/webp'], 5242880)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for business assets
CREATE POLICY "Users can upload their business assets"
ON storage.objects
FOR INSERT 
WITH CHECK (
    bucket_id = 'business-assets' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view their business assets"
ON storage.objects
FOR SELECT
USING (
    bucket_id = 'business-assets' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Anyone can view public business assets"
ON storage.objects
FOR SELECT
USING (bucket_id = 'business-assets');

CREATE POLICY "Users can update their business assets"
ON storage.objects
FOR UPDATE
USING (
    bucket_id = 'business-assets' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their business assets"
ON storage.objects
FOR DELETE
USING (
    bucket_id = 'business-assets' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);