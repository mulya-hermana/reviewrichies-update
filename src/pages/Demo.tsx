import { Header } from '@/components/Header';
import { WheelOfFortune } from '@/components/WheelOfFortune';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const Demo = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container py-8">
        <div className="mb-6">
          <Button asChild variant="ghost" className="mb-4">
            <Link to="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Link>
          </Button>
          
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Try Our Demo Wheel</h1>
            <p className="text-xl text-muted-foreground">
              Experience how ReviewRiches engages customers and drives reviews
            </p>
          </div>
        </div>
        
        <div className="grid gap-8 lg:grid-cols-2 items-start">
          {/* Demo Wheel */}
          <div className="flex justify-center">
            <WheelOfFortune 
              businessName="Demo Coffee Shop"
              onSpin={async (email) => {
                // Mock API response
                console.log('Demo spin for:', email);
                
                const rewards = [
                  { id: '1', title: '10% Off Coffee', color: '#8b5cf6', probability: 30 },
                  { id: '2', title: 'Free Pastry', color: '#06b6d4', probability: 25 },
                  { id: '3', title: '20% Off Order', color: '#10b981', probability: 20 },
                  { id: '4', title: 'Free Latte', color: '#f59e0b', probability: 15 },
                  { id: '5', title: 'Buy 1 Get 1', color: '#ef4444', probability: 10 }
                ];
                
                const random = Math.random() * 100;
                let cumulative = 0;
                let selectedReward = rewards[0];
                
                for (const reward of rewards) {
                  cumulative += reward.probability;
                  if (random <= cumulative) {
                    selectedReward = reward;
                    break;
                  }
                }
                
                return {
                  reward: selectedReward,
                  couponCode: 'DEMO' + Math.random().toString(36).substr(2, 6).toUpperCase()
                };
              }}
            />
          </div>
          
          {/* Demo Info */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>What Happens When You Spin?</CardTitle>
                <CardDescription>
                  This is a live demo of the customer experience
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <h4 className="font-semibold">1. Email Collection</h4>
                  <p className="text-sm text-muted-foreground">
                    Customer enters their email address to participate
                  </p>
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-semibold">2. Exciting Wheel Spin</h4>
                  <p className="text-sm text-muted-foreground">
                    Animated wheel creates anticipation and engagement
                  </p>
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-semibold">3. Instant Reward</h4>
                  <p className="text-sm text-muted-foreground">
                    Winner receives a unique coupon code immediately
                  </p>
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-semibold">4. Email & Review CTA</h4>
                  <p className="text-sm text-muted-foreground">
                    Coupon sent via email with Google Review request
                  </p>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Demo Features</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Weighted probability system (10%-30% per reward)</li>
                  <li>• Mobile-optimized wheel interface</li>
                  <li>• Unique coupon code generation</li>
                  <li>• Automatic email collection</li>
                  <li>• Direct Google Review integration</li>
                  <li>• Responsive design for all devices</li>
                </ul>
              </CardContent>
            </Card>
            
            <div className="text-center">
              <Button asChild size="lg" className="gradient-bg">
                <Link to="/register">Start Building Your Own Wheel</Link>
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Demo;