import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { 
  BarChart3, 
  Users, 
  TrendingUp, 
  CreditCard,
  Calendar,
  Download
} from 'lucide-react';

interface UserStats {
  user_id: string;
  display_name: string;
  business_name: string;
  total_spins: number;
  total_emails_collected: number;
  total_coupons_issued: number;
  total_review_clicks: number;
  total_wheels_created: number;
  subscription_status: string;
}

interface SystemStats {
  total_users: number;
  active_subscriptions: number;
  total_revenue: number;
  total_spins: number;
  total_emails: number;
  total_coupons: number;
}

export default function AdminAnalytics() {
  const { user } = useAuth();
  const [userStats, setUserStats] = useState<UserStats[]>([]);
  const [systemStats, setSystemStats] = useState<SystemStats>({
    total_users: 0,
    active_subscriptions: 0,
    total_revenue: 0,
    total_spins: 0,
    total_emails: 0,
    total_coupons: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch user statistics
      const { data: userStatsData, error: userStatsError } = await supabase
        .from('user_statistics')
        .select(`
          user_id,
          total_spins,
          total_emails_collected,
          total_coupons_issued,
          total_review_clicks,
          total_wheels_created,
          profile:profiles(display_name, business_name, subscription_status)
        `)
        .order('total_spins', { ascending: false });

      if (userStatsError) throw userStatsError;

      // Transform user stats data
      const transformedUserStats = userStatsData?.map(stat => ({
        user_id: stat.user_id,
        display_name: stat.profile?.display_name || '',
        business_name: stat.profile?.business_name || '',
        total_spins: stat.total_spins || 0,
        total_emails_collected: stat.total_emails_collected || 0,
        total_coupons_issued: stat.total_coupons_issued || 0,
        total_review_clicks: stat.total_review_clicks || 0,
        total_wheels_created: stat.total_wheels_created || 0,
        subscription_status: stat.profile?.subscription_status || 'trial'
      })) || [];

      setUserStats(transformedUserStats);

      // Calculate system stats
      const totalUsers = transformedUserStats.length;
      const activeSubscriptions = transformedUserStats.filter(u => u.subscription_status === 'active').length;
      const totalRevenue = activeSubscriptions * 29.99; // Assuming $29.99/month per active subscription
      const totalSpins = transformedUserStats.reduce((sum, user) => sum + user.total_spins, 0);
      const totalEmails = transformedUserStats.reduce((sum, user) => sum + user.total_emails_collected, 0);
      const totalCoupons = transformedUserStats.reduce((sum, user) => sum + user.total_coupons_issued, 0);

      setSystemStats({
        total_users: totalUsers,
        active_subscriptions: activeSubscriptions,
        total_revenue: totalRevenue,
        total_spins: totalSpins,
        total_emails: totalEmails,
        total_coupons: totalCoupons
      });

    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return <Badge variant="default">Active</Badge>;
      case 'trial':
        return <Badge variant="secondary">Trial</Badge>;
      case 'canceled':
        return <Badge variant="destructive">Canceled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const exportData = () => {
    // In a real application, this would export the data to a CSV or Excel file
    alert('Data export functionality would be implemented here');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold gradient-text flex items-center gap-2">
            <BarChart3 className="h-8 w-8" />
            System Analytics
          </h1>
          <p className="text-muted-foreground">View comprehensive system analytics and user statistics</p>
        </div>
        <Button onClick={exportData}>
          <Download className="h-4 w-4 mr-2" />
          Export Data
        </Button>
      </div>

      {/* System Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemStats.total_users}</div>
            <p className="text-xs text-muted-foreground">Active users in the system</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemStats.active_subscriptions}</div>
            <p className="text-xs text-muted-foreground">Paying subscribers</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${systemStats.total_revenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Monthly recurring revenue</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spins</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemStats.total_spins.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">All-time wheel spins</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Emails Collected</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemStats.total_emails.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Lead generation</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Coupons Issued</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemStats.total_coupons.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Redeemed offers</p>
          </CardContent>
        </Card>
      </div>

      {/* User Statistics Table */}
      <Card>
        <CardHeader>
          <CardTitle>User Statistics</CardTitle>
          <CardDescription>Detailed statistics for each user in the system</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Wheels</TableHead>
                    <TableHead>Spins</TableHead>
                    <TableHead>Emails</TableHead>
                    <TableHead>Coupons</TableHead>
                    <TableHead>Reviews</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {userStats.map((userStat) => (
                    <TableRow key={userStat.user_id}>
                      <TableCell>
                        <div className="font-medium">
                          {userStat.display_name || userStat.business_name || 'No name'}
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(userStat.subscription_status)}
                      </TableCell>
                      <TableCell>{userStat.total_wheels_created}</TableCell>
                      <TableCell>{userStat.total_spins}</TableCell>
                      <TableCell>{userStat.total_emails_collected}</TableCell>
                      <TableCell>{userStat.total_coupons_issued}</TableCell>
                      <TableCell>{userStat.total_review_clicks}</TableCell>
                    </TableRow>
                  ))}
                  {userStats.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        No user statistics found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}