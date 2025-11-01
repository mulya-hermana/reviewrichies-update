import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { QrCode, Gift, CheckCircle, XCircle, Clock, AlertTriangle, ArrowLeft } from 'lucide-react';

interface RewardQRCode {
  id: string;
  customer_email: string;
  customer_name?: string;
  transaction_id?: string;
  reward_type: string;
  reward_title: string;
  reward_description?: string;
  reward_value?: string;
  qr_token: string;
  scan_url: string;
  is_claimed: boolean;
  claimed_at?: string;
  claimed_by?: string;
  expires_at: string;
  created_at: string;
}

export default function RewardClaim() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [qrCode, setQrCode] = useState<RewardQRCode | null>(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [error, setError] = useState<string>('');
  const [claimerInfo, setClaimerInfo] = useState({
    email: '',
    name: '',
    notes: ''
  });

  useEffect(() => {
    if (token) {
      fetchQRCode(token);
      recordScanEvent(token, 'scan');
    }
  }, [token]);

  const fetchQRCode = async (qrToken: string) => {
    try {
      const { data, error } = await supabase
        .from('reward_qr_codes')
        .select('*')
        .eq('qr_token', qrToken)
        .single();

      if (error) {
        setError('QR code not found or invalid');
        return;
      }

      setQrCode(data);
      
      // Check if expired
      if (new Date(data.expires_at) < new Date()) {
        setError('This QR code has expired');
      }
      
      // Check if already claimed
      if (data.is_claimed) {
        setError('This reward has already been claimed');
      }
      
    } catch (err: any) {
      setError('Failed to load QR code information');
      console.error('Error fetching QR code:', err);
    } finally {
      setLoading(false);
    }
  };

  const recordScanEvent = async (qrToken: string, scanType: string) => {
    try {
      // First get the QR code ID
      const { data: qrData } = await supabase
        .from('reward_qr_codes')
        .select('id')
        .eq('qr_token', qrToken)
        .single();

      if (qrData) {
        await supabase
          .from('qr_scan_events')
          .insert({
            qr_code_id: qrData.id,
            scan_type: scanType,
            ip_address: await getClientIP(),
            user_agent: navigator.userAgent,
            scan_result: { timestamp: new Date().toISOString() }
          });
      }
    } catch (err) {
      console.error('Error recording scan event:', err);
    }
  };

  const getClientIP = async (): Promise<string> => {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch {
      return 'unknown';
    }
  };

  const handleClaim = async () => {
    if (!qrCode || !claimerInfo.email) {
      toast({
        title: 'Missing Information',
        description: 'Please provide your email address to claim the reward.',
        variant: 'destructive'
      });
      return;
    }

    setClaiming(true);

    try {
      // Create reward claim
      const { data: claim, error: claimError } = await supabase
        .from('reward_claims')
        .insert({
          qr_code_id: qrCode.id,
          claimer_email: claimerInfo.email,
          claimer_name: claimerInfo.name,
          claim_data: {
            ip_address: await getClientIP(),
            user_agent: navigator.userAgent,
            notes: claimerInfo.notes
          },
          claim_status: 'pending'
        })
        .select()
        .single();

      if (claimError) throw claimError;

      // Update QR code as claimed
      const { error: updateError } = await supabase
        .from('reward_qr_codes')
        .update({
          is_claimed: true,
          claimed_at: new Date().toISOString(),
          claimed_by: claimerInfo.email
        })
        .eq('id', qrCode.id);

      if (updateError) throw updateError;

      // Record claim event
      await recordScanEvent(qrCode.qr_token, 'claim');

      // Refresh QR code data
      await fetchQRCode(qrCode.qr_token);

      toast({
        title: 'Reward Claimed Successfully!',
        description: 'Your reward has been claimed. You will receive a confirmation email shortly.',
      });

      setClaimerInfo({ email: '', name: '', notes: '' });

    } catch (error: any) {
      toast({
        title: 'Claim Failed',
        description: error.message || 'Failed to claim reward. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setClaiming(false);
    }
  };

  const getStatusIcon = () => {
    if (loading) return <Clock className="h-8 w-8 text-yellow-500" />;
    if (error) return <XCircle className="h-8 w-8 text-red-500" />;
    if (qrCode?.is_claimed) return <CheckCircle className="h-8 w-8 text-green-500" />;
    return <Gift className="h-8 w-8 text-blue-500" />;
  };

  const getStatusText = () => {
    if (loading) return 'Loading...';
    if (error) return error;
    if (qrCode?.is_claimed) return 'Already Claimed';
    return 'Ready to Claim';
  };

  const getRewardTypeIcon = (type: string) => {
    switch (type) {
      case 'gift': return <Gift className="h-6 w-6" />;
      case 'discount': return <QrCode className="h-6 w-6" />;
      default: return <Gift className="h-6 w-6" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center space-y-4">
              {getStatusIcon()}
              <p className="text-center text-muted-foreground">Loading reward information...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
        </div>

        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                {getStatusIcon()}
              </div>
              <CardTitle className="text-2xl">Reward Claim</CardTitle>
              <CardDescription>{getStatusText()}</CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              {qrCode && (
                <>
                  {/* Reward Information */}
                  <div className="bg-blue-50 rounded-lg p-6">
                    <div className="flex items-center gap-3 mb-4">
                      {getRewardTypeIcon(qrCode.reward_type)}
                      <h3 className="text-lg font-semibold">{qrCode.reward_title}</h3>
                    </div>
                    
                    {qrCode.reward_description && (
                      <p className="text-gray-700 mb-4">{qrCode.reward_description}</p>
                    )}
                    
                    {qrCode.reward_value && (
                      <div className="bg-white rounded-md p-3">
                        <span className="text-sm text-gray-500">Reward Value:</span>
                        <span className="ml-2 font-semibold text-lg">{qrCode.reward_value}</span>
                      </div>
                    )}

                    <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Type:</span>
                        <Badge variant="secondary" className="ml-2 capitalize">
                          {qrCode.reward_type}
                        </Badge>
                      </div>
                      <div>
                        <span className="text-gray-500">Expires:</span>
                        <span className="ml-2">
                          {new Date(qrCode.expires_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {qrCode.transaction_id && (
                      <div className="mt-2 text-sm">
                        <span className="text-gray-500">Transaction ID:</span>
                        <span className="ml-2 font-mono">{qrCode.transaction_id}</span>
                      </div>
                    )}
                  </div>

                  {/* Status Messages */}
                  {error && (
                    <Alert variant="destructive">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  {qrCode.is_claimed && (
                    <Alert>
                      <CheckCircle className="h-4 w-4" />
                      <AlertDescription>
                        This reward was claimed on {new Date(qrCode.claimed_at!).toLocaleDateString()} 
                        by {qrCode.claimed_by}
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Claim Form */}
                  {!qrCode.is_claimed && !error && (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="claimer-email">Your Email *</Label>
                        <Input
                          id="claimer-email"
                          type="email"
                          value={claimerInfo.email}
                          onChange={(e) => setClaimerInfo({...claimerInfo, email: e.target.value})}
                          placeholder="your@email.com"
                          required
                        />
                      </div>

                      <div>
                        <Label htmlFor="claimer-name">Your Name</Label>
                        <Input
                          id="claimer-name"
                          value={claimerInfo.name}
                          onChange={(e) => setClaimerInfo({...claimerInfo, name: e.target.value})}
                          placeholder="John Doe"
                        />
                      </div>

                      <div>
                        <Label htmlFor="claimer-notes">Additional Notes (Optional)</Label>
                        <Textarea
                          id="claimer-notes"
                          value={claimerInfo.notes}
                          onChange={(e) => setClaimerInfo({...claimerInfo, notes: e.target.value})}
                          placeholder="Any additional information you'd like to provide..."
                          rows={3}
                        />
                      </div>

                      <Button 
                        onClick={handleClaim} 
                        disabled={claiming || !claimerInfo.email}
                        className="w-full"
                        size="lg"
                      >
                        {claiming ? 'Claiming...' : 'Claim Reward'}
                      </Button>
                    </div>
                  )}

                  {/* Footer Information */}
                  <div className="text-center text-sm text-gray-500 pt-4 border-t">
                    <p>This QR code was generated for {qrCode.customer_email}</p>
                    <p className="mt-1">If you believe this is an error, please contact support.</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
