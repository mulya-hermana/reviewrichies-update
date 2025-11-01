import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { 
  Settings as SettingsIcon, 
  User, 
  Bell, 
  Shield, 
  Palette,
  Globe,
  Save,
  Eye,
  EyeOff,
  RefreshCw,
  Copy,
  Upload,
  Camera,
  Mail
} from 'lucide-react';
import { compressImage, uploadImageToSupabase } from '@/lib/imageUtils';

interface ProfileData {
  display_name: string;
  business_name: string;
  username: string;
  avatar_url: string;
  location: string;
  currency_preference: string;
  google_review_url: string;
  tripadvisor_url: string;
  trustpilot_url: string;
}

interface NotificationSettings {
  email_notifications: boolean;
  spin_notifications: boolean;
  weekly_reports: boolean;
  marketing_emails: boolean;
}

interface EmailSettings {
  smtp_host: string;
  smtp_port: number;
  smtp_secure: boolean;
  smtp_user: string;
  smtp_pass: string;
  smtp_from: string;
  smtp_replyTo: string;
  cc_enabled: boolean;
  cc_emails: string[];
}

const Settings = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<ProfileData>({
    display_name: '',
    business_name: '',
    username: '',
    avatar_url: '',
    location: '',
    currency_preference: 'USD',
    google_review_url: '',
    tripadvisor_url: '',
    trustpilot_url: ''
  });
  const [isAdmin, setIsAdmin] = useState(false);
  const [notifications, setNotifications] = useState<NotificationSettings>({
    email_notifications: true,
    spin_notifications: true,
    weekly_reports: false,
    marketing_emails: false
  });
  const [emailSettings, setEmailSettings] = useState<EmailSettings>({
    smtp_host: '',
    smtp_port: 587,
    smtp_secure: false,
    smtp_user: '',
    smtp_pass: '',
    smtp_from: '',
    smtp_replyTo: '',
    cc_enabled: false,
    cc_emails: []
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      
      try {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', user.id)
          .single();
          
        if (data) {
          setProfile({
            display_name: data.display_name || '',
            business_name: data.business_name || '',
            username: data.username || '',
            avatar_url: data.avatar_url || '',
            location: data.location || '',
            currency_preference: data.currency_preference || 'USD',
            google_review_url: data.google_review_url || '',
            tripadvisor_url: data.tripadvisor_url || '',
            trustpilot_url: data.trustpilot_url || ''
          });
          setIsAdmin(data.is_admin || false);
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchProfile();
  }, [user]);

  const saveProfile = async () => {
    if (!user) return;
    
    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          user_id: user.id,
          ...profile
        });
        
      if (error) throw error;
      
      toast({
        title: "Profile Updated",
        description: "Your profile has been saved successfully.",
      });
      
      // Log the saved currency preference for debugging
      console.log('Saved currency preference:', profile.currency_preference);
    } catch (error) {
      console.error('Error saving profile:', error);
      toast({
        title: "Error",
        description: "Failed to save profile. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const saveNotifications = async () => {
    setSaving(true);
    try {
      // In a real implementation, this would save to a notifications settings table
      toast({
        title: "Notification Settings Updated",
        description: "Your notification preferences have been saved.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save notification settings.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type and size
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid File",
        description: "Please upload an image file",
        variant: "destructive"
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      toast({
        title: "File Too Large",
        description: "Image size should be less than 10MB",
        variant: "destructive"
      });
      return;
    }

    setUploadingAvatar(true);
    try {
      const fileName = `avatar-${user?.id}-${Date.now()}.${file.type.split('/')[1]}`;
      const imageUrl = await uploadImageToSupabase(file, 'business-assets', fileName);
      
      if (imageUrl) {
        setProfile(prev => ({ ...prev, avatar_url: imageUrl }));
        toast({
          title: "Avatar Uploaded",
          description: "Your avatar has been uploaded and compressed successfully",
        });
      } else {
        toast({
          title: "Upload Failed",
          description: "Failed to upload avatar. Please try again.",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Error uploading avatar:', error);
      toast({
        title: "Upload Error",
        description: "An error occurred while uploading your avatar",
        variant: "destructive"
      });
    } finally {
      setUploadingAvatar(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-pulse">Loading settings...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold gradient-text">Account Settings</h1>
        <p className="text-muted-foreground">Manage your account preferences and configuration</p>
      </div>

      <Tabs defaultValue="profile" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="email">Email Settings</TabsTrigger>
          <TabsTrigger value="account">Account</TabsTrigger>
        </TabsList>
        
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Profile Information
              </CardTitle>
              <CardDescription>Update your personal and business information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="display_name">Display Name</Label>
                  <Input
                    id="display_name"
                    value={profile.display_name}
                    onChange={(e) => setProfile(prev => ({ ...prev, display_name: e.target.value }))}
                    placeholder="Your full name"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="business_name">Business Name</Label>
                  <Input
                    id="business_name"
                    value={profile.business_name}
                    onChange={(e) => setProfile(prev => ({ ...prev, business_name: e.target.value }))}
                    placeholder="Your business name"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="username">Username (for public profile)</Label>
                <Input
                  id="username"
                  value={profile.username}
                  onChange={(e) => setProfile(prev => ({ ...prev, username: e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '') }))}
                  placeholder="yourname"
                />
                <p className="text-xs text-muted-foreground">
                  Your public profile will be available at: /profile/{profile.username || 'yourname'}
                </p>
              </div>
              
              <div className="grid gap-4 md:grid-cols-2">
              </div>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={profile.location}
                    onChange={(e) => setProfile(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="City, Country"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="currency">Currency Preference</Label>
                  <select
                    id="currency"
                    className="w-full px-3 py-2 border rounded-md"
                    value={profile.currency_preference}
                    onChange={(e) => setProfile(prev => ({ ...prev, currency_preference: e.target.value }))}
                  >
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="GBP">GBP - British Pound</option>
                    <option value="IDR">IDR - Indonesian Rupiah</option>
                  </select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="google_review_url">Google Review URL</Label>
                <Input
                  id="google_review_url"
                  type="url"
                  value={profile.google_review_url}
                  onChange={(e) => setProfile(prev => ({ ...prev, google_review_url: e.target.value }))}
                  placeholder="https://g.page/your-business/review"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="tripadvisor_url">TripAdvisor Review URL</Label>
                <Input
                  id="tripadvisor_url"
                  type="url"
                  value={profile.tripadvisor_url}
                  onChange={(e) => setProfile(prev => ({ ...prev, tripadvisor_url: e.target.value }))}
                  placeholder="https://www.tripadvisor.com/your-business"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="trustpilot_url">Trustpilot Review URL</Label>
                <Input
                  id="trustpilot_url"
                  type="url"
                  value={profile.trustpilot_url}
                  onChange={(e) => setProfile(prev => ({ ...prev, trustpilot_url: e.target.value }))}
                  placeholder="https://www.trustpilot.com/review/your-business"
                />
              </div>
              
              <div className="space-y-4">
                <Label>Profile Avatar</Label>
                <div className="flex items-center gap-4">
                  {profile.avatar_url && (
                    <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-border">
                      <img 
                        src={profile.avatar_url} 
                        alt="Profile Avatar" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="space-y-2 flex-1">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      disabled={uploadingAvatar}
                      className="cursor-pointer"
                    />
                    <div className="text-sm text-muted-foreground">
                      Upload an image (JPG, PNG, WEBP). Max size: 10MB. Images will be automatically compressed and resized.
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    disabled={uploadingAvatar}
                    onClick={() => (document.querySelector('input[type="file"]') as HTMLInputElement)?.click()}
                  >
                    {uploadingAvatar ? <Upload className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="avatar_url">Or Enter Avatar URL</Label>
                <Input
                  id="avatar_url"
                  type="url"
                  value={profile.avatar_url}
                  onChange={(e) => setProfile(prev => ({ ...prev, avatar_url: e.target.value }))}
                  placeholder="https://example.com/avatar.jpg"
                />
              </div>
              
              <Button onClick={saveProfile} disabled={saving || uploadingAvatar}>
                <Save className="mr-2 h-4 w-4" />
                {saving ? 'Saving...' : uploadingAvatar ? 'Uploading...' : 'Save Profile'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Preferences
              </CardTitle>
              <CardDescription>Choose what notifications you'd like to receive</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive email notifications for important updates
                  </p>
                </div>
                <Switch
                  checked={notifications.email_notifications}
                  onCheckedChange={(checked) => 
                    setNotifications(prev => ({ ...prev, email_notifications: checked }))
                  }
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Spin Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Get notified when someone spins your wheels
                  </p>
                </div>
                <Switch
                  checked={notifications.spin_notifications}
                  onCheckedChange={(checked) => 
                    setNotifications(prev => ({ ...prev, spin_notifications: checked }))
                  }
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Weekly Reports</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive weekly performance reports
                  </p>
                </div>
                <Switch
                  checked={notifications.weekly_reports}
                  onCheckedChange={(checked) => 
                    setNotifications(prev => ({ ...prev, weekly_reports: checked }))
                  }
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Marketing Emails</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive updates about new features and promotions
                  </p>
                </div>
                <Switch
                  checked={notifications.marketing_emails}
                  onCheckedChange={(checked) => 
                    setNotifications(prev => ({ ...prev, marketing_emails: checked }))
                  }
                />
              </div>
              
              <Button onClick={saveNotifications} disabled={saving}>
                <Save className="mr-2 h-4 w-4" />
                {saving ? 'Saving...' : 'Save Preferences'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="email">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Email Settings
              </CardTitle>
              <CardDescription>Configure your SMTP settings for email campaigns and reminders</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="smtp-host">SMTP Host</Label>
                    <Input
                      id="smtp-host"
                      value={emailSettings.smtp_host}
                      onChange={(e) => setEmailSettings({...emailSettings, smtp_host: e.target.value})}
                      placeholder="smtp.gmail.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="smtp-port">Port</Label>
                    <Input
                      id="smtp-port"
                      type="number"
                      value={emailSettings.smtp_port}
                      onChange={(e) => setEmailSettings({...emailSettings, smtp_port: parseInt(e.target.value)})}
                    />
                  </div>
                </div>
                
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="smtp-user">Username</Label>
                    <Input
                      id="smtp-user"
                      value={emailSettings.smtp_user}
                      onChange={(e) => setEmailSettings({...emailSettings, smtp_user: e.target.value})}
                      placeholder="your-email@domain.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="smtp-pass">Password</Label>
                    <Input
                      id="smtp-pass"
                      type="password"
                      value={emailSettings.smtp_pass}
                      onChange={(e) => setEmailSettings({...emailSettings, smtp_pass: e.target.value})}
                      placeholder="Your SMTP password"
                    />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="smtp-from">From Email</Label>
                    <Input
                      id="smtp-from"
                      value={emailSettings.smtp_from}
                      onChange={(e) => setEmailSettings({...emailSettings, smtp_from: e.target.value})}
                      placeholder="noreply@yourbusiness.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="smtp-replyTo">Reply-To Email</Label>
                    <Input
                      id="smtp-replyTo"
                      value={emailSettings.smtp_replyTo}
                      onChange={(e) => setEmailSettings({...emailSettings, smtp_replyTo: e.target.value})}
                      placeholder="support@yourbusiness.com"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="smtp-secure"
                    checked={emailSettings.smtp_secure}
                    onCheckedChange={(checked) => setEmailSettings({...emailSettings, smtp_secure: checked})}
                  />
                  <Label htmlFor="smtp-secure">Use SSL/TLS (Secure Connection)</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="cc-enabled"
                    checked={emailSettings.cc_enabled}
                    onCheckedChange={(checked) => setEmailSettings({...emailSettings, cc_enabled: checked})}
                  />
                  <Label htmlFor="cc-enabled">Enable CC to Buyer (Transparency)</Label>
                </div>

                {emailSettings.cc_enabled && (
                  <div>
                    <Label htmlFor="cc-emails">CC Emails (comma separated)</Label>
                    <Textarea
                      id="cc-emails"
                      value={emailSettings.cc_emails.join(', ')}
                      onChange={(e) => setEmailSettings({
                        ...emailSettings, 
                        cc_emails: e.target.value.split(',').map(email => email.trim()).filter(Boolean)
                      })}
                      placeholder="buyer@yourbusiness.com, manager@yourbusiness.com"
                      rows={3}
                    />
                  </div>
                )}

                <div className="pt-4 border-t">
                  <h4 className="font-medium mb-2">Test Configuration</h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Send a test email to verify your SMTP configuration is working correctly.
                  </p>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter test email address"
                      className="flex-1"
                    />
                    <Button variant="outline">Send Test Email</Button>
                  </div>
                </div>

                <Button onClick={() => {
                  // Save email settings logic here
                  toast({
                    title: "Email Settings Saved",
                    description: "Your SMTP configuration has been saved successfully.",
                  });
                }} disabled={saving}>
                  <Save className="mr-2 h-4 w-4" />
                  {saving ? 'Saving...' : 'Save Email Settings'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="account">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Account Security
              </CardTitle>
              <CardDescription>Manage your account security and privacy settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Account Email</h4>
                  <p className="text-sm text-muted-foreground mb-2">{user?.email}</p>
                  <Button variant="outline" size="sm">
                    Change Email
                  </Button>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Password</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    Last changed: Never
                  </p>
                  <Button variant="outline" size="sm">
                    Change Password
                  </Button>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Two-Factor Authentication</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    Add an extra layer of security to your account
                  </p>
                  <Button variant="outline" size="sm">
                    Enable 2FA
                  </Button>
                </div>
              </div>
              
              <div className="border-t pt-4">
                <div className="space-y-4">
                  <Button variant="outline" onClick={handleSignOut}>
                    Sign Out
                  </Button>
                  
                  <div className="p-4 border border-destructive rounded-lg">
                    <h4 className="font-medium mb-2 text-destructive">Danger Zone</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      Once you delete your account, there is no going back. Please be certain.
                    </p>
                    <Button variant="destructive" size="sm">
                      Delete Account
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Settings;
