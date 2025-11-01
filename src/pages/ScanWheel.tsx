import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { 
  QrCode, 
  CheckCircle, 
  XCircle, 
  Clock,
  ExternalLink
} from 'lucide-react';

interface TokenData {
  wheelId: string;
  slug: string;
  userId: string;
  expiresAt: string;
  timestamp: number;
}

const ScanWheel = () => {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const [tokenData, setTokenData] = useState<TokenData | null>(null);
  const [wheel, setWheel] = useState<any>(null);
  const [validToken, setValidToken] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = searchParams.get('t');
    if (token) {
      verifyToken(token);
    } else {
      setValidToken(false);
      setLoading(false);
    }
  }, [searchParams]);

  const verifyToken = async (token: string) => {
    try {
      // Decode the token
      const decoded = JSON.parse(atob(token));
      setTokenData(decoded);

      // Check if token is expired
      const expiresAt = new Date(decoded.expiresAt);
      const now = new Date();
      
      if (now > expiresAt) {
        setValidToken(false);
        setLoading(false);
        return;
      }

      // Fetch wheel data
      const { data: wheelData, error } = await supabase
        .from('wheels')
        .select('*')
        .eq('slug', decoded.slug)
        .eq('is_active', true)
        .single();

      if (error || !wheelData) {
        setValidToken(false);
      } else {
        setWheel(wheelData);
        setValidToken(true);
        
        // Log the scan
        await supabase.from('analytics_events').insert({
          wheel_id: wheelData.id,
          event_type: 'qr_scan',
          metadata: {
            user_agent: navigator.userAgent,
            timestamp: Date.now()
          }
        });
      }
    } catch (error) {
      console.error('Token verification error:', error);
      setValidToken(false);
    } finally {
      setLoading(false);
    }
  };

  const openWheel = () => {
    if (wheel) {
      const wheelUrl = `https://reviewrichies.lovable.app/spin/${wheel.slug}`;
      window.open(wheelUrl, '_blank');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Verifying QR code...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!validToken) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-destructive/10 via-background to-secondary/10 flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-destructive/20">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
              <XCircle className="h-6 w-6 text-destructive" />
            </div>
            <CardTitle className="text-destructive">Invalid QR Code</CardTitle>
            <CardDescription>
              This QR code is invalid, expired, or the wheel is no longer active.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-sm text-muted-foreground mb-4">
              Please scan a valid QR code or contact the business for assistance.
            </p>
            <Button variant="outline" onClick={() => window.history.back()}>
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-primary/20">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <CheckCircle className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-primary">QR Code Verified!</CardTitle>
          <CardDescription>
            You've successfully scanned the QR code for this wheel.
          </CardDescription>
        </CardHeader>
        
        {wheel && (
          <CardContent className="space-y-4">
            <div className="text-center space-y-2">
              <h3 className="font-semibold text-lg">{wheel.name}</h3>
              {wheel.description && (
                <p className="text-sm text-muted-foreground">{wheel.description}</p>
              )}
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Status:</span>
              <Badge variant="default">Active</Badge>
            </div>

            {tokenData && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Token expires:</span>
                <div className="flex items-center gap-1 text-xs">
                  <Clock className="h-3 w-3" />
                  {new Date(tokenData.expiresAt).toLocaleTimeString()}
                </div>
              </div>
            )}

            <Button onClick={openWheel} className="w-full" size="lg">
              <ExternalLink className="mr-2 h-4 w-4" />
              Open Wheel & Spin
            </Button>

            <div className="text-center">
              <p className="text-xs text-muted-foreground">
                This QR code scan has been logged for analytics purposes.
              </p>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
};

export default ScanWheel;