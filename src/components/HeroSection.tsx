import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Sparkles, Target, TrendingUp } from 'lucide-react';

export const HeroSection = () => {
  return (
    <section className="relative overflow-hidden py-20 md:py-32">
      <div className="absolute inset-0 hero-gradient opacity-5"></div>
      
      <div className="container relative">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-8 flex justify-center">
            <div className="flex items-center space-x-2 rounded-full border bg-muted px-4 py-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Spin. Win. Review. Grow.</span>
            </div>
          </div>
          
          <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            Turn Customers Into{' '}
            <span className="gradient-text">Reviewers</span>{' '}
            With Interactive Wheels
          </h1>
          
          <p className="mb-8 text-xl text-muted-foreground sm:text-2xl">
            Create engaging Wheel of Fortune campaigns that collect emails, 
            reward customers, and drive authentic Google Reviews for your business.
          </p>
          
          <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Button asChild size="lg" className="gradient-bg text-lg px-8 py-6 animate-pulse-glow">
              <Link to="/register">Start Free Trial</Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="text-lg px-8 py-6">
              <Link to="/demo">View Demo</Link>
            </Button>
          </div>
          
          <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
            <div className="flex flex-col items-center space-y-3">
              <div className="rounded-full bg-primary/10 p-3">
                <Target className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Collect Emails</h3>
              <p className="text-center text-sm text-muted-foreground">
                Capture customer emails with fun, interactive wheels
              </p>
            </div>
            <div className="flex flex-col items-center space-y-3">
              <div className="rounded-full bg-primary/10 p-3">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Reward Winners</h3>
              <p className="text-center text-sm text-muted-foreground">
                Automatically generate and send digital coupons
              </p>
            </div>
            <div className="flex flex-col items-center space-y-3">
              <div className="rounded-full bg-primary/10 p-3">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Boost Reviews</h3>
              <p className="text-center text-sm text-muted-foreground">
                Drive authentic Google Reviews and grow your reputation
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};