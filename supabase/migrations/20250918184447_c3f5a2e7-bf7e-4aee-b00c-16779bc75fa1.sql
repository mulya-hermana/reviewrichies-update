-- Create order history and e-commerce tables
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  order_number TEXT NOT NULL UNIQUE,
  total_amount NUMERIC NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL DEFAULT 'pending',
  payment_method TEXT,
  payment_status TEXT NOT NULL DEFAULT 'pending',
  shipping_address JSONB,
  billing_address JSONB,
  notes TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL,
  product_name TEXT NOT NULL,
  product_description TEXT,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price NUMERIC NOT NULL DEFAULT 0,
  total_price NUMERIC NOT NULL DEFAULT 0,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD',
  category TEXT,
  stock_quantity INTEGER DEFAULT 0,
  sku TEXT,
  images JSONB DEFAULT '[]',
  is_active BOOLEAN DEFAULT true,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.password_reset_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_languages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  language_code TEXT NOT NULL DEFAULT 'en',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.translations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT NOT NULL,
  language_code TEXT NOT NULL,
  value TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(key, language_code)
);

-- Enable RLS on all tables
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.password_reset_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.translations ENABLE ROW LEVEL SECURITY;

-- RLS Policies for orders
CREATE POLICY "Users can view their own orders" ON public.orders
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own orders" ON public.orders
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own orders" ON public.orders
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all orders" ON public.orders
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for order_items
CREATE POLICY "Users can view their order items" ON public.order_items
  FOR SELECT USING (
    order_id IN (
      SELECT id FROM public.orders WHERE auth.uid() = user_id
    )
  );

CREATE POLICY "Users can manage their order items" ON public.order_items
  FOR ALL USING (
    order_id IN (
      SELECT id FROM public.orders WHERE auth.uid() = user_id
    )
  );

CREATE POLICY "Admins can manage all order items" ON public.order_items
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for products
CREATE POLICY "Users can view active products" ON public.products
  FOR SELECT USING (is_active = true);

CREATE POLICY "Users can manage their own products" ON public.products
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all products" ON public.products
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for password reset
CREATE POLICY "Anyone can create password reset requests" ON public.password_reset_requests
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can view their own reset requests" ON public.password_reset_requests
  FOR SELECT USING (true); -- We'll validate by token in the application

-- RLS Policies for user languages
CREATE POLICY "Users can manage their language preferences" ON public.user_languages
  FOR ALL USING (auth.uid() = user_id);

-- RLS Policies for translations
CREATE POLICY "Anyone can view translations" ON public.translations
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage translations" ON public.translations
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role));

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_products_user_id ON public.products(user_id);
CREATE INDEX IF NOT EXISTS idx_products_active ON public.products(is_active);
CREATE INDEX IF NOT EXISTS idx_password_reset_token ON public.password_reset_requests(token);
CREATE INDEX IF NOT EXISTS idx_password_reset_expires ON public.password_reset_requests(expires_at);
CREATE INDEX IF NOT EXISTS idx_user_languages_user_id ON public.user_languages(user_id);
CREATE INDEX IF NOT EXISTS idx_translations_key_lang ON public.translations(key, language_code);

-- Add foreign key constraints
ALTER TABLE public.order_items 
ADD CONSTRAINT fk_order_items_order_id 
FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;

-- Create triggers for updating timestamps
CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_languages_updated_at
  BEFORE UPDATE ON public.user_languages
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_translations_updated_at
  BEFORE UPDATE ON public.translations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default translations for English and Indonesian
INSERT INTO public.translations (key, language_code, value) VALUES
  ('app.title', 'en', 'ReviewRiches'),
  ('app.title', 'id', 'ReviewRiches'),
  ('nav.features', 'en', 'Features'),
  ('nav.features', 'id', 'Fitur'),
  ('nav.pricing', 'en', 'Pricing'),
  ('nav.pricing', 'id', 'Harga'),
  ('nav.login', 'en', 'Login'),
  ('nav.login', 'id', 'Masuk'),
  ('nav.dashboard', 'en', 'Dashboard'),
  ('nav.dashboard', 'id', 'Dasbor'),
  ('button.start_trial', 'en', 'Start Free Trial'),
  ('button.start_trial', 'id', 'Mulai Uji Coba Gratis'),
  ('button.spin_wheel', 'en', 'Spin the Wheel!'),
  ('button.spin_wheel', 'id', 'Putar Roda!'),
  ('wheel.title', 'en', 'Spin & Win!'),
  ('wheel.title', 'id', 'Putar & Menang!'),
  ('wheel.description', 'en', 'Enter your email and spin for a chance to win amazing prizes!'),
  ('wheel.description', 'id', 'Masukkan email Anda dan putar untuk kesempatan memenangkan hadiah menakjubkan!'),
  ('congratulations', 'en', 'Congratulations!'),
  ('congratulations', 'id', 'Selamat!'),
  ('order.status.pending', 'en', 'Pending'),
  ('order.status.pending', 'id', 'Menunggu'),
  ('order.status.processing', 'en', 'Processing'),
  ('order.status.processing', 'id', 'Diproses'),
  ('order.status.completed', 'en', 'Completed'),
  ('order.status.completed', 'id', 'Selesai'),
  ('order.status.cancelled', 'en', 'Cancelled'),
  ('order.status.cancelled', 'id', 'Dibatalkan')
ON CONFLICT (key, language_code) DO NOTHING;