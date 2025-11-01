import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { ChevronRight, ChevronLeft } from 'lucide-react';

interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: () => void;
}

const OnboardingModal = ({ isOpen, onComplete }: OnboardingModalProps) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    step1_goal: '',
    step2_source: '',
    step3_youtube_tutorial: '',
    step4_app_knowledge: ''
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');

      const { error } = await supabase
        .from('onboarding_responses')
        .insert({
          user_id: user.id,
          ...formData
        });

      if (error) throw error;

      toast({
        title: "Onboarding Completed!",
        description: "Thank you for sharing your information with us.",
      });
      
      onComplete();
    } catch (error) {
      console.error('Error saving onboarding data:', error);
      toast({
        title: "Error",
        description: "Failed to save your responses. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="goal" className="text-base font-medium text-foreground">
                What goal do you want to achieve with ReviewRiches?
              </Label>
              <Textarea
                id="goal"
                value={formData.step1_goal}
                onChange={(e) => handleInputChange('step1_goal', e.target.value)}
                placeholder="Tell us about your main objective..."
                className="mt-2"
                rows={4}
              />
            </div>
          </div>
        );
      
      case 2:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="source" className="text-base font-medium text-foreground">
                How did you hear about ReviewRiches?
              </Label>
              <Input
                id="source"
                value={formData.step2_source}
                onChange={(e) => handleInputChange('step2_source', e.target.value)}
                placeholder="Search engine, social media, referral, etc."
                className="mt-2"
              />
            </div>
          </div>
        );
      
      case 3:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="tutorial" className="text-base font-medium text-foreground">
                Have you watched any YouTube tutorials about us?
              </Label>
              <Input
                id="tutorial"
                value={formData.step3_youtube_tutorial}
                onChange={(e) => handleInputChange('step3_youtube_tutorial', e.target.value)}
                placeholder="Tutorial name or link (if any)"
                className="mt-2"
              />
            </div>
          </div>
        );
      
      case 4:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="app-knowledge" className="text-base font-medium text-foreground">
                Where did you first learn about apps like ReviewRiches?
              </Label>
              <Textarea
                id="app-knowledge"
                value={formData.step4_app_knowledge}
                onChange={(e) => handleInputChange('step4_app_knowledge', e.target.value)}
                placeholder="Website, blog, video, friend recommendation, etc."
                className="mt-2"
                rows={3}
              />
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="gradient-text text-xl">
            Welcome to ReviewRiches! 🎉
          </DialogTitle>
          <p className="text-muted-foreground text-sm">
            Step {currentStep} of 4 - Help us understand your needs better
          </p>
        </DialogHeader>
        
        <div className="py-4">
          {renderStep()}
        </div>
        
        <div className="flex justify-between items-center pt-4 border-t border-border">
          <Button
            variant="outline"
            onClick={handlePrev}
            disabled={currentStep === 1}
            className="flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>
          
          <div className="flex gap-1">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`w-2 h-2 rounded-full transition-colors ${
                  step === currentStep
                    ? 'bg-primary'
                    : step < currentStep
                    ? 'bg-primary/60'
                    : 'bg-muted'
                }`}
              />
            ))}
          </div>
          
          {currentStep < 4 ? (
            <Button onClick={handleNext} className="flex items-center gap-2">
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={loading} className="flex items-center gap-2">
              {loading ? 'Saving...' : 'Complete'}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OnboardingModal;