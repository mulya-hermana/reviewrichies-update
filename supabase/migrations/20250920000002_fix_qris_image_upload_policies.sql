-- Fix storage policies to properly support QRIS image uploads
-- This migration ensures that users can properly upload QRIS images to the business-assets bucket

-- Ensure the business-assets bucket exists
INSERT INTO storage.buckets (id, name, public, allowed_mime_types, file_size_limit)
VALUES ('business-assets', 'business-assets', true, ARRAY['image/jpeg', 'image/png', 'image/webp'], 5242880)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies to recreate them properly
DROP POLICY IF EXISTS "Users can upload their business assets" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their business assets" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view public business assets" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their business assets" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their business assets" ON storage.objects;

-- Create proper storage policies for business assets
CREATE POLICY "Users can upload their business assets"
ON storage.objects
FOR INSERT 
WITH CHECK (
    bucket_id = 'business-assets' 
    AND (auth.uid()::text = (storage.foldername(name))[1] OR auth.role() = 'admin')
);

CREATE POLICY "Users can view their business assets"
ON storage.objects
FOR SELECT
USING (
    bucket_id = 'business-assets' 
    AND (auth.uid()::text = (storage.foldername(name))[1] OR auth.role() = 'admin')
);

CREATE POLICY "Anyone can view public business assets"
ON storage.objects
FOR SELECT
USING (bucket_id = 'business-assets' AND (storage.foldername(name))[1] IS NOT NULL);

CREATE POLICY "Users can update their business assets"
ON storage.objects
FOR UPDATE
USING (
    bucket_id = 'business-assets' 
    AND (auth.uid()::text = (storage.foldername(name))[1] OR auth.role() = 'admin')
);

CREATE POLICY "Users can delete their business assets"
ON storage.objects
FOR DELETE
USING (
    bucket_id = 'business-assets' 
    AND (auth.uid()::text = (storage.foldername(name))[1] OR auth.role() = 'admin')
);

-- Grant permissions for storage operations
GRANT ALL ON TABLE storage.objects TO authenticated;
GRANT ALL ON TABLE storage.buckets TO authenticated;