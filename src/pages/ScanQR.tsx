import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Gift, Star, ArrowRight } from 'lucide-react';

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

const ScanQR = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [wheel, setWheel] = useState<Wheel | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [spinning, setSpinning] = useState(false);
  const [showForm, setShowForm] = useState(true);
  const [result, setResult] = useState<Reward | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: ''
  });

  useEffect(() => {
    if (slug) {
      fetchWheelData();
    }
  }, [slug]);

  const fetchWheelData = async () => {
    try {
      // Fetch wheel data
      const { data: wheelData, error: wheelError } = await supabase
        .from('wheels')
        .select('*')
        .eq('slug', slug)
        .eq('is_active', true)
        .maybeSingle();

      if (wheelError || !wheelData) {
        toast({
          title: "Wheel Not Found",
          description: "The requested wheel could not be found or is not active.",
          variant: "destructive",
        });
        navigate('/');
        return;
      }

      setWheel(wheelData);

      // Fetch rewards
      const { data: rewardsData, error: rewardsError } = await supabase
        .from('rewards')
        .select('*')
        .eq('wheel_id', wheelData.id)
        .eq('is_active', true);

      if (rewardsError) {
        console.error('Error fetching rewards:', rewardsError);
        toast({
          title: "Error",
          description: "Failed to load wheel rewards.",
          variant: "destructive",
        });
        return;
      }

      setRewards(rewardsData || []);
    } catch (error) {
      console.error('Error fetching wheel data:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSpin = async () => {
    if (!wheel || !rewards.length) return;

    // Validate required fields
    if (wheel.require_email && !formData.email) {
      toast({
        title: "Email Required",
        description: "Please enter your email address to continue.",
        variant: "destructive",
      });
      return;
    }

    if (wheel.require_phone && !formData.phone) {
      toast({
        title: "Phone Required",
        description: "Please enter your phone number to continue.",
        variant: "destructive",
      });
      return;
    }

    setSpinning(true);

    try {
      // Calculate weighted random selection
      const totalProbability = rewards.reduce((sum, reward) => sum + reward.probability, 0);
      const random = Math.random() * totalProbability;
      let currentSum = 0;
      let selectedReward = rewards[0];

      for (const reward of rewards) {
        currentSum += reward.probability;
        if (random <= currentSum) {
          selectedReward = reward;
          break;
        }
      }

      // Generate unique coupon code
      const couponCode = `${selectedReward.type.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;

      // Record the spin
      const { error: spinError } = await supabase
        .from('spins')
        .insert({
          wheel_id: wheel.id,
          reward_id: selectedReward.id,
          user_name: formData.name || null,
          user_email: formData.email || null,
          user_phone: formData.phone || null,
          coupon_code: couponCode,
          result_type: selectedReward.type,
          user_ip_address: null, // Could be added via edge function
          user_agent: navigator.userAgent
        });

      if (spinError) {
        console.error('Error recording spin:', spinError);
        toast({
          title: "Error",
          description: "Failed to record spin. Please try again.",
          variant: "destructive",
        });
        setSpinning(false);
        return;
      }

      // Create coupon if it's a reward (not just points or no-prize)
      if (selectedReward.type !== 'no_prize') {
        const { error: couponError } = await supabase
          .from('coupons')
          .insert({
            wheel_id: wheel.id,
            code: couponCode,
            reward_title: selectedReward.title,
            reward_description: selectedReward.description || selectedReward.value,
            expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
            is_used: false
          });

        if (couponError) {
          console.error('Error creating coupon:', couponError);
        }
      }

      // Record analytics event
      await supabase
        .from('analytics_events')
        .insert({
          wheel_id: wheel.id,
          event_type: 'spin',
          user_email: formData.email || null,
          metadata: {
            reward_type: selectedReward.type,
            reward_title: selectedReward.title,
            coupon_code: couponCode
          }
        });

      setTimeout(() => {
        setResult(selectedReward);
        setSpinning(false);
        setShowForm(false);
      }, 3000);

    } catch (error) {
      console.error('Error during spin:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred during the spin.",
        variant: "destructive",
      });
      setSpinning(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!wheel) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-96">
          <CardContent className="pt-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Wheel Not Found</h2>
            <p className="text-muted-foreground">The requested wheel could not be found.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen py-8 px-4"
      style={{ backgroundColor: wheel.background_color, color: wheel.text_color }}
    >
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          {wheel.logo_url && (
            <img 
              src={wheel.logo_url} 
              alt={wheel.name} 
              className="h-16 mx-auto mb-4 object-contain"
            />
          )}
          <h1 className="text-3xl font-bold mb-2">{wheel.name}</h1>
          {wheel.description && (
            <p className="text-lg opacity-90">{wheel.description}</p>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-8 items-start">
          {/* Wheel */}
          <div className="order-2 md:order-1">
            <div className="flex justify-center">
              <div className="relative">
                <div 
                  className="w-64 h-64 rounded-full border-4 border-primary transition-transform duration-[3000ms] ease-out"
                  style={{ 
                    background: `conic-gradient(${rewards.map((reward, index) => 
                      `${reward.color} ${(rewards.slice(0, index).reduce((acc, r) => acc + r.probability, 0) * 3.6)}deg ${((rewards.slice(0, index + 1).reduce((acc, r) => acc + r.probability, 0)) * 3.6)}deg`
                    ).join(', ')})`,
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
          </div>

          {/* Form or Result */}
          <div className="order-1 md:order-2">
            {showForm && !result ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Gift className="h-5 w-5" />
                    Spin to Win!
                  </CardTitle>
                  <CardDescription>
                    Fill in your details below to spin the wheel and win amazing prizes!
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="name">Name (Optional)</Label>
                    <Input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Your name"
                    />
                  </div>

                  {wheel.require_email && (
                    <div>
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        placeholder="your@email.com"
                        required
                      />
                    </div>
                  )}

                  {wheel.require_phone && (
                    <div>
                      <Label htmlFor="phone">Phone Number *</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        placeholder="Your phone number"
                        required
                      />
                    </div>
                  )}

                  <Button 
                    onClick={handleSpin} 
                    disabled={spinning || !rewards.length}
                    className="w-full"
                    size="lg"
                  >
                    {spinning ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Spinning...
                      </>
                    ) : (
                      <>
                        Spin the Wheel
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            ) : result ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-center">
                    <Star className="h-5 w-5 text-yellow-500" />
                    Congratulations!
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-center space-y-4">
                  <div className="p-6 rounded-lg bg-primary/10 border border-primary/20">
                    <h3 className="text-xl font-bold mb-2">{result.title}</h3>
                    {result.description && (
                      <p className="text-muted-foreground">{result.description}</p>
                    )}
                    {result.value && (
                      <p className="text-lg font-semibold mt-2">{result.value}</p>
                    )}
                  </div>

                  <p className="text-muted-foreground">
                    {wheel.thank_you_message}
                  </p>

                  {/* Social Links */}
                  <div className="flex gap-2 justify-center">
                    {wheel.google_review_url && (
                      <Button asChild variant="outline" size="sm">
                        <a href={wheel.google_review_url} target="_blank" rel="noopener noreferrer">
                          Leave a Review
                        </a>
                      </Button>
                    )}
                    {wheel.facebook_page_url && (
                      <Button asChild variant="outline" size="sm">
                        <a href={wheel.facebook_page_url} target="_blank" rel="noopener noreferrer">
                          Follow Us
                        </a>
                      </Button>
                    )}
                    {wheel.website_url && (
                      <Button asChild variant="outline" size="sm">
                        <a href={wheel.website_url} target="_blank" rel="noopener noreferrer">
                          Visit Website
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScanQR;