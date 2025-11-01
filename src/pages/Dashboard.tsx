import { useAuth } from '@/hooks/useAuth';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { 
  Zap, 
  User, 
  Ticket, 
  BarChart3, 
  Gift, 
  TrendingUp,
  Users,
  Calendar,
  Crown
} from 'lucide-react';

const Dashboard = () => {
  const { user, userRole } = useAuth();
  const navigate = useNavigate();
  const [onboardingData, setOnboardingData] = useState<any[]>([]);
  const [userStats, setUserStats] = useState({
    total_spins: 0,
    total_emails_collected: 0,
    total_coupons_issued: 0,
    total_review_clicks: 0,
    total_wheels_created: 0
  });
  const [loading, setLoading] = useState(true);

  // Fetch user data
  useEffect(() => {
    const fetchUserData = async () => {
      if (!user) return;
      
      try {
        // Fetch user statistics
        const { data: statsData, error: statsError } = await supabase
          .from('user_statistics')
          .select('*')
          .eq('user_id', user.id)
          .single();

        if (statsError && statsError.code !== 'PGRST116') {
          console.error('Error fetching user stats:', statsError);
        } else if (statsData) {
          setUserStats(statsData);
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [user]);

  // Fetch onboarding data for admin
  useEffect(() => {
    const fetchOnboardingData = async () => {
      if (userRole !== 'admin') return;
      
      try {
        const { data, error } = await supabase
          .from('onboarding_responses')
          .select(`
            *,
            profiles!user_id (display_name, business_name)
          `)
          .order('created_at', { ascending: false });
          
        if (error) throw error;
        setOnboardingData(data || []);
      } catch (error) {
        console.error('Error fetching onboarding data:', error);
      }
    };
    
    if (userRole === 'admin') {
      fetchOnboardingData();
    }
  }, [userRole]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold gradient-text">Dashboard Overview</h1>
        <p className="text-muted-foreground mt-1 flex items-center gap-2">
          Welcome back, {user?.user_metadata?.full_name || user?.email}!
          {userRole && (
            <Badge variant="secondary" className="capitalize">
              {userRole.replace('_', ' ')}
            </Badge>
          )}
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spins</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? "..." : userStats.total_spins.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Total wheel spins</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Emails Collected</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? "..." : userStats.total_emails_collected.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Total lead emails</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Coupons Issued</CardTitle>
            <Ticket className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? "..." : userStats.total_coupons_issued.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Total coupons generated</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Review Clicks</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? "..." : userStats.total_review_clicks.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Total review page visits</p>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Get started with common tasks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button 
              className="w-full justify-start" 
              variant="outline"
              onClick={() => navigate('/dashboard/rewards')}
            >
              <Gift className="mr-2 h-4 w-4" />
              Manage Rewards
            </Button>
            <Button 
              className="w-full justify-start" 
              variant="outline"
              onClick={() => navigate('/dashboard/wheel')}
            >
              <Zap className="mr-2 h-4 w-4" />
              Generate QR Code
            </Button>
            <Button 
              className="w-full justify-start" 
              variant="outline"
              onClick={() => navigate('/dashboard/analytics')}
            >
              <BarChart3 className="mr-2 h-4 w-4" />
              View Analytics
            </Button>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest events in your account</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <div className="font-medium">New user spun the wheel</div>
                  <div className="text-muted-foreground">2 minutes ago</div>
                </div>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <Ticket className="h-4 w-4 text-muted-foreground" />
                <div>
                  <div className="font-medium">Coupon claimed</div>
                  <div className="text-muted-foreground">15 minutes ago</div>
                </div>
              </div>
              <div className="flex items-center space-x-3 text-sm">
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                <div>
                  <div className="font-medium">Review submitted</div>
                  <div className="text-muted-foreground">1 hour ago</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Admin Panel - Only show for admin role */}
        {userRole === 'admin' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Crown className="h-4 w-4" />
                Admin Panel
              </CardTitle>
              <CardDescription>User onboarding responses</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-sm text-muted-foreground">
                  Total Responses: {onboardingData.length}
                </div>
                {onboardingData.slice(0, 3).map((response) => (
                  <div key={response.id} className="text-xs border-l-2 border-primary pl-3">
                    <div className="font-medium">
                      {response.profiles?.display_name || response.profiles?.business_name || 'Anonymous'}
                    </div>
                    <div className="text-muted-foreground truncate">
                      Goal: {response.step1_goal}
                    </div>
                  </div>
                ))}
                {onboardingData.length > 3 && (
                  <div className="text-xs text-muted-foreground">
                    +{onboardingData.length - 3} more responses
                  </div>
                )}
                {onboardingData.length > 0 && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => navigate('/dashboard/admin')}
                  >
                    View All Responses
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

        {/* Getting Started - Hide for admin */}
        {userRole !== 'admin' && userRole !== 'user' && (
        <Card>
          <CardHeader>
            <CardTitle>Getting Started</CardTitle>
            <CardDescription>Complete these steps to start collecting reviews</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="flex items-center gap-3 p-3 rounded-lg border">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-sm font-medium text-primary">1</span>
                </div>
                <div>
                  <div className="font-medium">Set up rewards</div>
                  <div className="text-sm text-muted-foreground">Create prizes for your wheel</div>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 rounded-lg border">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-sm font-medium text-primary">2</span>
                </div>
                <div>
                  <div className="font-medium">Generate QR code</div>
                  <div className="text-sm text-muted-foreground">Share your wheel with customers</div>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 rounded-lg border">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-sm font-medium text-primary">3</span>
                </div>
                <div>
                  <div className="font-medium">Track results</div>
                  <div className="text-sm text-muted-foreground">Monitor spins and reviews</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Dashboard;