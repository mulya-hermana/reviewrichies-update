import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { UserPlus } from 'lucide-react';

export const CreateAdminButton = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const createAdminUser = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-admin-user', {
        body: {
          email: 'hermanamulya0@gmail.com',
          password: 'Admin123@',
          display_name: 'Admin User',
          role: 'admin'
        }
      });

      if (error) throw error;

      toast({
        title: "Admin Created",
        description: "Admin user has been created successfully with email: hermanamulya0@gmail.com",
      });
    } catch (error: any) {
      console.error('Error creating admin:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create admin user",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button onClick={createAdminUser} disabled={loading} variant="outline">
      <UserPlus className="mr-2 h-4 w-4" />
      {loading ? 'Creating Admin...' : 'Create Admin User'}
    </Button>
  );
};