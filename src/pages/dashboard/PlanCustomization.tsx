import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Plus, Edit, Trash2, Save, X } from 'lucide-react';

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price_monthly: number;
  price_yearly: number | null;
  max_spins_per_month: number;
  max_wheels: number;
  max_rewards_per_wheel: number;
  analytics_enabled: boolean;
  team_members_allowed: number;
  custom_branding: boolean;
  priority_support: boolean;
  active: boolean;
  features: any; // Use any for Json type
  membership_duration_days?: number;
}

const PlanCustomization = () => {
  const { userRole } = useAuth();
  const { toast } = useToast();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newPlan, setNewPlan] = useState<Partial<SubscriptionPlan>>({
    name: '',
    description: '',
    price_monthly: 0,
    price_yearly: 0,
    max_spins_per_month: 100,
    max_wheels: 1,
    max_rewards_per_wheel: 5,
    analytics_enabled: false,
    team_members_allowed: 1,
    custom_branding: false,
    priority_support: false,
    active: true,
    features: []
  });

  useEffect(() => {
    if (userRole === 'admin') {
      fetchPlans();
    }
  }, [userRole]);

  const fetchPlans = async () => {
    try {
      const { data, error } = await supabase
        .from('subscription_plans')
        .select('*')
        .order('price_monthly', { ascending: true });

      if (error) throw error;
      setPlans(data || []);
    } catch (error) {
      console.error('Error fetching plans:', error);
      toast({
        title: "Error",
        description: "Failed to load subscription plans.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const savePlan = async (plan: Partial<SubscriptionPlan>, isEdit = false) => {
    try {
      if (isEdit && editingPlan) {
        const { error } = await supabase
          .from('subscription_plans')
          .update(plan)
          .eq('id', editingPlan.id);

        if (error) throw error;
        toast({
          title: "Plan Updated",
          description: "Subscription plan has been updated successfully.",
        });
      } else {
        const planData = {
          name: plan.name,
          description: plan.description,
          price_monthly: plan.price_monthly,
          price_yearly: plan.price_yearly,
          max_spins_per_month: plan.max_spins_per_month,
          max_wheels: plan.max_wheels,
          max_rewards_per_wheel: plan.max_rewards_per_wheel,
          analytics_enabled: plan.analytics_enabled,
          team_members_allowed: plan.team_members_allowed,
          custom_branding: plan.custom_branding,
          priority_support: plan.priority_support,
          active: plan.active,
          features: plan.features || []
        };
        
        const { error } = await supabase
          .from('subscription_plans')
          .insert([planData]);

        if (error) throw error;
        toast({
          title: "Plan Created",
          description: "New subscription plan has been created successfully.",
        });
      }

      setEditingPlan(null);
      setShowCreateDialog(false);
      setNewPlan({
        name: '',
        description: '',
        price_monthly: 0,
        price_yearly: 0,
        max_spins_per_month: 100,
        max_wheels: 1,
        max_rewards_per_wheel: 5,
        analytics_enabled: false,
        team_members_allowed: 1,
        custom_branding: false,
        priority_support: false,
        active: true,
        features: []
      });
      fetchPlans();
    } catch (error) {
      console.error('Error saving plan:', error);
      toast({
        title: "Error",
        description: "Failed to save subscription plan.",
        variant: "destructive",
      });
    }
  };

  const deletePlan = async (planId: string) => {
    try {
      const { error } = await supabase
        .from('subscription_plans')
        .delete()
        .eq('id', planId);

      if (error) throw error;
      toast({
        title: "Plan Deleted",
        description: "Subscription plan has been deleted successfully.",
      });
      fetchPlans();
    } catch (error) {
      console.error('Error deleting plan:', error);
      toast({
        title: "Error",
        description: "Failed to delete subscription plan.",
        variant: "destructive",
      });
    }
  };

  const togglePlanStatus = async (planId: string, active: boolean) => {
    try {
      const { error } = await supabase
        .from('subscription_plans')
        .update({ active })
        .eq('id', planId);

      if (error) throw error;
      toast({
        title: `Plan ${active ? 'Activated' : 'Deactivated'}`,
        description: `Subscription plan has been ${active ? 'activated' : 'deactivated'}.`,
      });
      fetchPlans();
    } catch (error) {
      console.error('Error updating plan status:', error);
      toast({
        title: "Error",
        description: "Failed to update plan status.",
        variant: "destructive",
      });
    }
  };

  if (userRole !== 'admin') {
    return (
      <div className="text-center py-8">
        <h3 className="text-lg font-medium text-destructive">Access Denied</h3>
        <p className="text-muted-foreground mt-2">You don't have permission to access this page.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-pulse">Loading plans...</div>
      </div>
    );
  }

  const PlanForm = ({ plan, onSave, onCancel, isEdit = false }: any) => (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Plan Name *</Label>
          <Input
            id="name"
            value={plan.name}
            onChange={(e) => isEdit 
              ? setEditingPlan({ ...editingPlan!, name: e.target.value })
              : setNewPlan({ ...newPlan, name: e.target.value })
            }
            placeholder="Basic Plan"
            required
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="price_monthly">Monthly Price ($) *</Label>
          <Input
            id="price_monthly"
            type="number"
            min="0"
            step="0.01"
            value={plan.price_monthly}
            onChange={(e) => isEdit
              ? setEditingPlan({ ...editingPlan!, price_monthly: parseFloat(e.target.value) || 0 })
              : setNewPlan({ ...newPlan, price_monthly: parseFloat(e.target.value) || 0 })
            }
            placeholder="9.99"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={plan.description}
          onChange={(e) => isEdit
            ? setEditingPlan({ ...editingPlan!, description: e.target.value })
            : setNewPlan({ ...newPlan, description: e.target.value })
          }
          placeholder="Plan description..."
          rows={3}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="price_yearly">Yearly Price ($)</Label>
          <Input
            id="price_yearly"
            type="number"
            min="0"
            step="0.01"
            value={plan.price_yearly || ''}
            onChange={(e) => isEdit
              ? setEditingPlan({ ...editingPlan!, price_yearly: parseFloat(e.target.value) || null })
              : setNewPlan({ ...newPlan, price_yearly: parseFloat(e.target.value) || null })
            }
            placeholder="99.99"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="max_spins">Max Spins/Month</Label>
          <Input
            id="max_spins"
            type="number"
            min="-1"
            value={plan.max_spins_per_month}
            onChange={(e) => isEdit
              ? setEditingPlan({ ...editingPlan!, max_spins_per_month: parseInt(e.target.value) || 0 })
              : setNewPlan({ ...newPlan, max_spins_per_month: parseInt(e.target.value) || 0 })
            }
            placeholder="100"
          />
          <p className="text-xs text-muted-foreground">Use -1 for unlimited</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="max_wheels">Max Wheels</Label>
          <Input
            id="max_wheels"
            type="number"
            min="1"
            value={plan.max_wheels}
            onChange={(e) => isEdit
              ? setEditingPlan({ ...editingPlan!, max_wheels: parseInt(e.target.value) || 1 })
              : setNewPlan({ ...newPlan, max_wheels: parseInt(e.target.value) || 1 })
            }
            placeholder="1"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="max_rewards">Max Rewards per Wheel</Label>
          <Input
            id="max_rewards"
            type="number"
            min="1"
            value={plan.max_rewards_per_wheel}
            onChange={(e) => isEdit
              ? setEditingPlan({ ...editingPlan!, max_rewards_per_wheel: parseInt(e.target.value) || 5 })
              : setNewPlan({ ...newPlan, max_rewards_per_wheel: parseInt(e.target.value) || 5 })
            }
            placeholder="5"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="team_members">Team Members Allowed</Label>
          <Input
            id="team_members"
            type="number"
            min="1"
            value={plan.team_members_allowed}
            onChange={(e) => isEdit
              ? setEditingPlan({ ...editingPlan!, team_members_allowed: parseInt(e.target.value) || 1 })
              : setNewPlan({ ...newPlan, team_members_allowed: parseInt(e.target.value) || 1 })
            }
            placeholder="1"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="membership_duration">Membership Duration (Days)</Label>
        <Input
          id="membership_duration"
          type="number"
          min="1"
          value={plan.membership_duration_days || 30}
          onChange={(e) => isEdit
            ? setEditingPlan({ ...editingPlan!, membership_duration_days: parseInt(e.target.value) || 30 })
            : setNewPlan({ ...newPlan, membership_duration_days: parseInt(e.target.value) || 30 })
          }
          placeholder="30"
        />
        <p className="text-xs text-muted-foreground">How long the membership lasts in days</p>
      </div>

      <div className="space-y-4">
        <Label>Features</Label>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Analytics Enabled</p>
              <p className="text-sm text-muted-foreground">Access to detailed analytics</p>
            </div>
            <Switch
              checked={plan.analytics_enabled}
              onCheckedChange={(checked) => isEdit
                ? setEditingPlan({ ...editingPlan!, analytics_enabled: checked })
                : setNewPlan({ ...newPlan, analytics_enabled: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Custom Branding</p>
              <p className="text-sm text-muted-foreground">Remove branding and customize appearance</p>
            </div>
            <Switch
              checked={plan.custom_branding}
              onCheckedChange={(checked) => isEdit
                ? setEditingPlan({ ...editingPlan!, custom_branding: checked })
                : setNewPlan({ ...newPlan, custom_branding: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Priority Support</p>
              <p className="text-sm text-muted-foreground">24/7 priority customer support</p>
            </div>
            <Switch
              checked={plan.priority_support}
              onCheckedChange={(checked) => isEdit
                ? setEditingPlan({ ...editingPlan!, priority_support: checked })
                : setNewPlan({ ...newPlan, priority_support: checked })
              }
            />
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <Button onClick={() => onSave(plan, isEdit)} className="flex-1">
          <Save className="mr-2 h-4 w-4" />
          {isEdit ? 'Update Plan' : 'Create Plan'}
        </Button>
        <Button variant="outline" onClick={onCancel}>
          <X className="mr-2 h-4 w-4" />
          Cancel
        </Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Plan Customization</h1>
          <p className="text-muted-foreground">Create and manage subscription plans</p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Plan
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Plan</DialogTitle>
            </DialogHeader>
            <PlanForm 
              plan={newPlan}
              onSave={savePlan}
              onCancel={() => setShowCreateDialog(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => (
          <Card key={plan.id} className={`relative ${!plan.active ? 'opacity-60' : ''}`}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{plan.name}</CardTitle>
                <Badge variant={plan.active ? 'default' : 'secondary'}>
                  {plan.active ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <CardDescription>{plan.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-3xl font-bold">${plan.price_monthly}</div>
                <div className="text-sm text-muted-foreground">per month</div>
                {plan.price_yearly && (
                  <div className="text-sm text-muted-foreground">
                    ${plan.price_yearly}/year (Save ${((plan.price_monthly * 12) - plan.price_yearly).toFixed(2)})
                  </div>
                )}
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Max Spins:</span>
                  <span>{plan.max_spins_per_month === -1 ? 'Unlimited' : plan.max_spins_per_month}</span>
                </div>
                <div className="flex justify-between">
                  <span>Max Wheels:</span>
                  <span>{plan.max_wheels}</span>
                </div>
                <div className="flex justify-between">
                  <span>Team Members:</span>
                  <span>{plan.team_members_allowed}</span>
                </div>
              </div>

              <div className="space-y-1">
                {plan.analytics_enabled && (
                  <Badge variant="outline" className="mr-1 mb-1">Analytics</Badge>
                )}
                {plan.custom_branding && (
                  <Badge variant="outline" className="mr-1 mb-1">Custom Branding</Badge>
                )}
                {plan.priority_support && (
                  <Badge variant="outline" className="mr-1 mb-1">Priority Support</Badge>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingPlan(plan)}
                  className="flex-1"
                >
                  <Edit className="mr-1 h-3 w-3" />
                  Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => togglePlanStatus(plan.id, !plan.active)}
                  className="flex-1"
                >
                  {plan.active ? 'Deactivate' : 'Activate'}
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    if (confirm('Are you sure you want to delete this plan?')) {
                      deletePlan(plan.id);
                    }
                  }}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit Plan Dialog */}
      <Dialog open={!!editingPlan} onOpenChange={() => setEditingPlan(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Plan: {editingPlan?.name}</DialogTitle>
          </DialogHeader>
          {editingPlan && (
            <PlanForm
              plan={editingPlan}
              onSave={savePlan}
              onCancel={() => setEditingPlan(null)}
              isEdit={true}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PlanCustomization;