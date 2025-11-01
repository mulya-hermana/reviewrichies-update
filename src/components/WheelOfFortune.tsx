import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Sparkles, Trophy } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface Reward {
  id: string;
  title: string;
  color: string;
  probability: number;
}

interface WheelOfFortuneProps {
  businessName?: string;
  rewards?: Reward[];
  wheelId?: string;
  onSpin?: (email: string) => Promise<{ reward: Reward; couponCode: string; qrCodeUrl?: string }>;
}

export const WheelOfFortune: React.FC<WheelOfFortuneProps> = ({
  businessName = "Demo Business", 
  rewards: propRewards,
  wheelId,
  onSpin
}) => {
  const [rewards, setRewards] = useState<Reward[]>(propRewards || [
    { id: '1', title: '10% Off', color: '#8b5cf6', probability: 30 },
    { id: '2', title: 'Free Coffee', color: '#06b6d4', probability: 25 },
    { id: '3', title: '20% Off', color: '#10b981', probability: 20 },
    { id: '4', title: 'Free Dessert', color: '#f59e0b', probability: 15 },
    { id: '5', title: 'Buy 1 Get 1', color: '#ef4444', probability: 10 }
  ]);

  // Fetch rewards from database if wheelId is provided and no rewards prop passed
  useEffect(() => {
    const fetchRewards = async () => {
      if (wheelId && (!propRewards || propRewards.length === 0)) {
        try {
          const { data: rewardsData, error } = await supabase
            .from('rewards')
            .select('*')
            .eq('wheel_id', wheelId)
            .eq('is_active', true)
            .order('probability', { ascending: false });

          if (error) {
            console.error('Error fetching rewards:', error);
            return;
          }

          if (rewardsData && rewardsData.length > 0) {
            const formattedRewards = rewardsData.map(reward => ({
              id: reward.id,
              title: reward.title,
              color: reward.color,
              probability: reward.probability
            }));
            setRewards(formattedRewards);
          }
        } catch (error) {
          console.error('Error fetching rewards:', error);
        }
      }
    };

    fetchRewards();
  }, [wheelId, propRewards]);

  // Update rewards when prop changes
  useEffect(() => {
    if (propRewards && propRewards.length > 0) {
      setRewards(propRewards);
    }
  }, [propRewards]);
  const [email, setEmail] = useState('');
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<{ reward: Reward; couponCode: string; qrCodeUrl?: string } | null>(null);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null);
  const wheelRef = useRef<HTMLDivElement>(null);

  const handleSpin = async () => {
    if (isSpinning) return;

    setIsSpinning(true);
    
    try {
      // Get user IP address
      const ipResponse = await fetch('https://api.ipify.org?format=json');
      const { ip } = await ipResponse.json();
      
      // Check if this IP has already spun today for any wheel
      const today = new Date().toISOString().split('T')[0];
      const { data: existingSpin } = await supabase
        .from('user_spins')
        .select('*')
        .eq('ip_address', ip)
        .eq('spin_date', today)
        .single();

      if (existingSpin) {
        throw new Error('You have already spun today. Come back tomorrow!');
      }

      // Simulate wheel spinning animation
      if (wheelRef.current) {
        const randomRotation = Math.floor(Math.random() * 360) + 1440; // At least 4 full rotations
        wheelRef.current.style.transform = `rotate(${randomRotation}deg)`;
      }

      // Wait for spinning animation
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

      // Record the spin
      await supabase
        .from('user_spins')
        .insert({
          ip_address: ip,
          spin_date: today
        });

      setSelectedReward(selectedReward);
      setShowEmailForm(true);
    } catch (error: any) {
      console.error('Spin error:', error);
      alert(error.message || 'Failed to process spin. Please try again.');
    } finally {
      setIsSpinning(false);
    }
  };

  const handleClaimPrize = async () => {
    if (!email || !selectedReward) return;

    try {
      // Generate unique coupon code
      const couponCode = 'WIN' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 4).toUpperCase();
      
      // Generate QR code
      const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(couponCode)}`;

      // Create voucher
      await supabase
        .from('vouchers')
        .insert({
          code: couponCode,
          reward_title: selectedReward.title,
          reward_description: `You won ${selectedReward.title}! Show this code to redeem your prize.`,
          qr_code_url: qrCodeUrl,
          email: email,
          expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
        });

      // Send email notification (using edge function)
      try {
        await supabase.functions.invoke('send-voucher-email', {
          body: {
            email: email,
            businessName: businessName,
            rewardTitle: selectedReward.title,
            rewardDescription: `You won ${selectedReward.title}! Show this code to redeem your prize.`,
            couponCode: couponCode,
            qrCodeUrl: qrCodeUrl
          }
        });
      } catch (emailError) {
        console.error('Failed to send email:', emailError);
        // Don't fail the entire process if email fails
      }

      setResult({
        reward: selectedReward,
        couponCode,
        qrCodeUrl
      });
      setShowEmailForm(false);
    } catch (error: any) {
      console.error('Claim error:', error);
      alert(error.message || 'Failed to process claim. Please try again.');
    }
  };

  const resetWheel = () => {
    setResult(null);
    setEmail('');
    setShowEmailForm(false);
    setSelectedReward(null);
    if (wheelRef.current) {
      wheelRef.current.style.transform = 'rotate(0deg)';
    }
  };

  // Show email form after spinning
  if (showEmailForm && selectedReward) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center pb-4">
          <div className="flex justify-center mb-4">
            <div className="p-4 rounded-full bg-success/20">
              <Sparkles className="h-8 w-8 text-success" />
            </div>
          </div>
          <CardTitle className="text-2xl gradient-text">You Won!</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <h3 className="text-xl font-semibold mb-2">Your prize:</h3>
            <div className="p-4 rounded-lg bg-primary/10 border-2 border-primary/20">
              <p className="text-2xl font-bold text-primary">{selectedReward.title}</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="email">Enter your email to claim your prize</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            
            <Button 
              onClick={handleClaimPrize}
              disabled={!email}
              className="w-full gradient-bg"
              size="lg"
            >
              Claim My Prize!
            </Button>
          </div>
          
          <p className="text-xs text-center text-muted-foreground">
            By claiming, you agree to receive promotional emails from {businessName}.
          </p>
        </CardContent>
      </Card>
    );
  }

  // Show final result with coupon
  if (result) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center pb-4">
          <div className="flex justify-center mb-4">
            <div className="p-4 rounded-full bg-success/20">
              <Sparkles className="h-8 w-8 text-success" />
            </div>
          </div>
          <CardTitle className="text-2xl gradient-text">Congratulations!</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-6">
          <div>
            <h3 className="text-xl font-semibold mb-2">You won:</h3>
            <div className="p-4 rounded-lg bg-primary/10 border-2 border-primary/20">
              <p className="text-2xl font-bold text-primary">{result.reward.title}</p>
            </div>
          </div>
          
          <div>
            <p className="text-sm text-muted-foreground mb-2">Your coupon code:</p>
            <div className="p-3 rounded-lg bg-muted border-2 border-dashed">
              <code className="text-lg font-mono font-bold">{result.couponCode}</code>
            </div>
          </div>
          
          <div className="space-y-3">
            <Button className="w-full gradient-bg" size="lg">
              Write a Google Review
            </Button>
            <Button variant="outline" className="w-full" onClick={resetWheel}>
              Spin Again Tomorrow
            </Button>
          </div>
          
          <p className="text-xs text-muted-foreground">
            Check your email for coupon details and instructions.
          </p>
        </CardContent>
      </Card>
    );
  }

  // Find the reward with the highest probability
  const largestReward = rewards.length > 0 
    ? rewards.reduce((max, reward) => reward.probability > max.probability ? reward : max, rewards[0])
    : null;

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl mb-2">
          Spin to Win at <span className="gradient-text">{businessName}</span>
        </CardTitle>
        <p className="text-muted-foreground">Enter your email and spin for a chance to win amazing prizes!</p>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Largest Reward Display */}
        {largestReward && (
          <div className="bg-primary/10 rounded-lg p-4 border border-primary/20">
            <div className="flex items-center gap-2 mb-2">
              <Trophy className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-primary">Biggest Prize</h3>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium">{largestReward.title}</span>
              <span className="text-sm text-muted-foreground">{largestReward.probability}% chance</span>
            </div>
          </div>
        )}
        
        {/* Wheel */}
        <div className="flex justify-center">
          <div className="relative">
            <div 
              ref={wheelRef}
              className="w-64 h-64 rounded-full wheel-gradient border-4 border-wheel-border transition-transform duration-[3000ms] ease-out"
              style={{ 
                background: `conic-gradient(${rewards.map((reward, index) => 
                  `${reward.color} ${(rewards.slice(0, index).reduce((acc, r) => acc + r.probability, 0) * 3.6)}deg ${((rewards.slice(0, index + 1).reduce((acc, r) => acc + r.probability, 0)) * 3.6)}deg`
                ).join(', ')})`,
              }}
            >
              {/* Wheel sections with text */}
              {rewards.map((reward, index) => {
                const startAngle = rewards.slice(0, index).reduce((acc, r) => acc + r.probability, 0) * 3.6;
                const angle = reward.probability * 3.6;
                const midAngle = startAngle + angle / 2;
                
                return (
                  <div
                    key={reward.id}
                    className="absolute inset-0 flex items-center justify-center text-white font-semibold text-sm"
                    style={{
                      transform: `rotate(${midAngle}deg)`,
                      transformOrigin: 'center',
                    }}
                  >
                    <span style={{ transform: 'translateY(-60px) rotate(-90deg)' }}>
                      {reward.title}
                    </span>
                  </div>
                );
              })}
            </div>
            
            {/* Pointer */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2">
              <div className="w-0 h-0 border-l-4 border-r-4 border-b-8 border-l-transparent border-r-transparent border-b-primary"></div>
            </div>
          </div>
        </div>
        
        {/* Spin Button */}
        <div className="space-y-4">
          <Button 
            onClick={handleSpin}
            disabled={isSpinning}
            className="w-full gradient-bg text-lg py-6"
            size="lg"
          >
            {isSpinning ? 'Spinning...' : 'Spin the Wheel!'}
          </Button>
        </div>
        
        <p className="text-xs text-center text-muted-foreground">
          Spin to see what you've won! You'll enter your email after spinning.
        </p>
      </CardContent>
    </Card>
  );
};