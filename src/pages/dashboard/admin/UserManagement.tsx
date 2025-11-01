import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import { useAuth } from '@/hooks/useAuth';
import { 
  Users, 
  UserPlus, 
  Edit, 
  Trash2, 
  Loader2,
  Eye,
  Key,
  RefreshCw,
  Shield,
  Search,
  Filter
} from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

interface UserProfile {
  user_id: string;
  email: string;
  display_name: string;
  business_name: string;
  subscription_status: string;
  created_at: string;
  business_phone: string;
  business_email: string;
  role: string;
}

interface SubscriptionPlan {
  id: string;
  name: string;
  price_monthly: number;
  active: boolean;
}

interface UserFormData {
  email: string;
  password: string;
  display_name: string;
  business_name: string;
  business_phone: string;
  business_email: string;
  plan_id?: string;
  role: string;
}

const UserManagement = () => {
  const { userRole } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [formData, setFormData] = useState<UserFormData>({
    email: '',
    password: '',
    display_name: '',
    business_name: '',
    business_phone: '',
    business_email: '',
    plan_id: '',
    role: 'user'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Check if user has access (admin and business_owner can access)
  const hasAccess = userRole === 'admin' || userRole === 'business_owner';

  useEffect(() => {
    if (hasAccess) {
      fetchUsers();
      fetchPlans();
    }
  }, [hasAccess]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      
      // Try to use the all_users view first (most efficient)
      try {
        const { data: allUsers, error: viewError } = await supabase
          .from('all_users')
          .select(`
            user_id,
            email,
            display_name,
            business_name,
            business_phone,
            business_email,
            subscription_status,
            created_at,
            role
          `);

        if (!viewError && allUsers) {
          const usersData = allUsers.map(user => ({
            user_id: user.user_id,
            email: user.email,
            display_name: user.display_name || '',
            business_name: user.business_name || '',
            subscription_status: user.subscription_status || 'trial',
            created_at: user.created_at,
            business_phone: user.business_phone || '',
            business_email: user.business_email || user.email,
            role: user.role || 'user'
          }));
          
          setUsers(usersData);
          return;
        }
      } catch (viewError) {
        console.log('View not available, falling back to edge function');
      }

      // Fallback: Use admin API to fetch all users from auth.users
      const { data: authUsers, error: authError } = await supabase.functions.invoke('get-all-users', {
        method: 'POST'
      });

      if (authError) {
        console.error('Error fetching auth users:', authError);
        throw authError;
      }

      if (!authUsers || !authUsers.users) {
        throw new Error('No users data returned');
      }

      // Extract user IDs from auth users
      const userIds = authUsers.users.map((user: { id: string }) => user.id);
      
      // Step 2: Fetch profiles for these users
      let profilesData = [];
      if (userIds.length > 0) {
        const { data: profiles, error: profilesError } = await supabase
          .from('profiles')
          .select(`
            user_id,
            display_name,
            business_name,
            subscription_status,
            created_at,
            business_phone,
            business_email
          `)
          .in('user_id', userIds);

        if (profilesError) {
          console.error('Error fetching profiles:', profilesError);
          // Continue with empty profiles if fetch fails
        }
        
        profilesData = profiles || [];
      }
      
      // Step 3: Fetch user roles for these users
      let rolesData = [];
      if (userIds.length > 0) {
        const { data: roles, error: rolesError } = await supabase
          .from('user_roles')
          .select('user_id, role')
          .in('user_id', userIds);

        if (rolesError) {
          console.error('Error fetching roles:', rolesError);
          // Continue with empty roles if fetch fails
        }
        
        rolesData = roles || [];
      }

      // Step 4: Combine auth data with profile and role data
      const usersData = authUsers.users.map((authUser: {
        id: string;
        email: string;
        created_at: string;
        user_metadata?: { display_name?: string; full_name?: string; business_name?: string }
      }) => {
        const profile = profilesData.find(p => p.user_id === authUser.id);
        const userRole = rolesData.find(role => role.user_id === authUser.id);
        
        return {
          user_id: authUser.id,
          email: authUser.email,
          display_name: profile?.display_name || authUser.user_metadata?.display_name || authUser.user_metadata?.full_name || '',
          business_name: profile?.business_name || authUser.user_metadata?.business_name || '',
          subscription_status: profile?.subscription_status || 'trial',
          created_at: authUser.created_at,
          business_phone: profile?.business_phone || '',
          business_email: profile?.business_email || authUser.email,
          role: userRole?.role || 'user' // Default to user based on your schema
        };
      }) || [];

      // Sort by created_at descending
      usersData.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

      setUsers(usersData);
      
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: "Error",
        description: `Failed to fetch users: ${(error as Error).message || error}`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchPlans = async () => {
    try {
      const { data, error } = await supabase
        .from('subscription_plans')
        .select('*')
        .eq('active', true)
        .order('price_monthly', { ascending: true });

      if (error) throw error;
      setPlans(data || []);
    } catch (error) {
      console.error('Error fetching plans:', error);
      toast({
        title: "Error",
        description: "Failed to fetch subscription plans.",
        variant: "destructive",
      });
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Validate required fields
    if (!formData.email || !formData.password) {
      toast({
        title: "Error",
        description: "Email and password are required.",
        variant: "destructive",
      });
      setIsSubmitting(false);
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast({
        title: "Error",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      setIsSubmitting(false);
      return;
    }

    // Validate password length
    if (formData.password.length < 6) {
      toast({
        title: "Error",
        description: "Password must be at least 6 characters long.",
        variant: "destructive",
      });
      setIsSubmitting(false);
      return;
    }

    try {
      // Create user via admin edge function
      const { data, error } = await supabase.functions.invoke('create-admin-user', {
        body: {
          email: formData.email,
          password: formData.password,
          display_name: formData.display_name,
          business_name: formData.business_name,
          business_phone: formData.business_phone,
          business_email: formData.business_email,
          role: formData.role || 'user',
          plan_id: formData.plan_id || undefined
        }
      });
      
      if (error) throw error;

      if (data && data.error) {
        throw new Error(data.error);
      }

      toast({
        title: "Success",
        description: "User created successfully!",
      });

      // Reset form and close dialog
      setFormData({
        email: '',
        password: '',
        display_name: '',
        business_name: '',
        business_phone: '',
        business_email: '',
        plan_id: '',
        role: 'user'
      });
      setIsAddDialogOpen(false);
      
      fetchUsers(); // Refresh user list
    } catch (error: unknown) {
      console.error('Error creating user:', error);
      let errorMessage = "Failed to create user. Please try again.";
      
      if (error instanceof Error && error.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    // Validate required fields
    if (!formData.email) {
      toast({
        title: "Error",
        description: "Email is required.",
        variant: "destructive",
      });
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast({
        title: "Error",
        description: "Please enter a valid email address.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Update user profile only (no email update in auth)
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          display_name: formData.display_name,
          business_name: formData.business_name,
          business_phone: formData.business_phone,
          business_email: formData.business_email
        })
        .eq('user_id', selectedUser.user_id);

      if (profileError) throw profileError;

      // Update user role if changed
      if (formData.role && formData.role !== selectedUser.role) {
        // First, check if user already has a role
        const { data: existingRole, error: fetchRoleError } = await supabase
          .from('user_roles')
          .select('id')
          .eq('user_id', selectedUser.user_id)
          .single();

        if (fetchRoleError && fetchRoleError.code !== 'PGRST116') {
          throw fetchRoleError;
        }

        if (existingRole) {
          // Update existing role
          const { error: roleError } = await supabase
            .from('user_roles')
            .update({ role: formData.role as Database['public']['Enums']['app_role'] })
            .eq('id', existingRole.id);
          
          if (roleError) throw roleError;
        } else {
          // Create new role
          const { error: roleError } = await supabase
            .from('user_roles')
            .insert({
              user_id: selectedUser.user_id,
              role: formData.role as Database['public']['Enums']['app_role']
            });
          
          if (roleError) throw roleError;
        }
      }

      toast({
        title: "Success",
        description: "User updated successfully!",
      });

      // Reset form and close dialog
      setIsEditDialogOpen(false);
      setSelectedUser(null);
      setFormData({
        email: '',
        password: '',
        display_name: '',
        business_name: '',
        business_phone: '',
        business_email: '',
        plan_id: '',
        role: 'user'
      });
      
      fetchUsers(); // Refresh user list
    } catch (error: unknown) {
      console.error('Error updating user:', error);
      let errorMessage = "Failed to update user. Please try again.";
      
      if (error instanceof Error && error.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;

    setIsSubmitting(true);

    try {
      // For security reasons, we don't actually delete users from auth
      // Instead, we mark them as inactive or banned in our application tables
      
      // Option 1: Mark user as banned in profiles table
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ 
          subscription_status: 'banned',
          updated_at: new Date().toISOString()
        })
        .eq('user_id', selectedUser.user_id);

      if (profileError) throw profileError;

      // Option 2: Update user role to 'banned' if exists
      const { data: existingRole, error: fetchRoleError } = await supabase
        .from('user_roles')
        .select('id')
        .eq('user_id', selectedUser.user_id)
        .single();

      if (fetchRoleError && fetchRoleError.code !== 'PGRST116') {
        throw fetchRoleError;
      }

      if (existingRole) {
        // Update existing role to banned
        const { error: roleError } = await supabase
          .from('user_roles')
          .update({ role: 'banned' as Database['public']['Enums']['app_role'] })
          .eq('id', existingRole.id);
        
        if (roleError) throw roleError;
      } else {
        // Create new banned role
        const { error: roleError } = await supabase
          .from('user_roles')
          .insert({
            user_id: selectedUser.user_id,
            role: 'banned' as Database['public']['Enums']['app_role']
          });
        
        if (roleError) throw roleError;
      }

      toast({
        title: "Success",
        description: "User banned successfully!",
      });

      // Close dialog and refresh user list
      setIsDeleteDialogOpen(false);
      setSelectedUser(null);
      
      fetchUsers();
    } catch (error: unknown) {
      console.error('Error banning user:', error);
      let errorMessage = "Failed to ban user. Please try again.";
      
      if (error instanceof Error && error.message) {
        errorMessage = error.message;
      } else if (error && typeof error === 'object' && 'status' in error && error.status === 404) {
        errorMessage = "User not found.";
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const openEditDialog = async (user: UserProfile) => {
    setSelectedUser(user);
    
    // Fetch user's current subscription plan
    let currentPlanId = '';
    try {
      const { data: subscriptionData, error } = await supabase
        .from('subscriptions')
        .select('plan_id')
        .eq('user_id', user.user_id)
        .single();
        
      if (!error && subscriptionData) {
        currentPlanId = subscriptionData.plan_id;
      }
    } catch (error) {
      console.error('Error fetching user subscription:', error);
    }
    
    setFormData({
      email: user.email,
      password: '',
      display_name: user.display_name || '',
      business_name: user.business_name || '',
      business_phone: user.business_phone || '',
      business_email: user.business_email || '',
      plan_id: currentPlanId,
      role: user.role || 'user'
    });
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (user: UserProfile) => {
    setSelectedUser(user);
    setIsDeleteDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      email: '',
      password: '',
      display_name: '',
      business_name: '',
      business_phone: '',
      business_email: '',
      plan_id: '',
      role: 'user'
    });
  };

  const filteredUsers = users.filter(user => {
    if (!searchTerm) return true;
    return (
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.display_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.business_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.role.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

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
                You need admin or business owner privileges to access this page.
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
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold gradient-text flex items-center gap-2">
          <Users className="h-8 w-8" />
          User Management
        </h1>
        <p className="text-muted-foreground">Manage all users, their information, and subscriptions</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>User List</CardTitle>
              <CardDescription>View and manage all registered users</CardDescription>
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
              <Button onClick={fetchUsers} variant="outline">
                <RefreshCw className="h-4 w-4" />
              </Button>
              <Button onClick={() => setIsAddDialogOpen(true)}>
                <UserPlus className="mr-2 h-4 w-4" />
                Add New User
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Business</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.user_id}>
                      <TableCell className="font-medium">
                        {user.display_name || 'No name'}
                      </TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{user.business_name || 'No business'}</TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          user.subscription_status === 'active' 
                            ? 'bg-green-100 text-green-800' 
                            : user.subscription_status === 'trial' 
                              ? 'bg-yellow-100 text-yellow-800' 
                              : 'bg-gray-100 text-gray-800'
                        }`}>
                          {user.subscription_status}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.role === 'admin' ? 'default' : user.role === 'business_owner' ? 'secondary' : 'outline'}>
                          {user.role === 'admin' ? 'Admin' : 
                           user.role === 'business_owner' ? 'Business Owner' : 
                           'User'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(user.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => openEditDialog(user)}
                            disabled={loading}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="destructive" 
                            size="sm"
                            onClick={() => openDeleteDialog(user)}
                            disabled={loading}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add User Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
        setIsAddDialogOpen(open);
        if (!open) {
          resetForm();
        }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Add New User
            </DialogTitle>
            <DialogDescription>
              Create a new user account with the information below.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddUser} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="add-email">Email *</Label>
              <Input
                id="add-email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="user@example.com"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="add-password">Password *</Label>
              <Input
                id="add-password"
                type="password"
                required
                minLength={6}
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                placeholder="Minimum 6 characters"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="add-display-name">Display Name</Label>
              <Input
                id="add-display-name"
                value={formData.display_name}
                onChange={(e) => setFormData({...formData, display_name: e.target.value})}
                placeholder="John Doe"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="add-business-name">Business Name</Label>
              <Input
                id="add-business-name"
                value={formData.business_name}
                onChange={(e) => setFormData({...formData, business_name: e.target.value})}
                placeholder="Company Name"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="add-business-phone">Phone Number</Label>
              <Input
                id="add-business-phone"
                type="tel"
                value={formData.business_phone}
                onChange={(e) => setFormData({...formData, business_phone: e.target.value})}
                placeholder="+1234567890"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="add-business-email">Business Email</Label>
              <Input
                id="add-business-email"
                type="email"
                value={formData.business_email}
                onChange={(e) => setFormData({...formData, business_email: e.target.value})}
                placeholder="business@example.com"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="add-plan">Subscription Plan</Label>
              <Select 
                value={formData.plan_id || ''} 
                onValueChange={(value) => setFormData({...formData, plan_id: value || undefined})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select plan (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__no_plan__">No Plan (Trial)</SelectItem>
                  {plans.map((plan) => (
                    <SelectItem key={plan.id} value={plan.id}>
                      {plan.name} - ${plan.price_monthly}/month
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="add-role">User Role</Label>
              <Select 
                value={formData.role || 'user'} 
                onValueChange={(value) => setFormData({...formData, role: value})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select user role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="business_owner">Business Owner</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create User'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={(open) => {
        setIsEditDialogOpen(open);
        if (!open) {
          setSelectedUser(null);
          resetForm();
        }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5" />
              Edit User
            </DialogTitle>
            <DialogDescription>
              Update user information and subscription details.
            </DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <form onSubmit={handleEditUser} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email *</Label>
                <Input
                  id="edit-email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder="user@example.com"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-display-name">Display Name</Label>
                <Input
                  id="edit-display-name"
                  value={formData.display_name}
                  onChange={(e) => setFormData({...formData, display_name: e.target.value})}
                  placeholder="John Doe"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-business-name">Business Name</Label>
                <Input
                  id="edit-business-name"
                  value={formData.business_name}
                  onChange={(e) => setFormData({...formData, business_name: e.target.value})}
                  placeholder="Company Name"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-business-phone">Phone Number</Label>
                <Input
                  id="edit-business-phone"
                  type="tel"
                  value={formData.business_phone}
                  onChange={(e) => setFormData({...formData, business_phone: e.target.value})}
                  placeholder="+1234567890"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-business-email">Business Email</Label>
                <Input
                  id="edit-business-email"
                  type="email"
                  value={formData.business_email}
                  onChange={(e) => setFormData({...formData, business_email: e.target.value})}
                  placeholder="business@example.com"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-plan">Subscription Plan</Label>
                <Select 
                  value={formData.plan_id || ''} 
                  onValueChange={(value) => setFormData({...formData, plan_id: value || undefined})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select plan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__no_plan__">No Plan (Trial)</SelectItem>
                    {plans.map((plan) => (
                      <SelectItem key={plan.id} value={plan.id}>
                        {plan.name} - ${plan.price_monthly}/month
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-role">User Role</Label>
                <Select 
                  value={formData.role || 'user'} 
                  onValueChange={(value) => setFormData({...formData, role: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select user role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="business_owner">Business Owner</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    'Update User'
                  )}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete User Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={(open) => {
        setIsDeleteDialogOpen(open);
        if (!open) {
          setSelectedUser(null);
        }
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the user account and all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteUser} 
              className="bg-destructive hover:bg-destructive/90"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete User'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default UserManagement;