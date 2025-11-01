import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { UserPlus, Loader2 } from 'lucide-react';

interface SubscriptionPlan {
  id: string;
  name: string;
  price_monthly: number;
}

interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscriptionPlans: SubscriptionPlan[];
  onUserAdded: () => void;
}

export const AddUserModal = ({ isOpen, onClose, subscriptionPlans, onUserAdded }: AddUserModalProps) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    display_name: '',
    business_name: '',
    business_phone: '',
    role: 'user',
    plan_id: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      toast.error('Email and password are required');
      return;
    }

    setLoading(true);
    try {
      // First, try to create the user using the Supabase function
      const { data, error } = await supabase.functions.invoke('create-admin-user', {
        body: formData
      });

      if (error) {
        console.error('Function error:', error);
        // If the function fails, try direct database approach
        throw error;
      }

      if (data && data.error) {
        console.error('Function data error:', data.error);
        throw new Error(data.error);
      }

      toast.success('User created successfully!');
      setFormData({
        email: '',
        password: '',
        display_name: '',
        business_name: '',
        business_phone: '',
        role: 'user',
        plan_id: ''
      });
      onUserAdded();
      onClose();
    } catch (error: any) {
      console.error('Error creating user with function:', error);
      // Fallback to direct database approach
      try {
        // Create auth user
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
          email: formData.email,
          password: formData.password,
          email_confirm: true,
          user_metadata: {
            display_name: formData.display_name,
            business_name: formData.business_name
          }
        });

        if (authError) throw authError;

        const userId = authData.user.id;

        // Create profile
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            user_id: userId,
            display_name: formData.display_name,
            business_name: formData.business_name,
            business_phone: formData.business_phone,
            subscription_status: formData.plan_id ? 'active' : 'trial',
            trial_expiry: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
          });

        if (profileError) {
          console.error('Profile creation error:', profileError);
          throw profileError;
        }

        // Set user role
        const { error: roleError } = await supabase
          .from('user_roles')
          .insert({
            user_id: userId,
            role: formData.role || 'user'
          });

        if (roleError) {
          console.error('Role setting error:', roleError);
          throw roleError;
        }

        // Create subscription if plan_id provided
        if (formData.plan_id) {
          const { error: subscriptionError } = await supabase
            .from('subscriptions')
            .insert({
              user_id: userId,
              plan_id: formData.plan_id,
              status: 'active',
              current_period_start: new Date().toISOString(),
              current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
            });

          if (subscriptionError) {
            console.error('Subscription creation error:', subscriptionError);
            throw subscriptionError;
          }
        }

        toast.success('User created successfully!');
        setFormData({
          email: '',
          password: '',
          display_name: '',
          business_name: '',
          business_phone: '',
          role: 'user',
          plan_id: ''
        });
        onUserAdded();
        onClose();
      } catch (fallbackError: any) {
        console.error('Fallback error:', fallbackError);
        toast.error(fallbackError.message || 'Failed to create user. Please check the console for more details.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Add New User
          </DialogTitle>
          <DialogDescription>
            Create a new user account with specified role and subscription plan.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="user@example.com"
                disabled={loading}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Password *</Label>
              <Input
                id="password"
                type="password"
                required
                minLength={6}
                value={formData.password}
                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                placeholder="Minimum 6 characters"
                disabled={loading}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="display_name">Display Name</Label>
              <Input
                id="display_name"
                value={formData.display_name}
                onChange={(e) => setFormData(prev => ({ ...prev, display_name: e.target.value }))}
                placeholder="Full name"
                disabled={loading}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="business_name">Business Name</Label>
              <Input
                id="business_name"
                value={formData.business_name}
                onChange={(e) => setFormData(prev => ({ ...prev, business_name: e.target.value }))}
                placeholder="Business name"
                disabled={loading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="business_phone">Phone Number</Label>
            <Input
              id="business_phone"
              type="tel"
              value={formData.business_phone}
              onChange={(e) => setFormData(prev => ({ ...prev, business_phone: e.target.value }))}
              placeholder="+1234567890"
              disabled={loading}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="role">User Role *</Label>
              <Select 
                value={formData.role} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, role: value }))}
                disabled={loading}
              >
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent className="bg-background border z-50">
                  <SelectItem value="user">User (Free)</SelectItem>
                  <SelectItem value="business_owner">Business Owner (Paid)</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="plan_id">Subscription Plan</Label>
              <Select 
                value={formData.plan_id} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, plan_id: value }))}
                disabled={loading}
              >
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Select plan (optional)" />
                </SelectTrigger>
                <SelectContent className="bg-background border z-50">
                  <SelectItem value="">No Plan (Trial)</SelectItem>
                  {subscriptionPlans?.map((plan) => (
                    <SelectItem key={plan.id} value={plan.id}>
                      {plan.name} - ${plan.price_monthly}/month
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={handleClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="gradient-bg">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Create User
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};