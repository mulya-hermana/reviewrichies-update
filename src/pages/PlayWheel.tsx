import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { WheelOfFortune } from '@/components/WheelOfFortune';
import { 
  Zap, 
  Gift, 
  Star, 
  ExternalLink,
  CheckCircle,
  ArrowRight
} from 'lucide-react';

interface Wheel {
  id: string;
  name: string;
  description: string;
  background_color: string;
  text_color: string;
  logo_url: string;
  thank_you_message: string;
  google_review_url: string;
  facebook_page_url: string;
  website_url: string;
  spin_limit_per_user: number;
  require_email: boolean;
  require_phone: boolean;
}

interface Reward {
  id: string;
  title: string;
  description: string;
  type: string;
  value: string;
  probability: number;
  color: string;
}

interface SpinResult {
  coupon_code?: string;
  reward_title?: string;
  reward_description?: string;
  result_type: 'won' | 'no_luck';
}

const PlayWheel = () => {
  const { slug } = useParams();
  const { toast } = useToast();
  const [wheel, setWheel] = useState<Wheel | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [spinning, setSpinning] = useState(false);
  const [hasSpun, setHasSpun] = useState(false);
  const [spinResult, setSpinResult] = useState<SpinResult | null>(null);
  const [userInfo, setUserInfo] = useState({
    name: '',
    email: '',
    phone: ''
  });
  const [showForm, setShowForm] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);

  useEffect(() => {
    const fetchWheelData = async () => {
      if (!slug) return;
      
      try {
        // Fetch wheel data
        const { data: wheelData, error: wheelError } = await supabase
          .from('wheels')
          .select('*')
          .eq('slug', slug)
          .eq('is_active', true)
          .maybeSingle();
          
        if (wheelError) {
          console.error('Wheel fetch error:', wheelError);
          toast({
            title: "Wheel Not Found",
            description: "The wheel you're looking for doesn't exist or is no longer active.",
            variant: "destructive"
          });
          return;
        }
        
        if (!wheelData) {
          toast({
            title: "Wheel Not Found", 
            description: "The wheel you're looking for doesn't exist or is no longer active.",
            variant: "destructive"
          });
          return;
        }
        
        // Fetch rewards
        const { data: rewardsData, error: rewardsError } = await supabase
          .from('rewards')
          .select('*')
          .eq('wheel_id', wheelData.id)
          .eq('is_active', true);
          
        if (rewardsError) throw rewardsError;
        
        setWheel(wheelData);
        setRewards(rewardsData || []);
        
        // Track wheel view
        await supabase
          .from('analytics_events')
          .insert({
            wheel_id: wheelData.id,
            event_type: 'wheel_view',
            metadata: { user_agent: navigator.userAgent }
          });
          
      } catch (error) {
        console.error('Error fetching wheel:', error);
        toast({
          title: "Wheel Not Found",
          description: "The wheel you're looking for doesn't exist or is no longer active.",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchWheelData();
  }, [slug, toast]);

  const handleSpin = async () => {
    if (!wheel || spinning || hasSpun) return;
    
    setSpinning(true);
    
    try {
      // Determine winning reward based on probability
      const totalProbability = rewards.reduce((sum, reward) => sum + reward.probability, 0);
      const random = Math.random() * totalProbability;
      
      let currentSum = 0;
      let wonReward: Reward | null = null;
      
      for (const reward of rewards) {
        currentSum += reward.probability;
        if (random <= currentSum) {
          wonReward = reward;
          break;
        }
      }
      
      // Create spin record
      const spinData = {
        wheel_id: wheel.id,
        reward_id: wonReward?.id || null,
        user_name: userInfo.name || null,
        user_email: userInfo.email || null,
        user_phone: userInfo.phone || null,
        user_ip_address: null, // Will be set by database
        user_agent: navigator.userAgent,
        result_type: wonReward ? 'won' : 'no_luck',
        coupon_code: wonReward ? `${wheel.id.slice(0, 8).toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}` : null
      };
      
      const { data: spinRecord, error } = await supabase
        .from('spins')
        .insert(spinData)
        .select()
        .single();
        
      if (error) throw error;
      
      // Create coupon if reward was won
      if (wonReward && spinRecord.coupon_code) {
        await supabase
          .from('coupons')
          .insert({
            wheel_id: wheel.id,
            spin_id: spinRecord.id,
            code: spinRecord.coupon_code,
            reward_title: wonReward.title,
            reward_description: wonReward.description,
            expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
          });
      }
      
      // Set result
      setSpinResult({
        coupon_code: spinRecord.coupon_code,
        reward_title: wonReward?.title,
        reward_description: wonReward?.description,
        result_type: wonReward ? 'won' : 'no_luck'
      });
      
      setHasSpun(true);
      
      // Track analytics
      await supabase
        .from('analytics_events')
        .insert({
          wheel_id: wheel.id,
          event_type: 'spin',
          user_email: userInfo.email || null,
          metadata: { 
            reward_id: wonReward?.id,
            result_type: wonReward ? 'won' : 'no_luck'
          }
        });
        
      if (userInfo.email) {
        await supabase
          .from('analytics_events')
          .insert({
            wheel_id: wheel.id,
            event_type: 'email_collected',
            user_email: userInfo.email,
            metadata: { source: 'wheel_spin' }
          });
      }
      
    } catch (error) {
      console.error('Error spinning wheel:', error);
      toast({
        title: "Spin Failed",
        description: "There was an error processing your spin. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSpinning(false);
    }
  };

  const handleReviewClick = async () => {
    if (!wheel?.google_review_url) return;
    
    // Track review click
    await supabase
      .from('analytics_events')
      .insert({
        wheel_id: wheel.id,
        event_type: 'review_clicked',
        user_email: userInfo.email || null,
        metadata: { platform: 'google' }
      });
      
    window.open(wheel.google_review_url, '_blank');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (wheel?.require_email && !userInfo.email) {
      toast({
        title: "Email Required",
        description: "Please provide your email address to continue.",
        variant: "destructive"
      });
      return;
    }
    setFormSubmitted(true);
    setShowForm(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading wheel...</div>
      </div>
    );
  }

  if (!wheel) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <CardTitle>Wheel Not Found</CardTitle>
            <CardDescription>
              The wheel you're looking for doesn't exist or is no longer active.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen p-4"
      style={{ 
        backgroundColor: wheel.background_color || '#ffffff',
        color: wheel.text_color || '#000000'
      }}
    >
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          {wheel.logo_url && (
            <img 
              src={wheel.logo_url} 
              alt="Logo" 
              className="w-16 h-16 mx-auto mb-4 rounded-lg object-cover"
            />
          )}
          <h1 className="text-3xl font-bold mb-2">{wheel.name}</h1>
          {wheel.description && (
            <p className="text-lg opacity-80 mb-4">{wheel.description}</p>
          )}
        </div>

        <div className="grid gap-8 md:grid-cols-2 items-start">
          {/* Wheel Section */}
          <div className="space-y-6">
            <Card>
              <CardContent className="p-6">
                {!hasSpun ? (
                  <div className="space-y-6">
                    <div className="text-center">
                      <WheelOfFortune 
                        rewards={rewards}
                        onSpin={async (email) => {
                          // This will be handled by the handleSpin function instead
                          return {
                            reward: rewards[0] || { id: '1', title: 'Prize', color: '#8b5cf6', probability: 100 },
                            couponCode: 'DEMO123'
                          };
                        }}
                      />
                    </div>
                    
                    {!formSubmitted && (wheel.require_email || wheel.require_phone) ? (
                      <div className="space-y-4">
                        <h3 className="font-semibold text-center">
                          Spin to Win Amazing Prizes!
                        </h3>
                        <p className="text-sm text-center opacity-80">
                          Please provide your information to spin the wheel
                        </p>
                        
                        <form onSubmit={handleFormSubmit} className="space-y-4">
                          <div>
                            <Label htmlFor="name">Name (Optional)</Label>
                            <Input
                              id="name"
                              value={userInfo.name}
                              onChange={(e) => setUserInfo(prev => ({ ...prev, name: e.target.value }))}
                              placeholder="Your name"
                            />
                          </div>
                          
                          {wheel.require_email && (
                            <div>
                              <Label htmlFor="email">Email Address *</Label>
                              <Input
                                id="email"
                                type="email"
                                required
                                value={userInfo.email}
                                onChange={(e) => setUserInfo(prev => ({ ...prev, email: e.target.value }))}
                                placeholder="your@email.com"
                              />
                            </div>
                          )}
                          
                          {wheel.require_phone && (
                            <div>
                              <Label htmlFor="phone">Phone Number</Label>
                              <Input
                                id="phone"
                                type="tel"
                                value={userInfo.phone}
                                onChange={(e) => setUserInfo(prev => ({ ...prev, phone: e.target.value }))}
                                placeholder="+1234567890"
                              />
                            </div>
                          )}
                          
                          <Button type="submit" className="w-full">
                            Continue to Spin
                          </Button>
                        </form>
                      </div>
                    ) : (
                      <div className="text-center">
                        <Button 
                          onClick={handleSpin}
                          disabled={spinning || hasSpun}
                          size="lg"
                          className="w-full"
                        >
                          {spinning ? (
                            <>
                              <Zap className="mr-2 h-5 w-5 animate-spin" />
                              Spinning...
                            </>
                          ) : (
                            <>
                              <Zap className="mr-2 h-5 w-5" />
                              Spin the Wheel!
                            </>
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center space-y-6">
                    {spinResult?.result_type === 'won' ? (
                      <div className="space-y-4">
                        <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
                        <h2 className="text-2xl font-bold text-green-600">
                          Congratulations!
                        </h2>
                        <div className="space-y-2">
                          <h3 className="text-xl font-semibold">
                            {spinResult.reward_title}
                          </h3>
                          {spinResult.reward_description && (
                            <p className="text-muted-foreground">
                              {spinResult.reward_description}
                            </p>
                          )}
                        </div>
                        
                        {spinResult.coupon_code && (
                          <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                            <Label className="text-sm font-medium">Your Coupon Code:</Label>
                            <div className="text-2xl font-mono font-bold text-green-700 mt-1">
                              {spinResult.coupon_code}
                            </div>
                            <p className="text-xs text-green-600 mt-2">
                              Save this code - it expires in 30 days
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <Gift className="w-16 h-16 text-muted-foreground mx-auto" />
                        <h2 className="text-xl font-semibold">
                          Better luck next time!
                        </h2>
                        <p className="text-muted-foreground">
                          Thanks for spinning! Keep an eye out for more opportunities.
                        </p>
                      </div>
                    )}
                    
                    <div className="text-center">
                      <p className="mb-4 font-medium">
                        {wheel.thank_you_message}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Prizes & Actions */}
          <div className="space-y-6">
            {/* Available Prizes */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gift className="h-5 w-5" />
                  Possible Prizes
                </CardTitle>
                <CardDescription>
                  Spin the wheel to win one of these amazing rewards!
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {rewards.map((reward) => (
                    <div 
                      key={reward.id}
                      className="flex items-center gap-3 p-3 border rounded-lg"
                    >
                      <div 
                        className="w-4 h-4 rounded-full flex-shrink-0"
                        style={{ backgroundColor: reward.color }}
                      />
                      <div className="flex-1">
                        <div className="font-medium">{reward.title}</div>
                        {reward.value && (
                          <div className="text-sm font-semibold text-primary">
                            {reward.value}
                          </div>
                        )}
                        {reward.description && (
                          <div className="text-sm text-muted-foreground">
                            {reward.description}
                          </div>
                        )}
                      </div>
                      <Badge variant="outline">
                        {reward.probability}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Call-to-Actions */}
            {hasSpun && (
              <Card>
                <CardHeader>
                  <CardTitle>Help Us Grow!</CardTitle>
                  <CardDescription>
                    Share your experience and help others discover us
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {wheel.google_review_url && (
                    <Button 
                      onClick={handleReviewClick}
                      variant="outline" 
                      className="w-full justify-between"
                    >
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4" />
                        Leave a Google Review
                      </div>
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  )}
                  
                  {wheel.facebook_page_url && (
                    <Button 
                      variant="outline" 
                      className="w-full justify-between"
                      onClick={() => window.open(wheel.facebook_page_url, '_blank')}
                    >
                      <div className="flex items-center gap-2">
                        <span>Follow on Facebook</span>
                      </div>
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  )}
                  
                  {wheel.website_url && (
                    <Button 
                      variant="outline" 
                      className="w-full justify-between"
                      onClick={() => window.open(wheel.website_url, '_blank')}
                    >
                      <div className="flex items-center gap-2">
                        <span>Visit Our Website</span>
                      </div>
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlayWheel;