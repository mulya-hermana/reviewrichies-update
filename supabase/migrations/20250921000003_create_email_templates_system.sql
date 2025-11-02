-- Create email templates system
CREATE TABLE email_templates (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    subject TEXT NOT NULL,
    html_content TEXT NOT NULL,
    text_content TEXT,
    template_type TEXT NOT NULL DEFAULT 'review_reminder' CHECK (template_type IN ('review_reminder', 'welcome', 'newsletter', 'custom')),
    variables JSONB DEFAULT '{}',
    is_default BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.email_templates ENABLE ROW LEVEL SECURITY;

-- Create policies for email_templates
CREATE POLICY "Users can view their own email templates"
ON public.email_templates
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all email templates"
ON public.email_templates
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can manage their own email templates"
ON public.email_templates
FOR ALL
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all email templates"
ON public.email_templates
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Create trigger for updated_at
CREATE TRIGGER update_email_templates_updated_at
BEFORE UPDATE ON public.email_templates
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for performance
CREATE INDEX idx_email_templates_user_id ON public.email_templates(user_id);
CREATE INDEX idx_email_templates_type ON public.email_templates(template_type);
CREATE INDEX idx_email_templates_active ON public.email_templates(is_active);

-- Insert default review reminder template
INSERT INTO public.email_templates (
    user_id,
    name,
    subject,
    html_content,
    text_content,
    template_type,
    variables,
    is_default
) SELECT 
    id,
    'Default Review Reminder',
    'Please share your review',
    '<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Review Reminder</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .content { margin-bottom: 30px; }
        .button { display: inline-block; padding: 12px 24px; background-color: #007bff; color: white; text-decoration: none; border-radius: 4px; }
        .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>{{business_name}}</h1>
        </div>
        <div class="content">
            <h2>Hello {{customer_name}},</h2>
            <p>Thank you for your recent purchase! We would love to hear about your experience.</p>
            <p>Please take a moment to leave a review by clicking the button below:</p>
            <p style="text-align: center; margin: 30px 0;">
                <a href="{{review_url}}" class="button">Leave a Review</a>
            </p>
            <p>Your feedback helps us improve our service and assists other customers in making informed decisions.</p>
        </div>
        <div class="footer">
            <p>This email was sent by {{business_name}}. If you have any questions, please contact our support team.</p>
        </div>
    </div>
</body>
</html>',
    'Hello {{customer_name}},

Thank you for your recent purchase! We would love to hear about your experience.

Please take a moment to leave a review by visiting: {{review_url}}

Your feedback helps us improve our service and assists other customers in making informed decisions.

Best regards,
{{business_name}}',
    'review_reminder',
    '{"customer_name": "Customer Name", "business_name": "Business Name", "review_url": "Review URL"}',
    true
FROM auth.users LIMIT 1;

-- Update email_campaigns table to reference template_id instead of template_name
ALTER TABLE public.email_campaigns 
ADD COLUMN template_id UUID REFERENCES public.email_templates(id) ON DELETE SET NULL;

-- Update existing campaigns to use the default template
UPDATE public.email_campaigns 
SET template_id = (
    SELECT id FROM public.email_templates 
    WHERE template_type = 'review_reminder' AND is_default = true 
    LIMIT 1
)
WHERE template_id IS NULL;

-- Note: Keep template_name column for backward compatibility during transition
-- After migration is complete, you can remove the template_name column if needed
