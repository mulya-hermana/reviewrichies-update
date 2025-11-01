-- Create email reminders system
-- Email campaigns table
CREATE TABLE public.email_campaigns (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    subject TEXT NOT NULL,
    template_name TEXT NOT NULL,
    smtp_config JSONB NOT NULL DEFAULT '{}',
    cc_enabled BOOLEAN DEFAULT false,
    cc_emails TEXT[] DEFAULT '{}',
    schedule_config JSONB NOT NULL DEFAULT '{"reminders": [1, 3, 7], "unit": "days"}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Email reminders table
CREATE TABLE public.email_reminders (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    campaign_id UUID NOT NULL REFERENCES public.email_campaigns(id) ON DELETE CASCADE,
    customer_email TEXT NOT NULL,
    customer_name TEXT,
    transaction_id TEXT,
    review_url TEXT,
    reminder_number INTEGER NOT NULL,
    scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
    sent_at TIMESTAMP WITH TIME ZONE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed', 'bounced')),
    opened_at TIMESTAMP WITH TIME ZONE,
    clicked_at TIMESTAMP WITH TIME ZONE,
    review_submitted_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Email tracking events table
CREATE TABLE public.email_tracking_events (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    reminder_id UUID NOT NULL REFERENCES public.email_reminders(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL CHECK (event_type IN ('sent', 'delivered', 'opened', 'clicked', 'bounced', 'complained', 'unsubscribed')),
    event_data JSONB DEFAULT '{}',
    ip_address INET,
    user_agent TEXT,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.email_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_tracking_events ENABLE ROW LEVEL SECURITY;

-- Create policies for email_campaigns
CREATE POLICY "Users can view their own email campaigns"
ON public.email_campaigns
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all email campaigns"
ON public.email_campaigns
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can manage their own email campaigns"
ON public.email_campaigns
FOR ALL
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all email campaigns"
ON public.email_campaigns
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Create policies for email_reminders
CREATE POLICY "Users can view reminders for their campaigns"
ON public.email_reminders
FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.email_campaigns 
        WHERE id = campaign_id AND user_id = auth.uid()
    )
);

CREATE POLICY "Admins can view all reminders"
ON public.email_reminders
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Create policies for email_tracking_events
CREATE POLICY "Users can view tracking for their campaigns"
ON public.email_tracking_events
FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.email_reminders er
        JOIN public.email_campaigns ec ON er.campaign_id = ec.id
        WHERE er.id = reminder_id AND ec.user_id = auth.uid()
    )
);

CREATE POLICY "Admins can view all tracking events"
ON public.email_tracking_events
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

-- Create triggers for updated_at
CREATE TRIGGER update_email_campaigns_updated_at
BEFORE UPDATE ON public.email_campaigns
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_email_reminders_updated_at
BEFORE UPDATE ON public.email_reminders
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for performance
CREATE INDEX idx_email_campaigns_user_id ON public.email_campaigns(user_id);
CREATE INDEX idx_email_reminders_campaign_id ON public.email_reminders(campaign_id);
CREATE INDEX idx_email_reminders_status ON public.email_reminders(status);
CREATE INDEX idx_email_reminders_scheduled_at ON public.email_reminders(scheduled_at);
CREATE INDEX idx_email_tracking_events_reminder_id ON public.email_tracking_events(reminder_id);
CREATE INDEX idx_email_tracking_events_timestamp ON public.email_tracking_events(timestamp);
