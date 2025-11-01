import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface VoucherEmailRequest {
  email: string;
  businessName: string;
  rewardTitle: string;
  rewardDescription: string;
  couponCode: string;
  qrCodeUrl: string;
  googleReviewUrl?: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const data: VoucherEmailRequest = await req.json();
    
    // For demo purposes, we'll just log the email content
    // In production, this would integrate with an email service like Resend
    console.log('Sending voucher email:', {
      to: data.email,
      subject: `Your ${data.rewardTitle} voucher from ${data.businessName}`,
      content: {
        businessName: data.businessName,
        rewardTitle: data.rewardTitle,
        rewardDescription: data.rewardDescription,
        couponCode: data.couponCode,
        qrCodeUrl: data.qrCodeUrl,
        googleReviewUrl: data.googleReviewUrl
      }
    });

    // Simulate email sending
    await new Promise(resolve => setTimeout(resolve, 1000));

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Voucher email sent successfully' 
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders,
        },
      }
    );
  } catch (error: any) {
    console.error('Error in send-voucher-email function:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message || 'Failed to send email'
      }),
      {
        status: 500,
        headers: { 
          'Content-Type': 'application/json', 
          ...corsHeaders 
        },
      }
    );
  }
};

serve(handler);