import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { 
  CreditCard,
  Calendar,
  DollarSign,
  Search,
  Filter,
  Download,
  ExternalLink,
  RefreshCw,
  AlertTriangle
} from 'lucide-react';

interface CheckoutSession {
  id: string;
  user_id: string | null;
  plan_id: string;
  paypal_order_id: string | null;
  status: string;
  amount: number;
  currency: string;
  created_at: string;
  completed_at: string | null;
  metadata: any;
  guest_email: string | null;
  guest_name: string | null;
  guest_business_name: string | null;
  subscription_plans?: {
    name: string;
    description: string;
  };
}

const OrderHistory = () => {
  const { user, userRole } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<CheckoutSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    if (user) {
      fetchOrders();
      
      // Refresh orders every 5 minutes to update expired status
      const interval = setInterval(() => {
        fetchOrders();
      }, 5 * 60 * 1000); // 5 minutes
      
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchOrders = async () => {
    try {
      let query = supabase
        .from('checkout_sessions')
        .select('*, subscription_plans(name, description)')
        .order('created_at', { ascending: false });

      // Always filter by user_id for security - each user can only see their own checkout sessions
      if (user?.id) {
        query = query.eq('user_id', user.id);
      } else {
        // If user is not properly authenticated, show empty results
        setOrders([]);
        setLoading(false);
        return;
      }

      const { data, error } = await query;

      if (error) throw error;

      // Filter out orders older than 3 days that are still pending
      const filteredOrders = (data || []).filter(order => {
        // If order is completed, failed, or cancelled, show it regardless of age
        if (['completed', 'failed', 'cancelled'].includes(order.status)) {
          return true;
        }
        
        // For pending orders, check if they're within 3 days
        const createdDate = new Date(order.created_at);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - createdDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        return diffDays <= 3;
      });

      setOrders(filteredOrders);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast({
        title: "Error",
        description: "Failed to load order history.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string, createdAt: string) => {
    // Check if order is expired (older than 3 days and still pending)
    const createdDate = new Date(createdAt);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - createdDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if ((status === 'pending' || status === 'awaiting_confirmation') && diffDays > 3) {
      return 'destructive';
    }
    
    switch (status.toLowerCase()) {
      case 'completed':
        return 'default';
      case 'pending':
      case 'awaiting_confirmation':
        return 'secondary';
      case 'failed':
      case 'cancelled':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const getPaymentStatus = (status: string, createdAt: string) => {
    // Check if order is expired (older than 3 days and still pending)
    const createdDate = new Date(createdAt);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - createdDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if ((status === 'pending' || status === 'awaiting_confirmation') && diffDays > 3) {
      return 'Expired';
    }
    
    switch (status.toLowerCase()) {
      case 'completed':
        return 'Paid';
      case 'pending':
      case 'awaiting_confirmation':
        return 'Pending';
      case 'failed':
        return 'Failed';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status.charAt(0).toUpperCase() + status.slice(1);
    }
  };

  const getPaymentMethod = (metadata: any) => {
    if (!metadata || !metadata.payment_method) return 'Unknown';
    
    switch (metadata.payment_method) {
      case 'paypal':
        return 'PayPal';
      case 'xendit':
        return 'Xendit';
      case 'manual_transfer':
        return 'Bank Transfer';
      case 'qris':
        return 'QRIS';
      default:
        return metadata.payment_method.charAt(0).toUpperCase() + metadata.payment_method.slice(1);
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: currency || 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handlePayOrder = (orderId: string) => {
    // Redirect to order confirmation page for pending payments
    navigate(`/order-confirmation?session=${orderId}`);
  };

  const isOrderCloseToExpiring = (createdAt: string) => {
    const createdDate = new Date(createdAt);
    const expirationDate = new Date(createdDate.getTime() + (3 * 24 * 60 * 60 * 1000));
    const timeLeft = expirationDate.getTime() - new Date().getTime();
    const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60));
    
    return hoursLeft < 24 && hoursLeft > 0;
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (order.subscription_plans?.name?.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (statusFilter === 'all') return matchesSearch;
    
    if (statusFilter === 'expired') {
      // Check if order is expired (older than 3 days and still pending)
      const createdDate = new Date(order.created_at);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - createdDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return matchesSearch && (order.status === 'pending' || order.status === 'awaiting_confirmation') && diffDays > 3;
    }
    
    const matchesStatus = order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const exportOrders = () => {
    const csv = [
      ['Order ID', 'Plan', 'Status', 'Amount', 'Currency', 'Payment Method', 'Payment Status', 'Date'],
      ...filteredOrders.map(order => [
        order.id,
        order.subscription_plans?.name || 'Unknown Plan',
        order.status,
        order.amount,
        order.currency,
        getPaymentMethod(order.metadata),
        getPaymentStatus(order.status, order.created_at),
        formatDate(order.created_at)
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `billing-history-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <Card>
            <CardContent className="pt-6">
              <div className="h-8 bg-muted rounded w-1/3 mb-4"></div>
              <div className="h-4 bg-muted rounded w-2/3"></div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Ensure we always render the main component structure
  if (!user) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Billing History</h1>
          <p className="text-muted-foreground">View and manage your billing history</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8 text-muted-foreground">
              <CreditCard className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p>Please log in to view your billing history</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold gradient-text">Billing History</h1>
        <p className="text-muted-foreground">View and manage your billing history</p>
      </div>

      {/* Filters and Actions */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search billing history..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-input rounded-md bg-background text-sm"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="awaiting_confirmation">Awaiting Confirmation</option>
                <option value="completed">Completed</option>
                <option value="failed">Failed</option>
                <option value="cancelled">Cancelled</option>
                <option value="expired">Expired</option>
              </select>
            </div>
            
            <div className="flex gap-2">
              <Button onClick={fetchOrders} variant="outline" size="sm">
                <RefreshCw className="h-4 w-4" />
              </Button>
              {filteredOrders.length > 0 && (
                <Button onClick={exportOrders} variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Orders Summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Payments</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredOrders.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Successful Payments</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {filteredOrders.filter(o => o.status === 'completed').length}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Amount Paid</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(
                filteredOrders
                  .filter(o => o.status === 'completed')
                  .reduce((sum, o) => sum + o.amount, 0),
                'USD'
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>Billing History</CardTitle>
          <CardDescription>
            {filteredOrders.length} payment(s) found
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredOrders.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CreditCard className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p>No billing history found</p>
            </div>
          ) : (
            <div className="overflow-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-3 font-medium">Order</th>
                    <th className="pb-3 font-medium">Plan</th>
                    <th className="pb-3 font-medium">Date</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium">Amount</th>
                    <th className="pb-3 font-medium">Method</th>
                    <th className="pb-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="border-b">
                      <td className="py-3">
                        <div>
                          <div className="font-medium">#{order.id.substring(0, 8)}</div>
                          <div className="text-sm text-muted-foreground">
                            {order.guest_email ? `Guest: ${order.guest_email}` : 'Registered User'}
                          </div>
                        </div>
                      </td>
                      <td className="py-3">
                        <div>
                          <div className="font-medium">{order.subscription_plans?.name || 'Unknown Plan'}</div>
                          <div className="text-sm text-muted-foreground">
                            {order.subscription_plans?.description?.substring(0, 30) || ''}...
                          </div>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Calendar className="mr-1 h-3 w-3" />
                          {formatDate(order.created_at)}
                        </div>
                      </td>
                      <td className="py-3">
                        <Badge variant={getStatusColor(order.status, order.created_at)}>
                          {getPaymentStatus(order.status, order.created_at)}
                          {(() => {
                            // Check if order is close to expiring (within 24 hours)
                            const createdDate = new Date(order.created_at);
                            const expirationDate = new Date(createdDate.getTime() + (3 * 24 * 60 * 60 * 1000));
                            const timeLeft = expirationDate.getTime() - new Date().getTime();
                            const hoursLeft = Math.floor(timeLeft / (1000 * 60 * 60));
                            
                            if ((order.status === 'pending' || order.status === 'awaiting_confirmation') && hoursLeft < 24 && hoursLeft > 0) {
                              return <span className="ml-1">⚠️</span>;
                            }
                            return null;
                          })()}
                        </Badge>
                      </td>
                      <td className="py-3 font-medium">
                        {formatCurrency(order.amount, order.currency)}
                      </td>
                      <td className="py-3 text-sm text-muted-foreground">
                        {getPaymentMethod(order.metadata)}
                      </td>
                      <td className="py-3">
                        {(() => {
                          // Check if order is expired
                          const createdDate = new Date(order.created_at);
                          const now = new Date();
                          const diffTime = Math.abs(now.getTime() - createdDate.getTime());
                          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                          const isExpired = (order.status === 'pending' || order.status === 'awaiting_confirmation') && diffDays > 3;
                          
                          if (isExpired) {
                            return (
                              <Button variant="outline" size="sm" disabled>
                                Expired
                              </Button>
                            );
                          }
                          
                          if (order.status === 'pending' || order.status === 'awaiting_confirmation') {
                            return (
                              <Button 
                                onClick={() => handlePayOrder(order.id)}
                                size="sm"
                              >
                                Pay Now
                              </Button>
                            );
                          }
                          
                          return (
                            <Button variant="ghost" size="sm" disabled>
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          );
                        })()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default OrderHistory;