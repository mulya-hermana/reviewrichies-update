import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye,
  CreditCard,
  Users,
  Calendar,
  DollarSign,
  ShoppingCart,
  Shield
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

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
    email: string;
  };
  plan?: {
    name: string;
    price_monthly: number;
  };
}

interface User {
  user_id: string;
  display_name: string;
  business_name: string;
  email: string;
}

interface SubscriptionPlan {
  id: string;
  name: string;
  price_monthly: number;
}

export default function Orders() {
  const { userRole } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    user_id: '',
    plan_id: '',
    status: 'pending',
    amount: 0,
    currency: 'USD',
    payment_method: 'manual'
  });

  // Check if user has access (admin only)
  const hasAccess = userRole === 'admin';

  useEffect(() => {
    if (hasAccess) {
      fetchOrders();
      fetchUsers();
      fetchPlans();
    }
  }, [hasAccess]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      
      // Fetch orders with user and plan information
      const { data: ordersData, error } = await supabase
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
          profile:profiles(display_name, business_name, business_email),
          plan:subscription_plans(name, price_monthly)
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching orders:', error);
        // Only show error toast if it's a real error, not just empty data
        if (error.code !== 'PGRST116') { // PGRST116 is "no rows returned"
          toast.error('Failed to fetch orders');
        }
        setOrders([]);
        return;
      }

      const transformedOrders = ordersData?.map(order => ({
        ...order,
        user: {
          display_name: order.profile?.display_name || '',
          business_name: order.profile?.business_name || '',
          email: order.profile?.business_email || ''
        },
        plan: {
          name: order.plan?.name || '',
          price_monthly: order.plan?.price_monthly || 0
        }
      })) || [];

      setOrders(transformedOrders);
      
      // Only show success message if we actually have data
      if (transformedOrders.length > 0) {
        console.log('Successfully fetched', transformedOrders.length, 'orders');
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      // Only show error toast for actual errors
      toast.error(`Failed to fetch orders: ${error.message || error}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select(`
          user_id,
          display_name,
          business_name,
          business_email
        `);

      if (error) {
        console.error('Error fetching users:', error);
        // Only show error toast if it's a real error, not just empty data
        if (error.code !== 'PGRST116') { // PGRST116 is "no rows returned"
          toast.error('Failed to fetch users');
        }
        setUsers([]);
        return;
      }

      const transformedUsers = profiles?.map(profile => ({
        user_id: profile.user_id,
        display_name: profile.display_name || '',
        business_name: profile.business_name || '',
        email: profile.business_email || ''
      })) || [];

      setUsers(transformedUsers);
      
      // Only show success message if we actually have data
      if (transformedUsers.length > 0) {
        console.log('Successfully fetched', transformedUsers.length, 'users');
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      // Only show error toast for actual errors
      toast.error(`Failed to fetch users: ${error.message || error}`);
    }
  };

  const fetchPlans = async () => {
    try {
      const { data, error } = await supabase
        .from('subscription_plans')
        .select('id, name, price_monthly')
        .eq('active', true)
        .order('price_monthly', { ascending: true });

      if (error) {
        console.error('Error fetching plans:', error);
        // Only show error toast if it's a real error, not just empty data
        if (error.code !== 'PGRST116') { // PGRST116 is "no rows returned"
          toast.error('Failed to fetch subscription plans');
        }
        setPlans([]);
        return;
      }
      
      setPlans(data || []);
      
      // Only show success message if we actually have data
      if (data && data.length > 0) {
        console.log('Successfully fetched', data.length, 'subscription plans');
      }
    } catch (error) {
      console.error('Error fetching plans:', error);
      // Only show error toast for actual errors
      toast.error(`Failed to fetch subscription plans: ${error.message || error}`);
    }
  };

  const filteredOrders = orders.filter(order => {
    if (!searchTerm) return true;
    const user = order.user;
    const plan = order.plan;
    return (
      (user?.display_name && user.display_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (user?.business_name && user.business_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (user?.email && user.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (plan?.name && plan.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      order.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.payment_method.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">Active</span>;
      case 'completed':
        return <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">Completed</span>;
      case 'pending':
        return <span className="inline-flex items-center rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-medium text-yellow-800">Pending</span>;
      case 'failed':
        return <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">Failed</span>;
      case 'canceled':
        return <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800">Canceled</span>;
      default:
        return <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800">{status}</span>;
    }
  };

  const handleAddOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const { error } = await supabase
        .from('subscriptions')
        .insert([{
          user_id: formData.user_id,
          plan_id: formData.plan_id,
          status: formData.status,
          amount: formData.amount,
          currency: formData.currency,
          payment_method: formData.payment_method,
          current_period_start: new Date().toISOString(),
          current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        }]);

      if (error) throw error;

      toast.success('Order added successfully');
      setIsAddDialogOpen(false);
      resetForm();
      fetchOrders();
    } catch (error: any) {
      console.error('Error adding order:', error);
      toast.error(error.message || 'Failed to add order');
    }
  };

  const handleEditOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    try {
      const { error } = await supabase
        .from('subscriptions')
        .update({
          user_id: formData.user_id,
          plan_id: formData.plan_id,
          status: formData.status,
          amount: formData.amount,
          currency: formData.currency,
          payment_method: formData.payment_method
        })
        .eq('id', selectedOrder.id);

      if (error) throw error;

      toast.success('Order updated successfully');
      setIsEditDialogOpen(false);
      setSelectedOrder(null);
      resetForm();
      fetchOrders();
    } catch (error: any) {
      console.error('Error updating order:', error);
      toast.error(error.message || 'Failed to update order');
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    try {
      const { error } = await supabase
        .from('subscriptions')
        .delete()
        .eq('id', orderId);

      if (error) throw error;

      toast.success('Order deleted successfully');
      fetchOrders();
    } catch (error: any) {
      console.error('Error deleting order:', error);
      toast.error(error.message || 'Failed to delete order');
    }
  };

  const openEditDialog = (order: Order) => {
    setSelectedOrder(order);
    setFormData({
      user_id: order.user_id,
      plan_id: order.plan_id,
      status: order.status,
      amount: order.amount || 0,
      currency: order.currency || 'USD',
      payment_method: order.payment_method || 'manual'
    });
    setIsEditDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      user_id: '',
      plan_id: '',
      status: 'pending',
      amount: 0,
      currency: 'USD',
      payment_method: 'manual'
    });
  };

  // If user doesn't have access, show access denied message
  if (!hasAccess) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <Shield className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-2 text-sm font-medium text-foreground">Access Denied</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                You need admin privileges to access this page.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">Loading orders...</div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold gradient-text flex items-center gap-2">
            <ShoppingCart className="h-8 w-8" />
            Order Management
          </h1>
          <p className="text-muted-foreground">Manage subscription orders and payments</p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Order
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>Orders</CardTitle>
              <CardDescription>View and manage all subscription orders</CardDescription>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search orders..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment Method</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>
                      <div className="font-medium">
                        {order.user?.display_name || order.user?.business_name || 'No name'}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {order.user?.email}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{order.plan?.name}</div>
                      <div className="text-sm text-muted-foreground">
                        ${order.plan?.price_monthly}/month
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      ${order.amount?.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(order.status)}
                    </TableCell>
                    <TableCell className="capitalize">
                      {order.payment_method}
                    </TableCell>
                    <TableCell>
                      {new Date(order.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => openEditDialog(order)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => handleDeleteOrder(order.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredOrders.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No orders found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add Order Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
        setIsAddDialogOpen(open);
        if (!open) resetForm();
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Add New Order
            </DialogTitle>
            <DialogDescription>
              Create a new subscription order for a user
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddOrder} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="add-user">User *</Label>
              <Select 
                value={formData.user_id} 
                onValueChange={(value) => setFormData({...formData, user_id: value})}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select user" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.user_id} value={user.user_id}>
                      {user.display_name || user.business_name || user.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="add-plan">Subscription Plan *</Label>
              <Select 
                value={formData.plan_id} 
                onValueChange={(value) => setFormData({...formData, plan_id: value})}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select plan" />
                </SelectTrigger>
                <SelectContent>
                  {plans.map((plan) => (
                    <SelectItem key={plan.id} value={plan.id}>
                      {plan.name} - ${plan.price_monthly}/month
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="add-amount">Amount *</Label>
                <Input
                  id="add-amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: parseFloat(e.target.value) || 0})}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="add-currency">Currency</Label>
                <Select 
                  value={formData.currency} 
                  onValueChange={(value) => setFormData({...formData, currency: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="EUR">EUR</SelectItem>
                    <SelectItem value="GBP">GBP</SelectItem>
                    <SelectItem value="IDR">IDR</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="add-status">Status</Label>
                <Select 
                  value={formData.status} 
                  onValueChange={(value) => setFormData({...formData, status: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="canceled">Canceled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="add-payment-method">Payment Method</Label>
                <Select 
                  value={formData.payment_method} 
                  onValueChange={(value) => setFormData({...formData, payment_method: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="manual">Manual</SelectItem>
                    <SelectItem value="paypal">PayPal</SelectItem>
                    <SelectItem value="xendit">Xendit</SelectItem>
                    <SelectItem value="qris">QRIS</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                Add Order
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Order Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={(open) => {
        setIsEditDialogOpen(open);
        if (!open) {
          setSelectedOrder(null);
          resetForm();
        }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5" />
              Edit Order
            </DialogTitle>
            <DialogDescription>
              Update subscription order details
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <form onSubmit={handleEditOrder} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-user">User *</Label>
                <Select 
                  value={formData.user_id} 
                  onValueChange={(value) => setFormData({...formData, user_id: value})}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select user" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user) => (
                      <SelectItem key={user.user_id} value={user.user_id}>
                        {user.display_name || user.business_name || user.email}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-plan">Subscription Plan *</Label>
                <Select 
                  value={formData.plan_id} 
                  onValueChange={(value) => setFormData({...formData, plan_id: value})}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select plan" />
                  </SelectTrigger>
                  <SelectContent>
                    {plans.map((plan) => (
                      <SelectItem key={plan.id} value={plan.id}>
                        {plan.name} - ${plan.price_monthly}/month
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-amount">Amount *</Label>
                  <Input
                    id="edit-amount"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.amount}
                    onChange={(e) => setFormData({...formData, amount: parseFloat(e.target.value) || 0})}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="edit-currency">Currency</Label>
                  <Select 
                    value={formData.currency} 
                    onValueChange={(value) => setFormData({...formData, currency: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select currency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD</SelectItem>
                      <SelectItem value="EUR">EUR</SelectItem>
                      <SelectItem value="GBP">GBP</SelectItem>
                      <SelectItem value="IDR">IDR</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-status">Status</Label>
                  <Select 
                    value={formData.status} 
                    onValueChange={(value) => setFormData({...formData, status: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="failed">Failed</SelectItem>
                      <SelectItem value="canceled">Canceled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="edit-payment-method">Payment Method</Label>
                  <Select 
                    value={formData.payment_method} 
                    onValueChange={(value) => setFormData({...formData, payment_method: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manual">Manual</SelectItem>
                      <SelectItem value="paypal">PayPal</SelectItem>
                      <SelectItem value="xendit">Xendit</SelectItem>
                      <SelectItem value="qris">QRIS</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">
                  Update Order
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}