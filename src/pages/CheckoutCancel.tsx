import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  XCircle, 
  ArrowLeft,
  CreditCard
} from 'lucide-react';

export default function CheckoutCancel() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session');

  useEffect(() => {
    if (sessionId) {
      // Update session status to cancelled
      supabase
        .from('checkout_sessions')
        .update({ status: 'cancelled' })
        .eq('id', sessionId)
        .then(() => {
          console.log('Checkout session cancelled');
        });
    }
  }, [sessionId]);

  return (
    <div className="container mx-auto py-8">
      <Card className="max-w-md mx-auto">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center">
            <XCircle className="h-6 w-6 text-destructive" />
          </div>
          <CardTitle className="text-2xl">Payment Cancelled</CardTitle>
          <CardDescription>
            Your payment was cancelled. No charges were made to your account.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-muted/50 border rounded-lg p-4">
            <h4 className="font-medium mb-2">Need Help?</h4>
            <p className="text-sm text-muted-foreground">
              If you experienced any issues during checkout or have questions about our pricing, 
              please don't hesitate to contact our support team.
            </p>
          </div>

          <div className="space-y-2">
            <Button onClick={() => navigate('/dashboard/billing')} className="w-full">
              <CreditCard className="mr-2 h-4 w-4" />
              Try Again
            </Button>
            <Button variant="outline" onClick={() => navigate('/dashboard')} className="w-full">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}