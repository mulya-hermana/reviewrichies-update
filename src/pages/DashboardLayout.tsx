import { Outlet } from 'react-router-dom';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import ProtectedRoute from '@/components/ProtectedRoute';
import OnboardingModal from '@/components/OnboardingModal';
import { useAuth } from '@/hooks/useAuth';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const DashboardLayout = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Check if user has completed onboarding
  useEffect(() => {
    const checkOnboarding = async () => {
      if (!user) return;
      
      try {
        const { data, error } = await supabase
          .from('onboarding_responses')
          .select('*')
          .eq('user_id', user.id)
          .single();
          
        if (error && error.code === 'PGRST116') {
          // No onboarding record found, show modal
          setShowOnboarding(true);
        }
      } catch (error) {
        console.error('Error checking onboarding:', error);
      }
    };
    
    checkOnboarding();
  }, [user]);

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
    toast({
      title: "Welcome aboard!",
      description: "You can now access all dashboard features.",
    });
  };

  return (
    <ProtectedRoute>
      <SidebarProvider>
        <OnboardingModal 
          isOpen={showOnboarding} 
          onComplete={handleOnboardingComplete} 
        />
        
        <div className="min-h-screen flex w-full">
          <AppSidebar />
          
          <div className="flex-1 flex flex-col">
            {/* Mobile Header */}
            <header className="lg:hidden border-b border-border bg-background p-4">
              <SidebarTrigger />
            </header>
            
            {/* Main Content */}
            <main className="flex-1 p-6 lg:p-8">
              <Outlet />
            </main>
          </div>
        </div>
      </SidebarProvider>
    </ProtectedRoute>
  );
};

export default DashboardLayout;