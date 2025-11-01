import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  Star, 
  ExternalLink,
  Gift,
  QrCode,
  Download,
  CheckCircle,
  Sparkles,
  Loader2
} from 'lucide-react';

interface Profile {
  user_id: string;
  display_name: string;
  business_name: string;
  business_description: string;
  business_address: string;
  business_phone: string;
  business_email: string;
  website_url: string;
  google_review_url: string;
  logo_url: string;
  banner_url: string;
}

interface Wheel {
  id: string;
  name: string;
  description: string;
  background_color: string;
  text_color: string;
  logo_url: string;
  thank_you_message: string;
  require_email: boolean;
  require_phone: boolean;
  spin_limit_per_user: number;
  google_review_url: string;
  facebook_page_url: string;
  website_url: string;
}

interface Reward {
  id: string;
  title: string;
  description: string;
  type: string;
  value: string;
  color: string;
  probability: number;
}

interface SpinResult {
  reward: Reward;
  couponCode: string;
  qrCodeUrl: string;
}

const ReviewToRevenue = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [profile, setProfile] = useState<Profile | null>(null);
  const [wheel, setWheel] = useState<Wheel | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState<'welcome' | 'spin' | 'email' | 'review' | 'voucher'>('welcome');
  const [spinning, setSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState<SpinResult | null>(null);
  const [email, setEmail] = useState('');
  const [hasSpun, setHasSpun] = useState(false);
  const [hasReviewed, setHasReviewed] = useState(false);
  
  useEffect(() => {
    if (slug) {
      fetchData();
      checkSpinEligibility();
    }
  }, [slug]);

  const fetchData = async () => {
    try {
      // Fetch wheel data and profile by slug
      const { data: wheelData, error: wheelError } = await supabase
        .from('wheels')
        .select(`
          *,
          rewards (*),
          profiles!wheels_user_id_fkey (*)
        `)
        .eq('slug', slug)
        .eq('is_active', true)
        .single();

      if (wheelError || !wheelData) {
        toast({
          title: "Page Not Found",
          description: "The wheel or business page you're looking for doesn't exist.",
          variant: "destructive",
        });
        navigate('/');
        return;
      }

      setWheel(wheelData);
      setProfile(wheelData.profiles[0]); // Fix: profiles is an array, take first element
      setRewards(wheelData.rewards || []);
      
    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: "Error",
        description: "Failed to load page. Please try again.",
        variant: "destructive",
      });
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const checkSpinEligibility = async () => {
    try {
      const ipResponse = await fetch('https://api.ipify.org?format=json');
      const { ip } = await ipResponse.json();
      
      const { data: spinData } = await supabase
        .from('user_spins')
        .select('*')
        .eq('ip_address', ip)
        .eq('spin_date', new Date().toISOString().split('T')[0])
        .single();

      setHasSpun(!!spinData);
    } catch (error) {
      console.error('Error checking spin eligibility:', error);
    }
  };

  const handleStartSpin = () => {
    if (hasSpun) {
      toast({
        title: "Already Spun Today",
        description: "You can only spin once per day. Come back tomorrow!",
        variant: "destructive",
      });
      return;
    }
    setCurrentStep('spin');
  };

  const handleSpin = async () => {
    if (!wheel || !rewards.length || spinning) return;

    setSpinning(true);

    try {
      // Get user IP
      const ipResponse = await fetch('https://api.ipify.org?format=json');
      const { ip } = await ipResponse.json();
      
      // Simulate wheel spinning animation
      await new Promise(resolve => setTimeout(resolve, 3000));

      // Weighted random selection
      const totalProbability = rewards.reduce((sum, reward) => sum + reward.probability, 0);
      let randomValue = Math.random() * totalProbability;
      
      let selectedReward = rewards[0];
      for (const reward of rewards) {
        randomValue -= reward.probability;
        if (randomValue <= 0) {
          selectedReward = reward;
          break;
        }
      }

      // Generate coupon code
      const couponCode = `${selectedReward.type.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
      
      // Generate QR code URL  
      const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(couponCode)}`;

      // Record the spin
      await supabase
        .from('user_spins')
        .insert({
          user_id: profile?.user_id,
          ip_address: ip,
          spin_date: new Date().toISOString().split('T')[0]
        });

      const result: SpinResult = {
        reward: selectedReward,
        couponCode,
        qrCodeUrl
      };

      setSpinResult(result);
      setHasSpun(true);
      setCurrentStep('email');
      
    } catch (error) {
      console.error('Error during spin:', error);
      toast({
        title: "Error",
        description: "Failed to process spin. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSpinning(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !spinResult || !wheel) return;

    try {
      // Record lead
      await supabase
        .from('leads')
        .insert({
          wheel_id: wheel.id,
          email: email,
          user_ip_address: null, // Would be set server-side
          user_agent: navigator.userAgent
        });

      // Create voucher
      await supabase
        .from('vouchers')
        .insert({
          code: spinResult.couponCode,
          user_id: profile?.user_id,
          wheel_id: wheel.id,
          reward_title: spinResult.reward.title,
          reward_description: spinResult.reward.description || `You won ${spinResult.reward.title}!`,
          qr_code_url: spinResult.qrCodeUrl,
          email: email,
          expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        });

      // Send email notification
      try {
        await supabase.functions.invoke('send-voucher-email', {
          body: {
            email: email,
            businessName: profile?.business_name || profile?.display_name || 'Business',
            rewardTitle: spinResult.reward.title,
            rewardDescription: spinResult.reward.description || `You won ${spinResult.reward.title}!`,
            couponCode: spinResult.couponCode,
            qrCodeUrl: spinResult.qrCodeUrl,
            googleReviewUrl: wheel.google_review_url
          }
        });
      } catch (emailError) {
        console.error('Failed to send email:', emailError);
      }

      setCurrentStep('review');
      
      toast({
        title: "Prize Secured! 🎉",
        description: "Your prize has been sent to your email. Please leave a review to complete the process!",
      });

    } catch (error) {
      console.error('Error submitting email:', error);
      toast({
        title: "Error",
        description: "Failed to process your email. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleReviewClick = async () => {
    if (wheel?.google_review_url) {
      // Record analytics event
      await supabase
        .from('analytics_events')
        .insert({
          wheel_id: wheel.id,
          event_type: 'review_click',
          user_email: email,
          metadata: { source: 'review_flow' }
        });

      setHasReviewed(true);
      window.open(wheel.google_review_url, '_blank');
      
      // Auto advance to voucher step after 3 seconds
      setTimeout(() => {
        setCurrentStep('voucher');
      }, 3000);
    }
  };

  const downloadQRCode = () => {
    if (spinResult?.qrCodeUrl) {
      const link = document.createElement('a');
      link.href = spinResult.qrCodeUrl;
      link.download = `${spinResult.couponCode}.png`;
      link.click();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!wheel || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md">
          <CardContent className="text-center py-8">
            <h1 className="text-2xl font-bold mb-2">Page Not Found</h1>
            <p className="text-muted-foreground">
              The business page you're looking for doesn't exist.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen py-8 px-4"
      style={{ backgroundColor: wheel.background_color || '#ffffff', color: wheel.text_color || '#000000' }}
    >
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          {(wheel.logo_url || profile.logo_url) && (
            <img 
              src={wheel.logo_url || profile.logo_url} 
              alt={wheel.name || profile.business_name} 
              className="h-16 mx-auto mb-4 object-contain"
            />
          )}
          <h1 className="text-3xl font-bold mb-2">
            {wheel.name || profile.business_name || profile.display_name}
          </h1>
          {(wheel.description || profile.business_description) && (
            <p className="text-lg opacity-90">
              {wheel.description || profile.business_description}
            </p>
          )}
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Business Info */}
          <Card className="bg-card/95 backdrop-blur-sm shadow-xl">
            <CardHeader>
              <CardTitle className="text-xl">About Us</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Contact Information */}
              <div className="space-y-2">
                {profile.business_address && (
                  <div className="flex items-start gap-3 text-sm">
                    <MapPin className="h-4 w-4 mt-1 text-primary" />
                    <span>{profile.business_address}</span>
                  </div>
                )}
                {profile.business_phone && (
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="h-4 w-4 text-primary" />
                    <span>{profile.business_phone}</span>
                  </div>
                )}
                {profile.business_email && (
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="h-4 w-4 text-primary" />
                    <span>{profile.business_email}</span>
                  </div>
                )}
                {profile.website_url && (
                  <div className="flex items-center gap-3 text-sm">
                    <Globe className="h-4 w-4 text-primary" />
                    <a 
                      href={profile.website_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      Visit Website
                    </a>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Main Content */}
          <Card className="bg-card/95 backdrop-blur-sm shadow-xl">
            <CardContent className="pt-6">
              
              {/* Welcome Step */}
              {currentStep === 'welcome' && (
                <div className="text-center space-y-6">
                  <div className="w-16 h-16 mx-auto bg-primary/20 rounded-full flex items-center justify-center">
                    <Gift className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold mb-2">Win Amazing Prizes!</h2>
                    <p className="text-muted-foreground mb-4">
                      Spin our wheel of fortune for a chance to win exclusive rewards and discounts!
                    </p>
                  </div>
                  <Button
                    onClick={handleStartSpin}
                    disabled={hasSpun}
                    className="w-full"
                    size="lg"
                  >
                    {hasSpun ? 'Already Spun Today' : 'Start Spinning!'}
                  </Button>
                  {hasSpun && (
                    <p className="text-sm text-muted-foreground">
                      Come back tomorrow for another chance to win!
                    </p>
                  )}
                </div>
              )}

              {/* Spin Step */}
              {currentStep === 'spin' && (
                <div className="space-y-6">
                  <div className="text-center">
                    <h2 className="text-2xl font-bold mb-2">Spin the Wheel!</h2>
                    <p className="text-muted-foreground">Click the button to spin</p>
                  </div>
                  
                  {/* Wheel */}
                  <div className="flex justify-center">
                    <div className="relative">
                      <div 
                        className="w-64 h-64 rounded-full border-4 border-primary transition-transform duration-[3000ms] ease-out"
                        style={{ 
                          background: rewards.length > 0 ? 
                            `conic-gradient(${rewards.map((reward, index) => 
                              `${reward.color} ${(rewards.slice(0, index).reduce((acc, r) => acc + r.probability, 0) * 3.6)}deg ${((rewards.slice(0, index + 1).reduce((acc, r) => acc + r.probability, 0)) * 3.6)}deg`
                            ).join(', ')})` : 
                            'conic-gradient(#8b5cf6 0deg 360deg)',
                          transform: spinning ? 'rotate(1440deg)' : 'rotate(0deg)'
                        }}
                      >
                        {/* Wheel sections with text */}
                        {rewards.map((reward, index) => {
                          const startAngle = rewards.slice(0, index).reduce((acc, r) => acc + r.probability, 0) * 3.6;
                          const endAngle = rewards.slice(0, index + 1).reduce((acc, r) => acc + r.probability, 0) * 3.6;
                          const midAngle = (startAngle + endAngle) / 2;
                          
                          return (
                            <div
                              key={reward.id}
                              className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white"
                              style={{
                                transform: `rotate(${midAngle}deg)`,
                                transformOrigin: 'center'
                              }}
                            >
                              <span className="transform -rotate-90 truncate max-w-16">
                                {reward.title}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                      
                      {/* Pointer */}
                      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1">
                        <div className="w-0 h-0 border-l-4 border-r-4 border-b-8 border-l-transparent border-r-transparent border-b-primary"></div>
                      </div>
                    </div>
                  </div>

                  <Button
                    onClick={handleSpin}
                    disabled={spinning}
                    className="w-full"
                    size="lg"
                  >
                    {spinning ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Spinning...
                      </>
                    ) : (
                      'Spin Now!'
                    )}
                  </Button>
                </div>
              )}

              {/* Email Step */}
              {currentStep === 'email' && spinResult && (
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto bg-success/20 rounded-full flex items-center justify-center mb-4">
                      <Sparkles className="h-8 w-8 text-success" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Congratulations!</h2>
                    <div className="p-4 bg-success/10 rounded-lg border border-success/20">
                      <p className="text-lg font-semibold text-success">{spinResult.reward.title}</p>
                      {spinResult.reward.description && (
                        <p className="text-sm text-muted-foreground">{spinResult.reward.description}</p>
                      )}
                    </div>
                  </div>

                  <form onSubmit={handleEmailSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="email">Enter your email to receive your prize:</Label>
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="your@email.com"
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full" size="lg">
                      Get My Prize Code
                    </Button>
                  </form>
                </div>
              )}

              {/* Review Step */}
              {currentStep === 'review' && (
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto bg-primary/20 rounded-full flex items-center justify-center mb-4">
                      <Star className="h-8 w-8 text-primary" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Almost Done!</h2>
                    <p className="text-muted-foreground mb-4">
                      Help others discover our amazing service by leaving a quick review on Google.
                    </p>
                  </div>

                  <Button
                    onClick={handleReviewClick}
                    className="w-full"
                    size="lg"
                  >
                    <Star className="mr-2 h-4 w-4" />
                    Leave a Google Review
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </Button>

                  {hasReviewed && (
                    <div className="text-center p-4 bg-success/10 rounded-lg border border-success/20">
                      <CheckCircle className="h-6 w-6 mx-auto text-success mb-2" />
                      <p className="text-sm text-success font-medium">
                        Thank you for your review! Redirecting to your prize...
                      </p>
                    </div>
                  )}

                  <Button
                    variant="outline"
                    onClick={() => setCurrentStep('voucher')}
                    className="w-full"
                  >
                    Skip & Go to Prize
                  </Button>
                </div>
              )}

              {/* Voucher Step */}
              {currentStep === 'voucher' && spinResult && (
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto bg-success/20 rounded-full flex items-center justify-center mb-4">
                      <QrCode className="h-8 w-8 text-success" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Your Prize is Ready!</h2>
                    <p className="text-muted-foreground">
                      Show this QR code or voucher code when you visit us to redeem your prize.
                    </p>
                  </div>

                  {/* Voucher Details */}
                  <div className="p-6 bg-background rounded-lg border space-y-4">
                    <div className="text-center">
                      <p className="text-lg font-semibold mb-2">{spinResult.reward.title}</p>
                      <div className="p-3 bg-muted rounded-lg border-2 border-dashed">
                        <code className="text-lg font-mono font-bold">{spinResult.couponCode}</code>
                      </div>
                    </div>

                    {/* QR Code */}
                    <div className="text-center">
                      <img 
                        src={spinResult.qrCodeUrl} 
                        alt="Prize QR Code" 
                        className="w-48 h-48 mx-auto border rounded-lg"
                      />
                    </div>
                  </div>

                  <Button onClick={downloadQRCode} className="w-full" size="lg">
                    <Download className="mr-2 h-4 w-4" />
                    Download QR Code
                  </Button>

                  <div className="text-center text-sm text-muted-foreground">
                    <p>✅ Check your email ({email}) for a copy of this voucher.</p>
                    <p>💡 Look in Inbox, Promotions, or Spam folders.</p>
                    <p>🏪 Show this code when you visit us next time!</p>
                  </div>
                </div>
              )}
              
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ReviewToRevenue;