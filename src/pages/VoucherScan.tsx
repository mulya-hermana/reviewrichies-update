import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { 
  QrCode, 
  CheckCircle, 
  XCircle, 
  Gift,
  Calendar,
  ArrowLeft
} from 'lucide-react';

interface Voucher {
  id: string;
  code: string;
  reward_title: string;
  reward_description: string;
  qr_code_url: string;
  email: string;
  is_claimed: boolean;
  claimed_at: string | null;
  expires_at: string;
  scan_limit: number;
  scan_count: number;
  created_at: string;
}

const VoucherScan = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [voucher, setVoucher] = useState<Voucher | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (code) {
      fetchVoucher();
    }
  }, [code]);

  const fetchVoucher = async () => {
    try {
      const { data, error } = await supabase
        .from('vouchers')
        .select('*')
        .eq('code', code)
        .maybeSingle();

      if (error || !data) {
        toast({
          title: "Voucher Not Found",
          description: "The voucher code could not be found or is invalid.",
          variant: "destructive",
        });
        return;
      }

      setVoucher(data);
    } catch (error) {
      console.error('Error fetching voucher:', error);
      toast({
        title: "Error",
        description: "Failed to load voucher details.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClaim = async () => {
    if (!voucher) return;

    try {
      // Check if voucher is still valid
      const now = new Date();
      const expiryDate = new Date(voucher.expires_at);
      
      if (now > expiryDate) {
        toast({
          title: "Voucher Expired",
          description: "This voucher has expired and cannot be claimed.",
          variant: "destructive",
        });
        return;
      }

      if (voucher.is_claimed) {
        toast({
          title: "Already Claimed",
          description: "This voucher has already been claimed.",
          variant: "destructive",
        });
        return;
      }

      if (voucher.scan_count >= voucher.scan_limit) {
        toast({
          title: "Scan Limit Reached",
          description: "This voucher has reached its scan limit.",
          variant: "destructive",
        });
        return;
      }

      // Update voucher as claimed
      const { error } = await supabase
        .from('vouchers')
        .update({
          is_claimed: true,
          claimed_at: new Date().toISOString(),
          scan_count: voucher.scan_count + 1
        })
        .eq('id', voucher.id);

      if (error) throw error;

      toast({
        title: "Voucher Claimed!",
        description: "The voucher has been successfully redeemed.",
      });

      // Refresh voucher data
      fetchVoucher();
    } catch (error) {
      console.error('Error claiming voucher:', error);
      toast({
        title: "Error",
        description: "Failed to claim voucher. Please try again.",
        variant: "destructive",
      });
    }
  };

  const isExpired = voucher ? new Date() > new Date(voucher.expires_at) : false;
  const canClaim = voucher && !voucher.is_claimed && !isExpired && voucher.scan_count < voucher.scan_limit;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!voucher) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md mx-auto">
          <CardContent className="text-center py-8">
            <XCircle className="h-16 w-16 mx-auto mb-4 text-destructive" />
            <h1 className="text-2xl font-bold mb-2">Voucher Not Found</h1>
            <p className="text-muted-foreground mb-4">
              The voucher code could not be found or is invalid.
            </p>
            <Button onClick={() => navigate('/')} variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-background/80 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-md mx-auto">
          <Card className="shadow-xl">
            <CardHeader className="text-center pb-4">
              <div className="flex justify-center mb-4">
                <div className={`p-4 rounded-full ${canClaim ? 'bg-success/20' : voucher.is_claimed ? 'bg-primary/20' : 'bg-destructive/20'}`}>
                  {canClaim ? (
                    <Gift className="h-8 w-8 text-success" />
                  ) : voucher.is_claimed ? (
                    <CheckCircle className="h-8 w-8 text-primary" />
                  ) : (
                    <XCircle className="h-8 w-8 text-destructive" />
                  )}
                </div>
              </div>
              <CardTitle className="text-2xl gradient-text">
                {voucher.reward_title}
              </CardTitle>
              <CardDescription>
                {voucher.reward_description}
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {/* Voucher Code */}
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-2">Voucher Code</p>
                <div className="p-3 bg-muted rounded-lg border-2 border-dashed">
                  <code className="text-lg font-mono font-bold">{voucher.code}</code>
                </div>
              </div>

              {/* QR Code */}
              <div className="text-center">
                <div className="p-4 bg-white rounded-lg border inline-block">
                  <img 
                    src={voucher.qr_code_url} 
                    alt="Voucher QR Code" 
                    className="w-32 h-32"
                  />
                </div>
              </div>

              {/* Status */}
              <div className="text-center">
                {voucher.is_claimed ? (
                  <Badge variant="secondary" className="bg-primary/20 text-primary">
                    <CheckCircle className="mr-1 h-3 w-3" />
                    Already Claimed
                  </Badge>
                ) : isExpired ? (
                  <Badge variant="destructive">
                    <XCircle className="mr-1 h-3 w-3" />
                    Expired
                  </Badge>
                ) : voucher.scan_count >= voucher.scan_limit ? (
                  <Badge variant="destructive">
                    <XCircle className="mr-1 h-3 w-3" />
                    Scan Limit Reached
                  </Badge>
                ) : (
                  <Badge variant="default" className="bg-success text-success-foreground">
                    <Gift className="mr-1 h-3 w-3" />
                    Ready to Claim
                  </Badge>
                )}
              </div>

              {/* Details */}
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center justify-between">
                  <span>Expires:</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(voucher.expires_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Scans:</span>
                  <span>{voucher.scan_count} / {voucher.scan_limit}</span>
                </div>
                {voucher.claimed_at && (
                  <div className="flex items-center justify-between">
                    <span>Claimed:</span>
                    <span>{new Date(voucher.claimed_at).toLocaleDateString()}</span>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <div className="pt-4">
                {canClaim ? (
                  <Button 
                    onClick={handleClaim}
                    className="w-full gradient-bg"
                    size="lg"
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Claim Voucher
                  </Button>
                ) : (
                  <Button variant="outline" className="w-full" disabled>
                    {voucher.is_claimed ? 'Already Claimed' : isExpired ? 'Expired' : 'Cannot Claim'}
                  </Button>
                )}
              </div>

              {/* Back Button */}
              <Button 
                variant="ghost" 
                className="w-full" 
                onClick={() => navigate('/')}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Home
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default VoucherScan;