import imageCompression from 'browser-image-compression';

export interface ImageCompressionOptions {
  maxSizeMB?: number;
  maxWidthOrHeight?: number;
  useWebWorker?: boolean;
  fileType?: string;
}

export const compressImage = async (
  file: File, 
  options: ImageCompressionOptions = {}
): Promise<File> => {
  const defaultOptions = {
    maxSizeMB: 1, // Default to 1MB
    maxWidthOrHeight: 1920, // Default max dimension
    useWebWorker: true,
    fileType: file.type, // Keep original format
    ...options,
  };

  try {
    const compressedFile = await imageCompression(file, defaultOptions);
    return compressedFile;
  } catch (error) {
    console.error('Image compression failed:', error);
    // Return original file if compression fails
    return file;
  }
};

export const uploadImageToSupabase = async (
  file: File, 
  bucket: string, 
  path: string
): Promise<string | null> => {
  try {
    // Import here to avoid issues with SSR
    const { supabase } = await import('@/integrations/supabase/client');
    
    // Compress image before upload
    const compressedFile = await compressImage(file, {
      maxSizeMB: 0.5, // Smaller for profile images
      maxWidthOrHeight: 800,
    });

    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, compressedFile, {
        cacheControl: '3600',
        upsert: true,
      });

    if (error) {
      console.error('Upload error:', error);
      return null;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    return publicUrl;
  } catch (error) {
    console.error('Upload failed:', error);
    return null;
  }
};

export const validateImageFile = (file: File): boolean => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const maxSize = 10 * 1024 * 1024; // 10MB

  if (!allowedTypes.includes(file.type)) {
    return false;
  }

  if (file.size > maxSize) {
    return false;
  }

  return true;
};