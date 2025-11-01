import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { WheelOfFortune } from '@/components/WheelOfFortune';
import { 
  Settings, 
  QrCode, 
  Copy, 
  RefreshCw, 
  ExternalLink,
  Eye,
  Download,
  Printer,
  Share2,
  MapPin,
  Wifi
} from 'lucide-react';

interface Wheel {
  id: string;
  name: string;
  slug: string;
  description: string;
  is_active: boolean;
}

const Wheel = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [wheel, setWheel] = useState<Wheel | null>(null);
  const [loading, setLoading] = useState(true);
  const [wheelUrl, setWheelUrl] = useState('');
  const [qrCodeUrl, setQrCodeUrl] = useState('');

  useEffect(() => {
    if (user) {
      fetchOrCreateWheel();
    }
  }, [user]);

  const fetchOrCreateWheel = async () => {
    try {
      // First try to get existing wheel
      const { data, error: fetchError } = await supabase
        .from('wheels')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(1);

      if (fetchError) {
        throw fetchError;
      }

      const existingWheel = data?.[0] ?? null;

      if (existingWheel) {
        // Always force activate wheel for admin and business owners
        const { data: updated, error: activateError } = await supabase
          .from('wheels')
          .update({ is_active: true })
          .eq('id', existingWheel.id)
          .eq('user_id', user!.id)
          .select()
          .maybeSingle();

        if (!activateError && updated) {
          setWheel(updated);
          await updateUrls(updated.slug);
          
          if (!existingWheel.is_active) {
            toast({
              title: "Wheel Activated",
              description: "Your wheel is now active and ready to use!",
            });
          }
        } else {
          // Fallback: set wheel as active locally
          const activeWheel = { ...existingWheel, is_active: true };
          setWheel(activeWheel);
          await updateUrls(activeWheel.slug);
        }
      } else {
        // No wheel found, create one
        await createDefaultWheel();
      }
    } catch (error) {
      console.error('Error fetching wheel:', error);
      toast({
        title: "Error",
        description: "Failed to load wheel configuration.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createDefaultWheel = async () => {
    if (!user) return;

    try {
      // Check if user has active subscription, is in trial, or is admin
      const { data: profile } = await supabase
        .from('profiles')
        .select('subscription_status, trial_expiry')
        .eq('user_id', user.id)
        .maybeSingle();

      // Check if user is admin
      const { data: userRoles } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .maybeSingle();

      const isPrivileged = userRoles?.role === 'admin' || userRoles?.role === 'business_owner';
      
      // Only check subscription for non-privileged users (admins and business owners bypass)
      if (!isPrivileged && profile) {
        const isTrialActive = profile.trial_expiry && new Date(profile.trial_expiry) > new Date();
        const hasActiveSubscription = profile.subscription_status === 'active';
        
        if (!isTrialActive && !hasActiveSubscription) {
          toast({
            title: "Subscription Required",
            description: "You need an active subscription or trial to create wheels.",
            variant: "destructive",
          });
          return;
        }
      }

      const slug = `wheel-${user.id.substring(0, 8)}-${Date.now().toString(36)}`;
      
      const { data: newWheel, error } = await supabase
        .from('wheels')
        .insert({
          user_id: user.id,
          name: 'My Fortune Wheel',
          slug: slug,
          description: 'Spin for amazing prizes!',
          is_active: true
        })
        .select()
        .single();

      if (error) throw error;

      // Create default rewards
      await supabase
        .from('rewards')
        .insert([
          { wheel_id: newWheel.id, title: '10% Off', color: '#8b5cf6', probability: 30 },
          { wheel_id: newWheel.id, title: '20% Off', color: '#10b981', probability: 25 },
          { wheel_id: newWheel.id, title: 'Free Item', color: '#06b6d4', probability: 20 },
          { wheel_id: newWheel.id, title: '30% Off', color: '#f59e0b', probability: 15 },
          { wheel_id: newWheel.id, title: 'Free Service', color: '#ef4444', probability: 10 }
        ]);

      setWheel(newWheel);
      await updateUrls(newWheel.slug);

      toast({
        title: "Wheel Created",
        description: "Your wheel has been created successfully!",
      });
    } catch (error) {
      console.error('Error creating wheel:', error);
      toast({
        title: "Error",
        description: "Failed to create wheel.",
        variant: "destructive",
      });
    }
  };

  const updateUrls = async (slug: string) => {
    const baseUrl = 'https://reviewrichies.lovable.app';
    
    // Get user's username from profile
    let username = 'demo';
    let publicProfile = null;
    try {
      const { data: profile } = await supabase
        .from('public_profiles')
        .select('username')
        .eq('user_id', user?.id)
        .maybeSingle();
      
      publicProfile = profile;
      if (profile?.username) {
        username = profile.username;
      } else {
        // Fallback to email prefix if no username set
        username = user?.email?.split('@')[0] || 'demo';
      }
    } catch (error) {
      console.error('Error fetching username:', error);
      username = user?.email?.split('@')[0] || 'demo';
    }
    
    const url = (publicProfile?.username) ? `${baseUrl}/profile/${publicProfile.username}` : `${baseUrl}/spin/${slug}`;
    setWheelUrl(url);
    
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(url)}`;
    setQrCodeUrl(qrUrl);
  };

  const regenerateSlug = async () => {
    if (!wheel || !user) return;

    try {
      const newSlug = `wheel-${user.id.substring(0, 8)}-${Date.now().toString(36)}`;
      
      const { error } = await supabase
        .from('wheels')
        .update({ slug: newSlug })
        .eq('id', wheel.id);

      if (error) throw error;

      setWheel({ ...wheel, slug: newSlug });
      updateUrls(newSlug);

      toast({
        title: "URL Regenerated",
        description: "Your wheel URL has been updated!",
      });
    } catch (error) {
      console.error('Error regenerating slug:', error);
      toast({
        title: "Error",
        description: "Failed to regenerate URL.",
        variant: "destructive",
      });
    }
  };

  const activateWheel = async () => {
    if (!wheel || !user) return;

    try {
      const { data, error } = await supabase
        .from('wheels')
        .update({ is_active: true })
        .eq('id', wheel.id)
        .eq('user_id', user.id)
        .select()
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setWheel(data);
        toast({
          title: "Wheel Activated",
          description: "Your wheel is now active and ready to use!",
        });
      }
    } catch (error) {
      console.error('Error activating wheel:', error);
      toast({
        title: "Error",
        description: "Failed to activate wheel.",
        variant: "destructive",
      });
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "URL copied to clipboard.",
    });
  };

  const previewWheel = () => {
    window.open(wheelUrl, '_blank');
  };

  const downloadQRCode = async () => {
    if (!wheel || !user) return;

    try {
      // Generate QR token via edge function
      const { data, error } = await supabase.functions.invoke('generate-qr-token', {
        body: { wheelId: wheel.id }
      });

      if (error) throw error;

      if (data.success) {
        const { qrCodeUrl, scanUrl } = data;
        
        // Download the QR code
        const link = document.createElement('a');
        link.href = qrCodeUrl;
        link.download = `wheel-qr-code-${wheel.slug}.png`;
        link.click();
        
        toast({
          title: "QR Code Generated",
          description: "QR code has been downloaded successfully!",
        });
      } else {
        throw new Error(data.error || 'Failed to generate QR code');
      }
    } catch (error) {
      console.error('Error generating QR code:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to generate QR code.",
        variant: "destructive",
      });
    }
  };

  const printQR = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head><title>Fortune Wheel QR Code</title></head>
          <body style="text-align: center; padding: 20px;">
            <h2>Scan to Spin & Win!</h2>
            <img src="${qrCodeUrl}" alt="QR Code" style="width: 300px; height: 300px;" />
            <p>Visit: ${wheelUrl}</p>
            <p>Powered by ReviewRiches</p>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold gradient-text">Wheel Configuration</h1>
        <p className="text-muted-foreground">Manage your fortune wheel settings and share with customers</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Wheel Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Wheel Settings
            </CardTitle>
            <CardDescription>Configure your wheel and sharing options</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Current Status</Label>
              <div className="flex items-center gap-2">
                <Badge variant={wheel?.is_active ? "default" : "secondary"}>
                  {wheel?.is_active ? "Active" : "Inactive"}
                </Badge>
                {!wheel?.is_active && (
                  <Button 
                    size="sm" 
                    onClick={activateWheel}
                    className="ml-2"
                  >
                    Activate Wheel
                  </Button>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Public Wheel URL</Label>
              <div className="flex gap-2">
                <Input value={wheelUrl} readOnly className="flex-1" />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => copyToClipboard(wheelUrl)}
                >
                  <Copy className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={previewWheel}
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                Share this link with your customers to let them spin your wheel
              </p>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={regenerateSlug}
                className="flex-1"
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Generate New URL
              </Button>
              <Button
                variant="outline"
                onClick={previewWheel}
                className="flex-1"
              >
                <Eye className="mr-2 h-4 w-4" />
                Preview Wheel
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Wheel Preview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Wheel Preview
            </CardTitle>
            <CardDescription>See how your wheel looks with the configured rewards</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg p-6 bg-muted/20">
              {wheel && (
                <WheelOfFortune 
                  wheelId={wheel.id}
                  businessName={wheel.name}
                />
              )}
            </div>
          </CardContent>
        </Card>

        {/* QR Code */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="h-5 w-5" />
              QR Code
            </CardTitle>
            <CardDescription>Download and print QR code for easy access</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <img 
                src={qrCodeUrl} 
                alt="Wheel QR Code" 
                className="w-48 h-48 mx-auto border border-border rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={downloadQRCode}>
                <Download className="mr-2 h-4 w-4" />
                Download PNG
              </Button>
              <Button variant="outline" onClick={printQR}>
                <Printer className="mr-2 h-4 w-4" />
                Print QR
              </Button>
            </div>

            <div className="p-3 bg-muted rounded-lg">
              <p className="text-sm font-medium mb-1">Instructions for customers:</p>
              <p className="text-sm text-muted-foreground">
                "Scan this QR code with your phone camera to spin our fortune wheel and win amazing prizes!"
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Usage Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Usage Tips
          </CardTitle>
          <CardDescription>Make the most out of your fortune wheel</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                Physical Locations
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1 ml-6">
                <li>• Print QR code on table tents</li>
                <li>• Add to receipts and business cards</li>
                <li>• Display at checkout counter</li>
                <li>• Include in store windows</li>
              </ul>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <Wifi className="h-4 w-4 text-primary" />
                Digital Marketing
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1 ml-6">
                <li>• Share URL on social media</li>
                <li>• Include in email signatures</li>
                <li>• Add to your website</li>
                <li>• Use in SMS campaigns</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Wheel;