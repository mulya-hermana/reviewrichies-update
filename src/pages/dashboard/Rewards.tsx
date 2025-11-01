import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, Gift, Percent, Star } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface Reward {
  id: string;
  title: string;
  description: string;
  type: 'discount' | 'freebie' | 'points';
  value: string;
  probability: number;
  is_active: boolean;
  color: string;
  wheel_id: string;
}

interface Wheel {
  id: string;
  name: string;
}

const Rewards = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [wheels, setWheels] = useState<Wheel[]>([]);
  const [selectedWheelId, setSelectedWheelId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [isAddingReward, setIsAddingReward] = useState(false);
  const [editingReward, setEditingReward] = useState<Reward | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'discount' as 'discount' | 'freebie' | 'points',
    value: '',
    probability: 10,
    is_active: true,
    color: '#3B82F6'
  });

  useEffect(() => {
    if (user) {
      fetchWheels();
    }
  }, [user]);

  useEffect(() => {
    if (selectedWheelId) {
      fetchRewards();
    }
  }, [selectedWheelId]);

  const fetchWheels = async () => {
    try {
      const { data, error } = await supabase
        .from('wheels')
        .select('id, name')
        .eq('user_id', user?.id)
        .eq('is_active', true);

      if (error) throw error;
      setWheels(data || []);
      
      if (data && data.length > 0) {
        setSelectedWheelId(data[0].id);
      }
    } catch (error) {
      console.error('Error fetching wheels:', error);
      toast({
        title: "Error",
        description: "Failed to load wheels.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchRewards = async () => {
    if (!selectedWheelId) return;
    
    try {
      const { data, error } = await supabase
        .from('rewards')
        .select('*')
        .eq('wheel_id', selectedWheelId);

      if (error) throw error;
      setRewards((data || []).map(reward => ({
        ...reward,
        type: reward.type as 'discount' | 'freebie' | 'points'
      })));
    } catch (error) {
      console.error('Error fetching rewards:', error);
      toast({
        title: "Error",
        description: "Failed to load rewards.",
        variant: "destructive",
      });
    }
  };

  const totalProbability = rewards.reduce((sum, reward) => sum + reward.probability, 0);

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      type: 'discount',
      value: '',
      probability: 10,
      is_active: true,
      color: '#3B82F6'
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.value.trim()) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    if (!selectedWheelId) {
      toast({
        title: "Error",
        description: "Please select a wheel first.",
        variant: "destructive",
      });
      return;
    }

    const newProbability = editingReward 
      ? totalProbability - editingReward.probability + formData.probability
      : totalProbability + formData.probability;

    if (newProbability > 100) {
      toast({
        title: "Error",
        description: "Total probability cannot exceed 100%.",
        variant: "destructive",
      });
      return;
    }

    try {
      if (editingReward) {
        const { error } = await supabase
          .from('rewards')
          .update({
            ...formData,
            wheel_id: selectedWheelId
          })
          .eq('id', editingReward.id);

        if (error) throw error;
        
        toast({
          title: "Success",
          description: "Reward updated successfully.",
        });
      } else {
        const { error } = await supabase
          .from('rewards')
          .insert({
            ...formData,
            wheel_id: selectedWheelId
          });

        if (error) throw error;
        
        toast({
          title: "Success",
          description: "Reward added successfully.",
        });
      }

      setIsAddingReward(false);
      setEditingReward(null);
      resetForm();
      fetchRewards();
    } catch (error) {
      console.error('Error saving reward:', error);
      toast({
        title: "Error",
        description: "Failed to save reward. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (reward: Reward) => {
    setFormData({
      title: reward.title,
      description: reward.description || '',
      type: reward.type,
      value: reward.value,
      probability: reward.probability,
      is_active: reward.is_active,
      color: reward.color
    });
    setEditingReward(reward);
    setIsAddingReward(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this reward?')) return;

    try {
      const { error } = await supabase
        .from('rewards')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Reward deleted successfully.",
      });
      
      fetchRewards();
    } catch (error) {
      console.error('Error deleting reward:', error);
      toast({
        title: "Error",
        description: "Failed to delete reward.",
        variant: "destructive",
      });
    }
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('rewards')
        .update({ is_active: !currentStatus })
        .eq('id', id);

      if (error) throw error;
      
      fetchRewards();
    } catch (error) {
      console.error('Error updating reward status:', error);
      toast({
        title: "Error",
        description: "Failed to update reward status.",
        variant: "destructive",
      });
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'discount':
        return <Percent className="h-4 w-4" />;
      case 'points':
        return <Star className="h-4 w-4" />;
      default:
        return <Gift className="h-4 w-4" />;
    }
  };

  const predefinedColors = [
    '#3B82F6', '#10B981', '#F59E0B', '#EF4444', 
    '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-pulse">Loading rewards...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Rewards Management</h1>
          <p className="text-muted-foreground">Create and manage your wheel rewards</p>
        </div>
        <Dialog open={isAddingReward} onOpenChange={setIsAddingReward}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); setEditingReward(null); }} disabled={!selectedWheelId}>
              <Plus className="mr-2 h-4 w-4" />
              Add Reward
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingReward ? 'Edit Reward' : 'Add New Reward'}
              </DialogTitle>
              <DialogDescription>
                Configure your reward details and probability
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Reward Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., 10% Discount"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Description of the reward"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="type">Reward Type</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value: 'discount' | 'freebie' | 'points') => 
                    setFormData({ ...formData, type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="discount">Discount</SelectItem>
                    <SelectItem value="freebie">Freebie</SelectItem>
                    <SelectItem value="points">Points</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="value">Value</Label>
                <Input
                  id="value"
                  value={formData.value}
                  onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                  placeholder={
                    formData.type === 'discount' ? '10%' :
                    formData.type === 'points' ? '50' : 'Free item'
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="probability">
                  Probability ({formData.probability}%) 
                  <span className="text-muted-foreground ml-2">
                    Total: {editingReward 
                      ? totalProbability - editingReward.probability + formData.probability
                      : totalProbability + formData.probability
                    }%
                  </span>
                </Label>
                <Input
                  id="probability"
                  type="number"
                  min="1"
                  max="100"
                  value={formData.probability}
                  onChange={(e) => setFormData({ ...formData, probability: parseInt(e.target.value) || 0 })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Color</Label>
                <div className="flex gap-2 flex-wrap">
                  {predefinedColors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={`w-8 h-8 rounded-full border-2 ${
                        formData.color === color ? 'border-foreground' : 'border-border'
                      }`}
                      style={{ backgroundColor: color }}
                      onClick={() => setFormData({ ...formData, color })}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                />
                <Label htmlFor="active">Active</Label>
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1">
                  {editingReward ? 'Update Reward' : 'Add Reward'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsAddingReward(false);
                    resetForm();
                    setEditingReward(null);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Wheel Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Select Wheel</CardTitle>
          <CardDescription>Choose which wheel to manage rewards for</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={selectedWheelId} onValueChange={setSelectedWheelId}>
            <SelectTrigger className="max-w-md">
              <SelectValue placeholder="Select a wheel" />
            </SelectTrigger>
            <SelectContent>
              {wheels.map((wheel) => (
                <SelectItem key={wheel.id} value={wheel.id}>
                  {wheel.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Probability Warning */}
      {selectedWheelId && totalProbability !== 100 && (
        <Card className="border-warning bg-warning/10">
          <CardContent className="pt-6">
            <p className="text-warning-foreground">
              ⚠️ Total probability is {totalProbability}%. It should equal 100% for optimal results.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Rewards List */}
      {selectedWheelId && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rewards.map((reward) => (
            <Card key={reward.id} className={`relative ${!reward.is_active ? 'opacity-60' : ''}`}>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: reward.color }}
                  />
                  {getTypeIcon(reward.type)}
                  {reward.title}
                </CardTitle>
                <CardDescription>
                  Type: {reward.type} • {reward.probability}% chance
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-3">
                  <div className="text-2xl font-bold text-center py-2 rounded-lg bg-muted">
                    {reward.value}
                  </div>
                  
                  {reward.description && (
                    <p className="text-sm text-muted-foreground">
                      {reward.description}
                    </p>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <Switch
                      checked={reward.is_active}
                      onCheckedChange={() => handleToggleActive(reward.id, reward.is_active)}
                    />
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(reward)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(reward.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {selectedWheelId && rewards.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Gift className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No rewards yet</h3>
            <p className="text-muted-foreground text-center mb-4">
              Create your first reward to get started with your fortune wheel.
            </p>
            <Button onClick={() => setIsAddingReward(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Your First Reward
            </Button>
          </CardContent>
        </Card>
      )}

      {!selectedWheelId && wheels.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Gift className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No wheels found</h3>
            <p className="text-muted-foreground text-center mb-4">
              You need to create a wheel first before adding rewards.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Rewards;