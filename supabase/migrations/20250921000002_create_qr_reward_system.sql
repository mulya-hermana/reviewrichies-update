-- Create QR code rewards system
-- Reward QR codes table
CREATE TABLE public.reward_qr_codes (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    customer_email TEXT NOT NULL,
    customer_name TEXT,
    transaction_id TEXT,
    reward_type TEXT NOT NULL DEFAULT 'gift' CHECK (reward_type IN ('gift', 'discount', 'voucher', 'points')),
    reward_title TEXT NOT NULL,
    reward_description TEXT,
    reward_value TEXT, -- Can be amount, percentage, points, etc.
    qr_token TEXT NOT NULL UNIQUE,
    qr_code_url TEXT NOT NULL,
    scan_url TEXT NOT NULL,
    is_claimed BOOLEAN DEFAULT false,
    claimed_at TIMESTAMP WITH TIME ZONE,
    claimed_by TEXT, -- Email or identifier of who claimed
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- QR scan events table
CREATE TABLE public.qr_scan_events (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    qr_code_id UUID NOT NULL REFERENCES public.reward_qr_codes(id) ON DELETE CASCADE,
    scan_type TEXT NOT NULL CHECK (scan_type IN ('scan', 'claim', 'view', 'error')),
    ip_address INET,
    user_agent TEXT,
    location_data JSONB DEFAULT '{}',
    scan_result JSONB DEFAULT '{}',
    error_message TEXT,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Reward claims table
CREATE TABLE public.reward_claims (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    qr_code_id UUID NOT NULL REFERENCES public.reward_qr_codes(id) ON DELETE CASCADE,
    claimer_email TEXT NOT NULL,
    claimer_name TEXT,
    claim_status TEXT NOT NULL DEFAULT 'pending' CHECK (claim_status IN ('pending', 'approved', 'rejected', 'expired')),
    claim_data JSONB DEFAULT '{}',
    approved_by UUID REFERENCES auth.users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Reward settings table (for user-specific reward configurations)
CREATE TABLE public.reward_settings (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    auto_generate_qr BOOLEAN DEFAULT true,
    default_reward_type TEXT DEFAULT 'gift',
    default_expiry_days INTEGER DEFAULT 30,
    qr_design_config JSONB DEFAULT '{}',
    notification_settings JSONB DEFAULT '{"email": true, "sms": false}',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.reward_qr_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qr_scan_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reward_claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reward_settings ENABLE ROW LEVEL SECURITY;

-- Create policies for reward_qr_codes
CREATE POLICY "Users can view their own reward QR codes"
ON public.reward_qr_codes
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all reward QR codes"
ON public.reward_qr_codes
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can manage their own reward QR codes"
ON public.reward_qr_codes
FOR ALL
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all reward QR codes"
ON public.reward_qr_codes
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Create policies for qr_scan_events
CREATE POLICY "Users can view scans for their QR codes"
ON public.qr_scan_events
FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.reward_qr_codes 
        WHERE id = qr_code_id AND user_id = auth.uid()
    )
);

CREATE POLICY "Admins can view all scan events"
ON public.qr_scan_events
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Create policies for reward_claims
CREATE POLICY "Users can view claims for their QR codes"
ON public.reward_claims
FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.reward_qr_codes 
        WHERE id = qr_code_id AND user_id = auth.uid()
    )
);

CREATE POLICY "Admins can view all claims"
ON public.reward_claims
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Create policies for reward_settings
CREATE POLICY "Users can view their own reward settings"
ON public.reward_settings
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own reward settings"
ON public.reward_settings
FOR ALL
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all reward settings"
ON public.reward_settings
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Create triggers for updated_at
CREATE TRIGGER update_reward_qr_codes_updated_at
BEFORE UPDATE ON public.reward_qr_codes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_reward_claims_updated_at
BEFORE UPDATE ON public.reward_claims
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_reward_settings_updated_at
BEFORE UPDATE ON public.reward_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for performance
CREATE INDEX idx_reward_qr_codes_user_id ON public.reward_qr_codes(user_id);
CREATE INDEX idx_reward_qr_codes_qr_token ON public.reward_qr_codes(qr_token);
CREATE INDEX idx_reward_qr_codes_is_claimed ON public.reward_qr_codes(is_claimed);
CREATE INDEX idx_reward_qr_codes_expires_at ON public.reward_qr_codes(expires_at);
CREATE INDEX idx_qr_scan_events_qr_code_id ON public.qr_scan_events(qr_code_id);
CREATE INDEX idx_qr_scan_events_timestamp ON public.qr_scan_events(timestamp);
CREATE INDEX idx_reward_claims_qr_code_id ON public.reward_claims(qr_code_id);
CREATE INDEX idx_reward_claims_status ON public.reward_claims(claim_status);

-- Create function to generate unique QR tokens
CREATE OR REPLACE FUNCTION public.generate_qr_token()
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    token TEXT;
    attempts INTEGER := 0;
BEGIN
    LOOP
        token := encode(gen_random_bytes(16), 'hex');
        EXIT WHEN NOT EXISTS (SELECT 1 FROM public.reward_qr_codes WHERE qr_token = token);
        attempts := attempts + 1;
        IF attempts > 10 THEN
            RAISE EXCEPTION 'Failed to generate unique QR token after 10 attempts';
        END IF;
    END LOOP;
    RETURN token;
END;
$$;

-- Create function to automatically create reward settings for new users
CREATE OR REPLACE FUNCTION public.create_default_reward_settings()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.reward_settings (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;
    RETURN NEW;
END;
$$;

-- Create trigger to automatically create reward settings on user signup
CREATE TRIGGER create_reward_settings_on_user_signup
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.create_default_reward_settings();
