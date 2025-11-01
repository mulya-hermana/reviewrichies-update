import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { WheelOfFortune } from '@/components/WheelOfFortune';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  Star, 
  ExternalLink,
  Gift,
  QrCode,
  ArrowRight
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
  tripadvisor_url: string;
  trustpilot_url: string;
  facebook_page_url: string;
  logo_url: string;
  banner_url: string;
}

interface Reward {
  id: string;
  title: string;
  description: string;
  color: string;
  probability: number;
}

interface SpinResult {
  reward: Reward;
  couponCode: string;
  qrCodeUrl: string;
}

const PublicProfile = () => {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [profile, setProfile] = useState<Profile | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasSpun, setHasSpun] = useState(false);
  const [spinResult, setSpinResult] = useState<SpinResult | null>(null);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [email, setEmail] = useState('');
  const [submittingEmail, setSubmittingEmail] = useState(false);

  useEffect(() => {
    if (username) {
      fetchProfileData();
      checkSpinEligibility();
    }
  }, [username]);

  const fetchProfileData = async () => {
    try {
      const { data: profileData, error: profileError } = await supabase
        .from('public_profiles')
        .select('*')
        .eq('username', username)
        .single();

      if (profileError || !profileData) {
        toast({
          title: "Profile Not Found",
          description: "The requested profile could not be found.",
          variant: "destructive",
        });
        navigate('/');
        return;
      }

      // Log the raw data for debugging
      console.log('Raw profile data from database:', profileData);

      // Flatten the profile data since we're now fetching directly from public_profiles
      const flattenedProfileData = {
        ...profileData,
        // Extract nested profile fields if they exist (backward compatibility)
        ...(profileData.profiles ? profileData.profiles : {}),
        // Ensure all required fields are present with fallbacks
        google_review_url: profileData.google_review_url || profileData.profiles?.google_review_url || '',
        tripadvisor_url: profileData.tripadvisor_url || profileData.profiles?.tripadvisor_url || '',
        trustpilot_url: profileData.trustpilot_url || profileData.profiles?.trustpilot_url || '',
        facebook_page_url: profileData.facebook_page_url || profileData.profiles?.facebook_page_url || ''
      };
      
      console.log('Flattened profile data:', flattenedProfileData);
      console.log('Review URLs - Google:', flattenedProfileData.google_review_url, 
                  'TripAdvisor:', flattenedProfileData.tripadvisor_url,
                  'Trustpilot:', flattenedProfileData.trustpilot_url,
                  'Facebook:', flattenedProfileData.facebook_page_url);

      setProfile(flattenedProfileData);

      // Fetch user's wheel and rewards
      const { data: wheelData, error: wheelError } = await supabase
        .from('wheels')
        .select(`
          *,
          rewards (*)
        `)
        .eq('user_id', profileData.user_id)
        .eq('is_active', true)
        .maybeSingle();

      if (wheelData && wheelData.rewards) {
        const rewardList: Reward[] = wheelData.rewards.map((r: any) => ({
          id: r.id,
          title: r.title,
          description: r.description || `You won ${r.title}!`,
          color: r.color,
          probability: r.probability
        }));
        setRewards(rewardList);
      } else {
        // Create default rewards if none exist
        const defaultRewards: Reward[] = [
          { id: '1', title: '10% Off', description: 'Get 10% off your next purchase', color: '#8b5cf6', probability: 30 },
          { id: '2', title: '20% Off', description: 'Get 20% off your next purchase', color: '#10b981', probability: 20 },
          { id: '3', title: 'Free Item', description: 'Get a free item with purchase', color: '#06b6d4', probability: 25 },
          { id: '4', title: '30% Off', description: 'Get 30% off your next purchase', color: '#f59e0b', probability: 15 },
          { id: '5', title: 'Free Service', description: 'Get a free service', color: '#ef4444', probability: 10 }
        ];
        setRewards(defaultRewards);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast({
        title: "Wheel Not Found", 
        description: "The wheel you're looking for doesn't exist or is no longer active.",
        variant: "destructive",
      });
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const checkSpinEligibility = async () => {
    try {
      // Get user IP (in production, this would be handled by the backend)
      const ipResponse = await fetch('https://api.ipify.org?format=json');
      const { ip } = await ipResponse.json();
      
      // Check if IP has already spun today
      const { data: spinData } = await supabase
        .from('user_spins')
        .select('*')
        .eq('ip_address', ip)
        .eq('spin_date', new Date().toISOString().split('T')[0])
        .maybeSingle();

      setHasSpun(!!spinData);
    } catch (error) {
      console.error('Error checking spin eligibility:', error);
    }
  };

  const handleSpin = async (userEmail: string) => {
    try {
      // Get user IP
      const ipResponse = await fetch('https://api.ipify.org?format=json');
      const { ip } = await ipResponse.json();
      
      // Record the spin
      await supabase
        .from('user_spins')
        .insert({
          user_id: profile?.user_id,
          ip_address: ip,
          spin_date: new Date().toISOString().split('T')[0]
        });

      // Record lead (email collection)
        const { data: wheelData } = await supabase
          .from('wheels')
          .select('id')
          .eq('user_id', profile?.user_id)
          .eq('is_active', true)
          .maybeSingle();

      if (wheelData) {
        await supabase
          .from('leads')
          .insert({
            wheel_id: wheelData.id,
            email: userEmail,
            user_ip_address: ip,
            user_agent: navigator.userAgent
          });
      }

      // Simulate weighted random selection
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
      const couponCode = 'WIN' + Math.random().toString(36).substr(2, 8).toUpperCase();
      
      // Generate QR code URL
      const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(couponCode)}`;

      // Create voucher record
      await supabase
        .from('vouchers')
        .insert({
          code: couponCode,
          user_id: profile?.user_id,
          wheel_id: wheelData?.id,
          reward_title: selectedReward.title,
          reward_description: selectedReward.description,
          qr_code_url: qrCodeUrl,
          email: userEmail,
          expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
        });

      // Send email using edge function
      try {
        await supabase.functions.invoke('send-voucher-email', {
          body: {
            email: userEmail,
            businessName: profile?.business_name || profile?.display_name || 'Business',
            rewardTitle: selectedReward.title,
            rewardDescription: selectedReward.description,
            couponCode: couponCode,
            qrCodeUrl: qrCodeUrl
          }
        });
      } catch (emailError) {
        console.error('Failed to send email:', emailError);
        // Don't fail the entire process if email fails
      }

      setHasSpun(true);
      return {
        reward: selectedReward,
        couponCode,
        qrCodeUrl
      };
    } catch (error) {
      console.error('Error during spin:', error);
      throw error;
    }
  };

  const sendVoucherEmail = async (email: string, reward: Reward, couponCode: string, qrCodeUrl: string) => {
    // In production, this would call a proper email service edge function
    console.log('Sending voucher email to:', email, {
      reward,
      couponCode,
      qrCodeUrl
    });
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || submittingEmail) return;

    setSubmittingEmail(true);
    try {
      const result = await handleSpin(email);
      setSpinResult(result);
      setShowEmailForm(false);
      
      toast({
        title: "Congratulations!",
        description: `You won ${result.reward.title}! Check your email for details.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to process your spin. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmittingEmail(false);
    }
  };

  const handleSpinComplete = (result: SpinResult) => {
    setSpinResult(result);
    setShowEmailForm(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">Profile Not Found</h1>
          <p className="text-muted-foreground">The requested profile could not be found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-background/80">
      {/* Banner */}
      {profile.banner_url && (
        <div className="w-full h-48 md:h-64 overflow-hidden">
          <img 
            src={profile.banner_url} 
            alt="Business Banner" 
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="container mx-auto px-6 py-12 -mt-16 relative z-10">
        <div className="grid gap-8 lg:grid-cols-2 max-w-6xl mx-auto">
          {/* Business Profile Card */}
          <Card className="bg-card/95 backdrop-blur-sm shadow-xl border-0">
            <CardHeader className="text-center pb-6 px-8 pt-8">
              <div className="flex justify-center mb-6">
                {profile.logo_url ? (
                  <img 
                    src={profile.logo_url} 
                    alt="Business Logo" 
                    className="w-24 h-24 rounded-full object-cover border-4 border-background shadow-lg"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-primary flex items-center justify-center">
                    <span className="text-3xl font-bold text-primary-foreground">
                      {profile.business_name?.charAt(0) || 'B'}
                    </span>
                  </div>
                )}
              </div>
              <CardTitle className="text-3xl gradient-text mb-3">
                {profile.business_name || profile.display_name}
              </CardTitle>
              {profile.business_description && (
                <CardDescription className="text-lg leading-relaxed">
                  {profile.business_description}
                </CardDescription>
              )}
            </CardHeader>
            
            <CardContent className="space-y-6">
              {/* Contact Information */}
              <div className="space-y-3">
                <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground">
                  Contact Information
                </h3>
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
              </div>

              {/* Call to Action */}
              <div className="pt-4 border-t border-border space-y-3">
                {profile.google_review_url && (
                  <Button className="w-full gradient-bg" asChild>
                    <a 
                      href={profile.google_review_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      <Star className="mr-2 h-4 w-4" />
                      Leave a 5-Star Review
                      <ExternalLink className="ml-2 h-4 w-4" />
                    </a>
                  </Button>
                )}
                
                {profile.tripadvisor_url && (
                  <Button variant="outline" className="w-full" asChild>
                    <a 
                      href={profile.tripadvisor_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      <Star className="mr-2 h-4 w-4" />
                      Review on TripAdvisor
                      <ExternalLink className="ml-2 h-4 w-4" />
                    </a>
                  </Button>
                )}
                
                {profile.trustpilot_url && (
                  <Button variant="outline" className="w-full" asChild>
                    <a 
                      href={profile.trustpilot_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      <Star className="mr-2 h-4 w-4" />
                      Review on Trustpilot
                      <ExternalLink className="ml-2 h-4 w-4" />
                    </a>
                  </Button>
                )}
                
                {profile.facebook_page_url && (
                  <Button variant="outline" className="w-full" asChild>
                    <a 
                      href={profile.facebook_page_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      <Star className="mr-2 h-4 w-4" />
                      Visit our Facebook Page
                      <ExternalLink className="ml-2 h-4 w-4" />
                    </a>
                  </Button>
                )}
                
                {!hasSpun && !spinResult && (
                  <div className="text-center p-4 bg-primary/10 rounded-lg border border-primary/20">
                    <Gift className="h-8 w-8 mx-auto mb-2 text-primary" />
                    <p className="text-sm font-medium">
                      Spin the wheel for a chance to win amazing prizes!
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Wheel Section */}
          <Card className="bg-card/95 backdrop-blur-sm shadow-xl">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <Gift className="h-6 w-6" />
                Spin & Win!
              </CardTitle>
              <CardDescription>
                {hasSpun && !spinResult 
                  ? "You've already spun today. Come back tomorrow!" 
                  : "Spin the wheel for amazing prizes and don't forget to leave us a review!"
                }
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              {!hasSpun && !spinResult && (
                <WheelOfFortune
                  businessName={profile.business_name || profile.display_name || 'Business'}
                  rewards={rewards.map(r => ({
                    id: r.id,
                    title: r.title,
                    color: r.color,
                    probability: r.probability
                  }))}
                  onSpin={async (email) => {
                    const result = await handleSpin(email);
                    setSpinResult(result);
                    return result;
                  }}
                />
              )}

              {hasSpun && !spinResult && (
                <div className="text-center py-8">
                  <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center">
                    <Gift className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Thanks for spinning!</h3>
                  <p className="text-muted-foreground">
                    You can spin again tomorrow. Don't forget to leave us a review!
                  </p>
                </div>
              )}

              {spinResult && (
                <div className="space-y-6">
                  {/* Voucher Result */}
                  <div className="text-center p-6 bg-success/10 rounded-lg border border-success/20">
                    <div className="w-16 h-16 mx-auto mb-4 bg-success/20 rounded-full flex items-center justify-center">
                      <Gift className="h-8 w-8 text-success" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">Congratulations!</h3>
                    <div className="p-4 bg-background rounded-lg mb-4">
                      <p className="text-lg font-semibold text-primary">{spinResult.reward.title}</p>
                      <p className="text-sm text-muted-foreground">{spinResult.reward.description}</p>
                    </div>
                    <div className="mb-4">
                      <p className="text-sm text-muted-foreground mb-2">Your voucher code:</p>
                      <div className="p-3 bg-muted rounded-lg border-2 border-dashed">
                        <code className="text-lg font-mono font-bold">{spinResult.couponCode}</code>
                      </div>
                    </div>
                  </div>

                  {/* QR Code */}
                  <div className="text-center p-4 bg-background rounded-lg border">
                    <h4 className="font-semibold mb-2 flex items-center justify-center gap-2">
                      <QrCode className="h-4 w-4" />
                      Scan to Claim
                    </h4>
                    <img 
                      src={spinResult.qrCodeUrl} 
                      alt="Voucher QR Code" 
                      className="w-32 h-32 mx-auto mb-2"
                    />
                    <p className="text-xs text-muted-foreground">
                      Show this QR code to redeem your prize
                    </p>
                  </div>

                  {/* Email Form */}
                  {showEmailForm && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Get Your Voucher</CardTitle>
                        <CardDescription>
                          Enter your email to receive your voucher details
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <form onSubmit={handleEmailSubmit} className="space-y-4">
                          <div>
                            <Label htmlFor="email">Email Address</Label>
                            <Input
                              id="email"
                              type="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="your@email.com"
                              required
                            />
                          </div>
                          <Button 
                            type="submit" 
                            className="w-full"
                            disabled={submittingEmail}
                          >
                            {submittingEmail ? 'Sending...' : 'Send Voucher to Email'}
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Button>
                        </form>
                      </CardContent>
                    </Card>
                  )}

                  {/* Review Reminder */}
                  {profile.google_review_url && (
                    <div className="text-center p-4 bg-primary/10 rounded-lg border border-primary/20">
                      <Star className="h-6 w-6 mx-auto mb-2 text-primary" />
                      <p className="text-sm font-medium mb-3">
                        Love your prize? Leave us a 5-star review!
                      </p>
                      <Button variant="outline" asChild className="text-sm">
                        <a 
                          href={profile.google_review_url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                        >
                          <Star className="mr-1 h-3 w-3" />
                          Write Review
                          <ExternalLink className="ml-1 h-3 w-3" />
                        </a>
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PublicProfile;