import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Plus, Edit, Trash2, Save, X } from 'lucide-react';

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price_monthly: number;
  price_yearly: number;
  max_wheels: number;
  max_rewards_per_wheel: number;
  max_spins_per_month: number;
  team_members_allowed: number;
  membership_duration_days: number;
  analytics_enabled: boolean;
  custom_branding: boolean;
  priority_support: boolean;
  active: boolean;
  features: any; // Changed from string[] to any to handle JSON
}

const AdminPlanManagement = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const emptyPlan: Omit<SubscriptionPlan, 'id'> = {
    name: '',
    description: '',
    price_monthly: 0,
    price_yearly: 0,
    max_wheels: 1,
    max_rewards_per_wheel: 5,
    max_spins_per_month: 100,
    team_members_allowed: 1,
    membership_duration_days: 30,
    analytics_enabled: false,
    custom_branding: false,
    priority_support: false,
    active: true,
    features: null,
  };

  useEffect(() => {
    fetchPlans();
  }, []);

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
    }
  };

  const savePlan = async (planData: Omit<SubscriptionPlan, 'id'> | SubscriptionPlan) => {
    setLoading(true);
    try {
      if ('id' in planData) {
        // Update existing plan
        const { error } = await supabase
          .from('subscription_plans')
          .update(planData)
          .eq('id', planData.id);

        if (error) throw error;
      } else {
        // Create new plan
        const { error } = await supabase
          .from('subscription_plans')
          .insert(planData);

        if (error) throw error;
      }

      await fetchPlans();
      setEditingPlan(null);
      setIsCreating(false);

      toast({
        title: "Success",
        description: `Plan ${('id' in planData) ? 'updated' : 'created'} successfully.`,
      });
    } catch (error) {
      console.error('Error saving plan:', error);
      toast({
        title: "Error",
        description: "Failed to save plan.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const deletePlan = async (planId: string) => {
    if (!confirm('Are you sure you want to delete this plan?')) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('subscription_plans')
        .delete()
        .eq('id', planId);

      if (error) throw error;

      await fetchPlans();
      toast({
        title: "Success",
        description: "Plan deleted successfully.",
      });
    } catch (error) {
      console.error('Error deleting plan:', error);
      toast({
        title: "Error",
        description: "Failed to delete plan.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const PlanForm = ({ plan, onSave, onCancel }: {
    plan: SubscriptionPlan | Omit<SubscriptionPlan, 'id'>;
    onSave: (plan: SubscriptionPlan | Omit<SubscriptionPlan, 'id'>) => void;
    onCancel: () => void;
  }) => {
    const [formData, setFormData] = useState(plan);

    return (
      <Card>
        <CardHeader>
          <CardTitle>
            {'id' in plan ? 'Edit Plan' : 'Create New Plan'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Plan Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Starter, Pro, Enterprise"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price_monthly">Monthly Price ($)</Label>
              <Input
                id="price_monthly"
                type="number"
                step="0.01"
                value={formData.price_monthly}
                onChange={(e) => setFormData({ ...formData, price_monthly: parseFloat(e.target.value) || 0 })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price_yearly">Yearly Price ($)</Label>
              <Input
                id="price_yearly"
                type="number"
                step="0.01"
                value={formData.price_yearly || 0}
                onChange={(e) => setFormData({ ...formData, price_yearly: parseFloat(e.target.value) || 0 })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="membership_duration_days">Duration (Days)</Label>
              <Input
                id="membership_duration_days"
                type="number"
                value={formData.membership_duration_days}
                onChange={(e) => setFormData({ ...formData, membership_duration_days: parseInt(e.target.value) || 30 })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="max_wheels">Max Wheels</Label>
              <Input
                id="max_wheels"
                type="number"
                value={formData.max_wheels}
                onChange={(e) => setFormData({ ...formData, max_wheels: parseInt(e.target.value) || 1 })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="max_rewards_per_wheel">Max Rewards per Wheel</Label>
              <Input
                id="max_rewards_per_wheel"
                type="number"
                value={formData.max_rewards_per_wheel}
                onChange={(e) => setFormData({ ...formData, max_rewards_per_wheel: parseInt(e.target.value) || 5 })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="max_spins_per_month">Max Spins per Month</Label>
              <Input
                id="max_spins_per_month"
                type="number"
                value={formData.max_spins_per_month}
                onChange={(e) => setFormData({ ...formData, max_spins_per_month: parseInt(e.target.value) || 100 })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="team_members_allowed">Team Members Allowed</Label>
              <Input
                id="team_members_allowed"
                type="number"
                value={formData.team_members_allowed}
                onChange={(e) => setFormData({ ...formData, team_members_allowed: parseInt(e.target.value) || 1 })}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Plan description..."
              rows={3}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center justify-between">
              <Label>Analytics Enabled</Label>
              <Switch
                checked={formData.analytics_enabled}
                onCheckedChange={(checked) => setFormData({ ...formData, analytics_enabled: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>Custom Branding</Label>
              <Switch
                checked={formData.custom_branding}
                onCheckedChange={(checked) => setFormData({ ...formData, custom_branding: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>Priority Support</Label>
              <Switch
                checked={formData.priority_support}
                onCheckedChange={(checked) => setFormData({ ...formData, priority_support: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>Active</Label>
              <Switch
                checked={formData.active}
                onCheckedChange={(checked) => setFormData({ ...formData, active: checked })}
              />
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button onClick={() => onSave(formData)} disabled={loading}>
              <Save className="h-4 w-4 mr-2" />
              {loading ? "Saving..." : "Save Plan"}
            </Button>
            <Button variant="outline" onClick={onCancel}>
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Plan Management</h1>
          <p className="text-muted-foreground">Manage subscription plans and pricing</p>
        </div>
        <Button onClick={() => setIsCreating(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create Plan
        </Button>
      </div>

      {isCreating && (
        <PlanForm
          plan={emptyPlan}
          onSave={(plan) => savePlan(plan)}
          onCancel={() => setIsCreating(false)}
        />
      )}

      {editingPlan && (
        <PlanForm
          plan={editingPlan}
          onSave={(plan) => savePlan(plan)}
          onCancel={() => setEditingPlan(null)}
        />
      )}

      <div className="grid gap-4">
        {plans.map((plan) => (
          <Card key={plan.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    {plan.name}
                    <Badge variant={plan.active ? "default" : "secondary"}>
                      {plan.active ? "Active" : "Inactive"}
                    </Badge>
                  </CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingPlan(plan)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deletePlan(plan.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-4">
                <div>
                  <p className="text-sm font-medium">Pricing</p>
                  <p className="text-sm text-muted-foreground">
                    ${plan.price_monthly}/month
                    {plan.price_yearly && ` • $${plan.price_yearly}/year`}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium">Duration</p>
                  <p className="text-sm text-muted-foreground">{plan.membership_duration_days} days</p>
                </div>
                <div>
                  <p className="text-sm font-medium">Limits</p>
                  <p className="text-sm text-muted-foreground">
                    {plan.max_wheels} wheels • {plan.max_spins_per_month} spins/month
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium">Features</p>
                  <div className="flex gap-1 flex-wrap">
                    {plan.analytics_enabled && <Badge variant="secondary" className="text-xs">Analytics</Badge>}
                    {plan.custom_branding && <Badge variant="secondary" className="text-xs">Branding</Badge>}
                    {plan.priority_support && <Badge variant="secondary" className="text-xs">Support</Badge>}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default AdminPlanManagement;