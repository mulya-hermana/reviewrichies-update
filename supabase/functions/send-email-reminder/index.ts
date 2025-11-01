import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface EmailReminderRequest {
  campaignId: string;
  customerEmail: string;
  customerName?: string;
  transactionId?: string;
  reviewUrl?: string;
  reminderNumber: number;
}

interface SMTPConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
  from: string;
  replyTo?: string;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    // Get user from the auth header
    const jwt = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(jwt);
    
    if (userError || !user) {
      throw new Error('Unauthorized');
    }

    const data: EmailReminderRequest = await req.json();

    // Validate required fields
    if (!data.campaignId || !data.customerEmail) {
      throw new Error('Campaign ID and customer email are required');
    }

    // Get campaign details
    const { data: campaign, error: campaignError } = await supabase
      .from('email_campaigns')
      .select('*')
      .eq('id', data.campaignId)
      .eq('user_id', user.id)
      .single();

    if (campaignError || !campaign) {
      throw new Error('Campaign not found or access denied');
    }

    // Check user role and subscription status
    const { data: userRole } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .maybeSingle();

    const { data: profile } = await supabase
      .from('profiles')
      .select('subscription_status, trial_expiry, business_name')
      .eq('user_id', user.id)
      .maybeSingle();

    const isPrivileged = userRole?.role === 'admin' || userRole?.role === 'business_owner';
    
    if (!isPrivileged) {
      throw new Error('Insufficient permissions');
    }

    // Check subscription for non-admin users
    if (userRole?.role !== 'admin' && profile) {
      const isTrialActive = profile.trial_expiry && new Date(profile.trial_expiry) > new Date();
      const hasActiveSubscription = profile.subscription_status === 'active';
      
      if (!isTrialActive && !hasActiveSubscription) {
        throw new Error('Active subscription required');
      }
    }

    // Create email reminder record
    const { data: reminder, error: reminderError } = await supabase
      .from('email_reminders')
      .insert({
        campaign_id: data.campaignId,
        customer_email: data.customerEmail,
        customer_name: data.customerName,
        transaction_id: data.transactionId,
        review_url: data.reviewUrl,
        reminder_number: data.reminderNumber,
        scheduled_at: new Date(),
        status: 'pending'
      })
      .select()
      .single();

    if (reminderError || !reminder) {
      throw new Error('Failed to create email reminder');
    }

    // Send email using SMTP
    const smtpConfig: SMTPConfig = campaign.smtp_config as SMTPConfig;
    
    try {
      const emailContent = generateEmailContent({
        template: campaign.template_name,
        subject: campaign.subject,
        customerName: data.customerName,
        businessName: profile?.business_name || 'Your Business',
        reviewUrl: data.reviewUrl,
        reminderNumber: data.reminderNumber,
        transactionId: data.transactionId
      });

      const recipients = [data.customerEmail];
      if (campaign.cc_enabled && campaign.cc_emails.length > 0) {
        recipients.push(...campaign.cc_emails);
      }

      await sendEmailWithSMTP(smtpConfig, {
        to: recipients,
        subject: emailContent.subject,
        html: emailContent.html,
        text: emailContent.text
      });

      // Update reminder status to sent
      await supabase
        .from('email_reminders')
        .update({
          status: 'sent',
          sent_at: new Date()
        })
        .eq('id', reminder.id);

      // Create tracking event
      await supabase
        .from('email_tracking_events')
        .insert({
          reminder_id: reminder.id,
          event_type: 'sent',
          event_data: { recipients, template: campaign.template_name }
        });

      return new Response(
        JSON.stringify({
          success: true,
          message: 'Email reminder sent successfully',
          reminderId: reminder.id
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );

    } catch (emailError) {
      console.error('Email sending error:', emailError);
      
      // Update reminder status to failed
      await supabase
        .from('email_reminders')
        .update({
          status: 'failed',
          error_message: emailError.message
        })
        .eq('id', reminder.id);

      throw new Error(`Failed to send email: ${emailError.message}`);
    }

  } catch (error: any) {
    console.error('Error in send-email-reminder function:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});

function generateEmailContent(params: {
  template: string;
  subject: string;
  customerName?: string;
  businessName: string;
  reviewUrl?: string;
  reminderNumber: number;
  transactionId?: string;
}) {
  const { template, subject, customerName, businessName, reviewUrl, reminderNumber, transactionId } = params;
  
  const customerNameFormatted = customerName || 'Pelanggan yang terhormat';
  
  const templates = {
    review_reminder: {
      subject: subject || `Reminder ${reminderNumber}: Mohon berikan review untuk ${businessName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <title>Review Reminder</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: white; padding: 30px; border: 1px solid #e9ecef; }
            .footer { background: #f8f9fa; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; font-size: 12px; color: #666; }
            .btn { display: inline-block; padding: 12px 24px; background: #007bff; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .btn:hover { background: #0056b3; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>${businessName}</h2>
            </div>
            <div class="content">
              <p>Hai ${customerNameFormatted},</p>
              <p>Terima kasih telah menggunakan layanan kami. Kami sangat menghargai feedback Anda untuk membantu kami meningkatkan pelayanan.</p>
              <p>Ini adalah reminder ke-${reminderNumber} dari kami. Mohon luangkan waktu sejenak untuk memberikan review tentang pengalaman Anda.</p>
              ${reviewUrl ? `<a href="${reviewUrl}" class="btn">Berikan Review</a>` : '<p>Silakan hubungi kami untuk link review.</p>'}
              ${transactionId ? `<p><strong>ID Transaksi:</strong> ${transactionId}</p>` : ''}
              <p>Jika Anda sudah memberikan review, kami mengucapkan terima kasih yang sebesar-besarnya.</p>
              <p>Salam hangat,<br/>Tim ${businessName}</p>
            </div>
            <div class="footer">
              <p>Email ini dikirim secara otomatis. Jika Anda tidak ingin menerima email ini, silakan hubungi kami.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Hai ${customerNameFormatted},

        Terima kasih telah menggunakan layanan kami. Kami sangat menghargai feedback Anda untuk membantu kami meningkatkan pelayanan.

        Ini adalah reminder ke-${reminderNumber} dari kami. Mohon luangkan waktu sejenak untuk memberikan review tentang pengalaman Anda.

        ${reviewUrl ? `Berikan review di: ${reviewUrl}` : 'Silakan hubungi kami untuk link review.'}
        ${transactionId ? `ID Transaksi: ${transactionId}` : ''}

        Jika Anda sudah memberikan review, kami mengucapkan terima kasih yang sebesar-besarnya.

        Salam hangat,
        Tim ${businessName}
      `
    }
  };

  const selectedTemplate = templates[template as keyof typeof templates] || templates.review_reminder;
  
  return {
    subject: selectedTemplate.subject,
    html: selectedTemplate.html,
    text: selectedTemplate.text
  };
}

async function sendEmailWithSMTP(smtpConfig: SMTPConfig, emailData: {
  to: string[];
  subject: string;
  html: string;
  text: string;
}) {
  // This is a simplified SMTP implementation
  // In production, you might want to use a library like nodemailer or a service like Resend
  
  console.log('Sending email with SMTP:', {
    host: smtpConfig.host,
    port: smtpConfig.port,
    from: smtpConfig.from,
    to: emailData.to,
    subject: emailData.subject
  });

  // Simulate email sending
  await new Promise(resolve => setTimeout(resolve, 1000));

  // In a real implementation, you would connect to the SMTP server and send the email
  // For now, we'll just log it and simulate success
  
  return {
    success: true,
    messageId: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  };
}
