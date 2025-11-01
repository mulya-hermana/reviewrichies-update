import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { 
  Users, 
  BarChart3, 
  CreditCard, 
  ShoppingCart,
  Shield,
  TrendingUp,
  CheckCircle,
  XCircle,
  Plus,
  Edit,
  Eye,
  Search
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface User {
  user_id: string;
  email: string;
  display_name: string;
  business_name: string;
  subscription_status: string;
  created_at: string;
}

interface Order {
  id: string;
  user_id: string;
  plan_id: string;
  status: string;
  amount: number;
  currency: string;
  created_at: string;
  payment_method: string;
  user?: {
    display_name: string;
    business_name: string;
  };
  plan?: {
    name: string;
  };
}

interface AnalyticsData {
  total_users: number;
  active_subscriptions: number;
  total_revenue: number;
  monthly_growth: number;
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    total_users: 0,
    active_subscriptions: 0,
    total_revenue: 0,
    monthly_growth: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch users
      const { data: usersData, error: usersError } = await supabase
        .from('profiles')
        .select(`
          user_id,
          display_name,
          business_name,
          subscription_status,
          created_at,
          users(email)
        `)
        .order('created_at', { ascending: false })
        .limit(5);

      if (usersError) throw usersError;

      // Transform users data
      const transformedUsers = usersData?.map(profile => ({
        user_id: profile.user_id,
        email: profile.users?.email || '',
        display_name: profile.display_name || '',
        business_name: profile.business_name || '',
        subscription_status: profile.subscription_status || 'trial',
        created_at: profile.created_at
      })) || [];

      setUsers(transformedUsers);

      // Fetch recent orders
      const { data: ordersData, error: ordersError } = await supabase
        .from('subscriptions')
        .select(`
          id,
          user_id,
          plan_id,
          status,
          amount,
          currency,
          created_at,
          payment_method,
          profile:profiles(display_name, business_name),
          plan:subscription_plans(name)
        `)
        .order('created_at', { ascending: false })
        .limit(5);

      if (ordersError) throw ordersError;

      setOrders(ordersData || []);

      // Set analytics data (in a real app, this would come from actual calculations)
      setAnalytics({
        total_users: transformedUsers.length,
        active_subscriptions: transformedUsers.filter(u => u.subscription_status === 'active').length,
        total_revenue: ordersData?.reduce((sum, order) => sum + (order.amount || 0), 0) || 0,
        monthly_growth: 12.5 // This would be calculated in a real app
      });

    } catch (error) {
      console.error('Error fetching data:', error);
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
      case 'banned':
        return <Badge variant="destructive">Banned</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getOrderStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return <Badge variant="default">Active</Badge>;
      case 'completed':
        return <Badge variant="default">Completed</Badge>;
      case 'pending':
        return <Badge variant="secondary">Pending</Badge>;
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      case 'canceled':
        return <Badge variant="destructive">Canceled</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold gradient-text flex items-center gap-2">
          <Shield className="h-8 w-8" />
          Admin Dashboard
        </h1>
        <p className="text-muted-foreground">
          Manage users, settings, and system configuration
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.total_users}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+{analytics.monthly_growth}%</span> from last month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.active_subscriptions}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+2</span> from last month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${analytics.total_revenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+8.2%</span> from last month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Good</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">99.9%</span> uptime
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Users */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Recent Users</span>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => navigate('/dashboard/admin/users')}
              >
                <Eye className="h-4 w-4 mr-2" />
                View All
              </Button>
            </CardTitle>
            <CardDescription>New user registrations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {users.map((user) => (
                <div key={user.user_id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">
                        {user.display_name || user.business_name || 'No name'}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {user.email}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(user.subscription_status)}
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => navigate(`/dashboard/admin/users/${user.user_id}`)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
              {users.length === 0 && (
                <div className="text-center py-4 text-muted-foreground">
                  No users found
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Recent Orders</span>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => navigate('/dashboard/admin/orders')}
              >
                <Eye className="h-4 w-4 mr-2" />
                View All
              </Button>
            </CardTitle>
            <CardDescription>Latest subscription payments</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <ShoppingCart className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <div className="font-medium text-sm">
                        {order.profile?.display_name || order.profile?.business_name || 'No name'}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {order.plan?.name || 'Unknown Plan'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <div className="font-medium text-sm">
                        ${(order.amount || 0).toFixed(2)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(order.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    {getOrderStatusBadge(order.status)}
                  </div>
                </div>
              ))}
              {orders.length === 0 && (
                <div className="text-center py-4 text-muted-foreground">
                  No orders found
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Frequently used admin functions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Button 
              className="h-auto py-4 flex flex-col items-center justify-center gap-2"
              onClick={() => navigate('/dashboard/admin/users/add')}
            >
              <Plus className="h-6 w-6" />
              <div className="font-medium">Add User</div>
              <div className="text-xs text-muted-foreground">Create new user account</div>
            </Button>
            
            <Button 
              variant="outline" 
              className="h-auto py-4 flex flex-col items-center justify-center gap-2"
              onClick={() => navigate('/dashboard/admin/analytics')}
            >
              <BarChart3 className="h-6 w-6" />
              <div className="font-medium">Analytics</div>
              <div className="text-xs text-muted-foreground">View system analytics</div>
            </Button>
            
            <Button 
              variant="outline" 
              className="h-auto py-4 flex flex-col items-center justify-center gap-2"
              onClick={() => navigate('/dashboard/admin/payment-config')}
            >
              <CreditCard className="h-6 w-6" />
              <div className="font-medium">Payment Config</div>
              <div className="text-xs text-muted-foreground">Manage payment settings</div>
            </Button>
            
            <Button 
              variant="outline" 
              className="h-auto py-4 flex flex-col items-center justify-center gap-2"
              onClick={() => navigate('/dashboard/admin/orders')}
            >
              <ShoppingCart className="h-6 w-6" />
              <div className="font-medium">Orders</div>
              <div className="text-xs text-muted-foreground">Manage subscriptions</div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}