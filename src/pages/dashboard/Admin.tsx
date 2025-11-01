

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { Shield, Users, CreditCard, Settings, Activity, BarChart3, X, Edit, Trash2, UserPlus, Upload, CheckCircle, AlertTriangle, TrendingUp, Zap, ShoppingCart, Plus, Eye } from "lucide-react";
import { AddUserModal } from "@/components/AddUserModal";
import { useNavigate, Outlet, useLocation } from 'react-router-dom';
import UserManagement from "./admin/UserManagement";
import AdminDashboard from "./AdminDashboard";

interface UserProfile {
  user_id: string;
  email: string;
  display_name: string;
  business_name: string;
  subscription_status: string;
  trial_expiry: string;
  created_at: string;
  business_email: string;
  business_phone: string;
  business_address: string;
  location: string;
}

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price_monthly: number;
  price_yearly: number;
  max_spins_per_month: number;
  max_wheels: number;
  team_members_allowed: number;
  analytics_enabled: boolean;
  custom_branding: boolean;
  priority_support: boolean;
  active: boolean;
}

interface UserStatistics {
  user_id: string;
  total_spins: number;
  total_emails_collected: number;
  total_coupons_issued: number;
  total_review_clicks: number;
  total_wheels_created: number;
}

interface AdminSettings {
  setting_key: string;
  setting_value: any;
  description: string;
}

const Admin = () => {
  const { userRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [userStats, setUserStats] = useState<UserStatistics[]>([]);
  const [adminSettings, setAdminSettings] = useState<AdminSettings[]>([]);
  const [subscriptionPlans, setSubscriptionPlans] = useState<SubscriptionPlan[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [paypalSettings, setPaypalSettings] = useState({
    client_id: '',
    client_secret: '',
    environment: 'sandbox',
    enabled: false
  });
  const [xenditSettings, setXenditSettings] = useState({
    secret_key: '',
    public_key: '',
    environment: 'test',
    enabled: false,
    webhook_token: ''
  });
  const [manualTransferSettings, setManualTransferSettings] = useState({
    enabled: false,
    bank_accounts: [],
    instructions: 'Please transfer to the account below and send proof of payment',
    auto_confirm: false
  });
  const [qrisSettings, setQrisSettings] = useState({
    enabled: false,
    qris_image_url: '',
    merchant_name: '',
    account_number: '',
    instructions: 'Scan the QR code below to make payment'
  });
  const [whatsappSettings, setWhatsappSettings] = useState({
    enabled: false,
    phone_number: '',
    message_template: 'Hello, I would like to confirm my payment for order #ORDER_ID#.',
    button_text: 'Contact via WhatsApp'
  });
  const [savingPaypal, setSavingPaypal] = useState(false);
  const [savingXendit, setSavingXendit] = useState(false);
  const [savingManualTransfer, setSavingManualTransfer] = useState(false);
  const [savingQris, setSavingQris] = useState(false);
  const [savingWhatsapp, setSavingWhatsapp] = useState(false);
  const [uploadingQris, setUploadingQris] = useState(false);
  const [showAddUserModal, setShowAddUserModal] = useState(false);

  useEffect(() => {
    if (userRole === 'admin') {
      fetchAdminData();
    }
  }, [userRole]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      
      // Fetch all users (profiles only first)
      console.log('Fetching profiles...');
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select(`
          user_id,
          display_name,
          business_name,
          subscription_status,
          created_at,
          business_phone,
          business_address,
          location,
          business_email
        `)
        .order('created_at', { ascending: false });

      console.log('Profiles result:', { profiles, profilesError });

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
        throw profilesError;
      }

      // Extract user IDs
      const userIds = profiles?.map(p => p.user_id) || [];
      console.log('User IDs:', userIds);

      // Fetch user emails from auth.users (if we have user IDs)
      let usersData = [];
      if (userIds.length > 0) {
        console.log('Fetching user emails from auth schema...');
        // Note: We can't directly query auth.users from the client, so we'll use the existing email field in profiles
        // or fetch user data through a different approach
        
        // For now, let's just use the profile data we have
        usersData = profiles?.map(profile => ({
          user_id: profile.user_id,
          email: profile.business_email || '', // Use business_email from profile
          display_name: profile.display_name || '',
          business_name: profile.business_name || '',
          subscription_status: profile.subscription_status || 'trial',
          trial_expiry: profile.trial_expiry || '',
          created_at: profile.created_at,
          business_phone: profile.business_phone || '',
          business_address: profile.business_address || '',
          location: profile.location || '',
          business_email: profile.business_email || ''
        })) || [];
      } else {
        // Handle case with no profiles
        usersData = profiles?.map(profile => ({
          user_id: profile.user_id,
          email: profile.business_email || '',
          display_name: profile.display_name || '',
          business_name: profile.business_name || '',
          subscription_status: profile.subscription_status || 'trial',
          trial_expiry: profile.trial_expiry || '',
          created_at: profile.created_at,
          business_phone: profile.business_phone || '',
          business_address: profile.business_address || '',
          location: profile.location || '',
          business_email: profile.business_email || ''
        })) || [];
      }

      setUsers(usersData);

      // Fetch user statistics
      console.log('Fetching user statistics...');
      const { data: statsData, error: statsError } = await supabase
        .from('user_statistics')
        .select('*');

      console.log('Stats result:', { statsData, statsError });

      if (statsError) {
        console.error('Error fetching user statistics:', statsError);
        throw statsError;
      }
      setUserStats(statsData || []);

      // Fetch admin settings
      console.log('Fetching admin settings...');
      const { data: settingsData, error: settingsError } = await supabase
        .from('admin_settings')
        .select('*');

      console.log('Settings result:', { settingsData, settingsError });

      if (settingsError) {
        console.error('Error fetching admin settings:', settingsError);
        throw settingsError;
      }
      setAdminSettings(settingsData || []);

      // Fetch subscription plans
      console.log('Fetching subscription plans...');
      const { data: plansData, error: plansError } = await supabase
        .from('subscription_plans')
        .select('id, name, description, price_monthly, price_yearly, max_spins_per_month, max_wheels, team_members_allowed, analytics_enabled, custom_branding, priority_support, active')
        .order('price_monthly', { ascending: true });

      console.log('Plans result:', { plansData, plansError });

      if (plansError) {
        console.error('Error fetching subscription plans:', plansError);
        throw plansError;
      }
      setSubscriptionPlans(plansData || []);

      // Load PayPal settings
      const paypalSetting = settingsData?.find(s => s.setting_key === 'paypal_settings');
      if (paypalSetting && paypalSetting.setting_value) {
        try {
          const paypalData = typeof paypalSetting.setting_value === 'object' 
            ? paypalSetting.setting_value 
            : JSON.parse(String(paypalSetting.setting_value));
          setPaypalSettings(paypalData);
        } catch (e) {
          console.error('Error parsing PayPal settings:', e);
          // Set default values if parsing fails
          setPaypalSettings({
            client_id: '',
            client_secret: '',
            environment: 'sandbox',
            enabled: false
          });
        }
      }

      // Load Xendit settings
      const xenditSetting = settingsData?.find(s => s.setting_key === 'xendit_settings');
      if (xenditSetting && xenditSetting.setting_value) {
        try {
          const xenditData = typeof xenditSetting.setting_value === 'object'
            ? xenditSetting.setting_value
            : JSON.parse(String(xenditSetting.setting_value));
          setXenditSettings(xenditData);
        } catch (e) {
          console.error('Error parsing Xendit settings:', e);
          // Set default values if parsing fails
          setXenditSettings({
            secret_key: '',
            public_key: '',
            environment: 'test',
            enabled: false,
            webhook_token: ''
          });
        }
      }

      // Load Manual Transfer settings
      const manualTransferSetting = settingsData?.find(s => s.setting_key === 'manual_transfer_settings');
      if (manualTransferSetting && manualTransferSetting.setting_value) {
        try {
          const manualTransferData = typeof manualTransferSetting.setting_value === 'object'
            ? manualTransferSetting.setting_value
            : JSON.parse(String(manualTransferSetting.setting_value));
          setManualTransferSettings(manualTransferData);
        } catch (e) {
          console.error('Error parsing Manual Transfer settings:', e);
          // Set default values if parsing fails
          setManualTransferSettings({
            enabled: false,
            bank_accounts: [],
            instructions: 'Please transfer to the account below and send proof of payment',
            auto_confirm: false
          });
        }
      }

      // Load QRIS settings
      const qrisSetting = settingsData?.find(s => s.setting_key === 'qris_settings');
      if (qrisSetting && qrisSetting.setting_value) {
        try {
          const qrisData = typeof qrisSetting.setting_value === 'object'
            ? qrisSetting.setting_value
            : JSON.parse(String(qrisSetting.setting_value));
          setQrisSettings(qrisData);
        } catch (e) {
          console.error('Error parsing QRIS settings:', e);
          // Set default values if parsing fails
          setQrisSettings({
            enabled: false,
            qris_image_url: '',
            merchant_name: '',
            account_number: '',
            instructions: 'Scan the QR code below to make payment'
          });
        }
      }

      // Load WhatsApp settings
      const whatsappSetting = settingsData?.find(s => s.setting_key === 'whatsapp_settings');
      if (whatsappSetting && whatsappSetting.setting_value) {
        try {
          const whatsappData = typeof whatsappSetting.setting_value === 'object'
            ? whatsappSetting.setting_value
            : JSON.parse(String(whatsappSetting.setting_value));
          setWhatsappSettings(whatsappData);
        } catch (e) {
          console.error('Error parsing WhatsApp settings:', e);
          // Set default values if parsing fails
          setWhatsappSettings({
            enabled: false,
            phone_number: '',
            message_template: 'Hello, I would like to confirm my payment for order #ORDER_ID#.',
            button_text: 'Contact via WhatsApp'
          });
        }
      }

    } catch (error) {
      console.error('Error fetching admin data:', error);
      toast.error(`Failed to load admin data: ${error.message || error}`);
    } finally {
      setLoading(false);
    }
  };

  const updatePaypalSettings = async () => {
    setSavingPaypal(true);
    try {
      const { error } = await supabase
        .from('admin_settings')
        .upsert({
          setting_key: 'paypal_settings',
          setting_value: paypalSettings,
          description: 'PayPal payment gateway configuration'
        }, {
          onConflict: 'setting_key'
        });

      if (error) throw error;
      toast.success('PayPal settings updated successfully');
    } catch (error) {
      console.error('Error updating PayPal settings:', error);
      toast.error('Failed to update PayPal settings');
    } finally {
      setSavingPaypal(false);
    }
  };

  const updateXenditSettings = async () => {
    setSavingXendit(true);
    try {
      const { error } = await supabase
        .from('admin_settings')
        .upsert({
          setting_key: 'xendit_settings',
          setting_value: xenditSettings,
          description: 'Xendit payment gateway configuration'
        }, {
          onConflict: 'setting_key'
        });

      if (error) throw error;
      toast.success('Xendit settings updated successfully');
    } catch (error) {
      console.error('Error updating Xendit settings:', error);
      toast.error('Failed to update Xendit settings');
    } finally {
      setSavingXendit(false);
    }
  };

  const updateManualTransferSettings = async () => {
    setSavingManualTransfer(true);
    try {
      const { error } = await supabase
        .from('admin_settings')
        .upsert({
          setting_key: 'manual_transfer_settings',
          setting_value: manualTransferSettings,
          description: 'Manual bank transfer payment configuration'
        }, {
          onConflict: 'setting_key'
        });

      if (error) throw error;
      toast.success('Manual Transfer settings updated successfully');
    } catch (error) {
      console.error('Error updating Manual Transfer settings:', error);
      toast.error('Failed to update Manual Transfer settings');
    } finally {
      setSavingManualTransfer(false);
    }
  };

  const updateQrisSettings = async () => {
    setSavingQris(true);
    try {
      const { error } = await supabase
        .from('admin_settings')
        .upsert({
          setting_key: 'qris_settings',
          setting_value: qrisSettings,
          description: 'QRIS static payment configuration'
        }, {
          onConflict: 'setting_key'
        });

      if (error) throw error;
      toast.success('QRIS settings updated successfully');
    } catch (error) {
      console.error('Error updating QRIS settings:', error);
      toast.error('Failed to update QRIS settings');
    } finally {
      setSavingQris(false);
    }
  };

  const updateWhatsappSettings = async () => {
    setSavingWhatsapp(true);
    try {
      const { error } = await supabase
        .from('admin_settings')
        .upsert({
          setting_key: 'whatsapp_settings',
          setting_value: whatsappSettings,
          description: 'WhatsApp contact configuration for manual payments'
        }, {
          onConflict: 'setting_key'
        });

      if (error) throw error;
      toast.success('WhatsApp settings updated successfully');
    } catch (error) {
      console.error('Error updating WhatsApp settings:', error);
      toast.error('Failed to update WhatsApp settings');
    } finally {
      setSavingWhatsapp(false);
    }
  };

  const handleQrisImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    // Validate file type and size
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
      toast.error('Image size should be less than 5MB');
      return;
    }

    setUploadingQris(true);
    try {
      // Create a unique filename with user folder structure
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('business-assets')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('business-assets')
        .getPublicUrl(fileName);

      if (publicUrl) {
        setQrisSettings(prev => ({ ...prev, qris_image_url: publicUrl }));
        toast.success('QRIS image uploaded successfully');
      } else {
        throw new Error('Failed to get public URL');
      }
    } catch (error: any) {
      console.error('Error uploading QRIS image:', error);
      toast.error(`Failed to upload QRIS image: ${error.message}`);
    } finally {
      setUploadingQris(false);
    }
  };

  const getUserStats = (userId: string) => {
    return userStats.find(stat => stat.user_id === userId) || {
      total_spins: 0,
      total_emails_collected: 0,
      total_coupons_issued: 0,
      total_review_clicks: 0,
      total_wheels_created: 0
    };
  };

  const updateUserSubscription = async (userId: string, planId: string, action: 'activate' | 'deactivate' | 'ban') => {
    try {
      // Check if subscription already exists
      const { data: existingSubscription } = await supabase
        .from('subscriptions')
        .select('id')
        .eq('user_id', userId)
        .eq('plan_id', planId)
        .single();

      let subscriptionData: any = {
        user_id: userId,
        plan_id: planId,
      };

      switch (action) {
        case 'activate':
          subscriptionData = {
            ...subscriptionData,
            status: 'active',
            current_period_start: new Date().toISOString(),
            current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
          };
          break;
        case 'deactivate':
          subscriptionData = {
            ...subscriptionData,
            status: 'canceled',
            canceled_at: new Date().toISOString()
          };
          break;
        case 'ban':
          subscriptionData = {
            ...subscriptionData,
            status: 'banned',
            canceled_at: new Date().toISOString()
          };
          break;
      }

      if (existingSubscription) {
        // Update existing subscription
        const { error } = await supabase
          .from('subscriptions')
          .update(subscriptionData)
          .eq('id', existingSubscription.id);
        
        if (error) throw error;
      } else if (planId) {
        // Create new subscription
        const { error } = await supabase
          .from('subscriptions')
          .insert(subscriptionData);
        
        if (error) throw error;
      }

      // Update profile subscription status
      await supabase
        .from('profiles')
        .update({ 
          subscription_status: action === 'activate' ? 'active' : action === 'ban' ? 'banned' : 'canceled'
        })
        .eq('user_id', userId);

      toast.success(`User subscription ${action}d successfully`);
      fetchAdminData();
    } catch (error: any) {
      console.error('Error updating user subscription:', error);
      toast.error(`Failed to update user subscription: ${error.message}`);
    }
  };

  const updatePlanStatus = async (planId: string, active: boolean) => {
    try {
      const { error } = await supabase
        .from('subscription_plans')
        .update({ active })
        .eq('id', planId);

      if (error) throw error;

      toast.success(`Plan ${active ? 'activated' : 'deactivated'} successfully`);
      fetchAdminData();
    } catch (error) {
      console.error('Error updating plan status:', error);
      toast.error('Failed to update plan status');
    }
  };

  if (userRole !== 'admin') {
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
            <div className="text-center">Loading admin data...</div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // If we're on a nested route, render the specific component through Outlet
  if (location.pathname !== '/dashboard/admin') {
    return (
      <div className="space-y-6">
        <Outlet />
      </div>
    );
  }

  // Otherwise, render the main admin dashboard
  return (
    <div className="space-y-6">
      <AdminDashboard />
    </div>
  );
};

export default Admin;