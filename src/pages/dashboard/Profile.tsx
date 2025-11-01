import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { 
  User, 
  Building, 
  MapPin, 
  Link as LinkIcon, 
  CreditCard, 
  Upload, 
  Image as ImageIcon, 
  Phone,
  Mail,
  Globe,
  Calendar,
  Star,
  ExternalLink,
  Info,
  Facebook
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const Profile = () => {
  const { user, userRole } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<any>({});
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  const [formData, setFormData] = useState({
    display_name: '',
    business_name: '',
    business_address: '',
    business_phone: '',
    business_email: '',
    business_description: '',
    location: '',
    google_review_url: '',
    tripadvisor_url: '',
    trustpilot_url: '',
    facebook_page_url: '',
    booking_url: '',
    website_url: '',
    currency_preference: 'USD',
    logo_url: '',
    banner_url: '',
    avatar_url: '',
    username: ''
  });

  useEffect(() => {
    if (user && !justSaved) {
      fetchProfile();
    }
    // Reset the justSaved flag after the initial render
    if (justSaved) {
      setJustSaved(false);
    }
  }, [user, justSaved]);

  const fetchProfile = async () => {
    try {
      console.log('Fetching profile for user:', user?.id);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user?.id)
        .single();

      console.log('Profile fetch result:', { data, error });

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        console.log('Setting profile data:', data);
        setProfile(data);
        setFormData({
          display_name: data.display_name || '',
          business_name: data.business_name || '',
          business_address: data.business_address || '',
          business_phone: data.business_phone || '',
          business_email: data.business_email || '',
          business_description: data.business_description || '',
          location: data.location || '',
          google_review_url: data.google_review_url || '',
          tripadvisor_url: data.tripadvisor_url || '',
          trustpilot_url: data.trustpilot_url || '',
          facebook_page_url: data.facebook_page_url || '',
          booking_url: data.booking_url || '',
          website_url: data.website_url || '',
          currency_preference: data.currency_preference || 'USD',
          logo_url: data.logo_url || '',
          banner_url: data.banner_url || '',
          avatar_url: data.avatar_url || '',
          username: data.username || ''
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const uploadFile = async (file: File, type: 'logo' | 'banner'): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${user?.id}/${type}.${fileExt}`;
    
    const { error: uploadError } = await supabase.storage
      .from('business-assets')
      .upload(fileName, file, { upsert: true });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from('business-assets')
      .getPublicUrl(fileName);

    return data.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      console.log('Starting profile update process');
      let updatedFormData = { ...formData };
      console.log('Current form data:', updatedFormData);

      // Upload logo if changed
      if (logoFile) {
        console.log('Uploading logo file');
        const logoUrl = await uploadFile(logoFile, 'logo');
        updatedFormData.logo_url = logoUrl;
        console.log('Logo uploaded:', logoUrl);
      }

      // Upload banner if changed
      if (bannerFile) {
        console.log('Uploading banner file');
        const bannerUrl = await uploadFile(bannerFile, 'banner');
        updatedFormData.banner_url = bannerUrl;
        console.log('Banner uploaded:', bannerUrl);
      }

      // Validate currency_preference
      const validCurrencies = ['USD', 'IDR'];
      if (!validCurrencies.includes(updatedFormData.currency_preference)) {
        updatedFormData.currency_preference = 'USD'; // Default to USD if invalid
      }

      // Prepare insert/update data (with user_id for upsert)
      const profileData = {
        user_id: user?.id,
        display_name: updatedFormData.display_name || null,
        business_name: updatedFormData.business_name || null,
        business_address: updatedFormData.business_address || null,
        business_phone: updatedFormData.business_phone || null,
        business_email: updatedFormData.business_email || null,
        business_description: updatedFormData.business_description || null,
        location: updatedFormData.location || null,
        google_review_url: updatedFormData.google_review_url || null,
        tripadvisor_url: updatedFormData.tripadvisor_url || null,
        trustpilot_url: updatedFormData.trustpilot_url || null,
        facebook_page_url: updatedFormData.facebook_page_url || null,
        booking_url: updatedFormData.booking_url || null,
        website_url: updatedFormData.website_url || null,
        currency_preference: updatedFormData.currency_preference,
        logo_url: updatedFormData.logo_url || null,
        banner_url: updatedFormData.banner_url || null,
        avatar_url: updatedFormData.avatar_url || null,
        username: updatedFormData.username || null
      };

      console.log('Attempting to update profile with data:', profileData);

      // Try to update the profile with all fields first
      let { error, data } = await supabase
        .from('profiles')
        .upsert(profileData, { onConflict: 'user_id' })
        .select();

      console.log('Upsert result:', { error, data });

      // If we get a column not found error, try without the new fields
      if (error && error.message && (error.message.includes('facebook_page_url') || error.message.includes('tripadvisor_url') || error.message.includes('trustpilot_url'))) {
        console.log('Column not found, trying with base fields only');
        
        // Fallback to only the base fields that we know exist
        const baseProfileData = {
          user_id: user?.id,
          display_name: updatedFormData.display_name || null,
          business_name: updatedFormData.business_name || null,
          business_address: updatedFormData.business_address || null,
          business_phone: updatedFormData.business_phone || null,
          business_email: updatedFormData.business_email || null,
          business_description: updatedFormData.business_description || null,
          location: updatedFormData.location || null,
          google_review_url: updatedFormData.google_review_url || null,
          booking_url: updatedFormData.booking_url || null,
          website_url: updatedFormData.website_url || null,
          currency_preference: updatedFormData.currency_preference,
          logo_url: updatedFormData.logo_url || null,
          banner_url: updatedFormData.banner_url || null,
          avatar_url: updatedFormData.avatar_url || null,
          username: updatedFormData.username || null
        };

        ({ error, data } = await supabase
          .from('profiles')
          .upsert(baseProfileData, { onConflict: 'user_id' })
          .select());
        
        console.log('Fallback upsert result:', { error, data });
      }

      if (error) throw error;

      toast({
        title: "Profile Updated",
        description: "Your business profile has been updated successfully.",
      });

      console.log('Setting formData to:', updatedFormData);
      console.log('Saved currency preference:', updatedFormData.currency_preference);
      setFormData(updatedFormData);
      setLogoFile(null);
      setBannerFile(null);
      setLogoPreview(null);
      setBannerPreview(null);
      setJustSaved(true); // Prevent useEffect from overwriting our data
      
      // Refresh the profile data immediately to ensure consistency
      console.log('Refreshing profile data immediately');
      try {
        await new Promise(resolve => setTimeout(resolve, 500)); // Small delay to let DB settle
        await fetchProfile();
      } catch (error) {
        console.error('Error refreshing profile after save:', error);
      }
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast({
        title: "Error",
        description: `Failed to update profile: ${error.message || "Please try again."}`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'logo' | 'banner') => {
    const file = e.target.files?.[0];
    if (file) {
      if (type === 'logo') {
        setLogoFile(file);
        // Create preview
        const reader = new FileReader();
        reader.onload = (e) => {
          setLogoPreview(e.target?.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        setBannerFile(file);
        // Create preview
        const reader = new FileReader();
        reader.onload = (e) => {
          setBannerPreview(e.target?.result as string);
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const GoogleReviewGuide = () => (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="outline" size="sm" className="ml-2">
            <Info className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent className="max-w-sm p-4">
          <div className="space-y-2">
            <h4 className="font-semibold">How to get your Google Review Link:</h4>
            <ol className="text-sm space-y-1 list-decimal list-inside">
              <li>Go to Google My Business</li>
              <li>Select your business location</li>
              <li>Click "Get more reviews"</li>
              <li>Copy the review link provided</li>
            </ol>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold gradient-text">Business Profile</h1>
        <p className="text-muted-foreground">Create your professional business presence and manage subscription</p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="profile">Business Profile</TabsTrigger>
          <TabsTrigger value="subscription">Subscription</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Profile Form */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="h-5 w-5" />
                    Required Information
                  </CardTitle>
                  <CardDescription>
                    Essential business information for your public profile
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 p-8">
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="business_name">Business Name *</Label>
                      <Input
                        id="business_name"
                        value={formData.business_name}
                        onChange={(e) => handleInputChange('business_name', e.target.value)}
                        placeholder="HoganLaundry.com"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="logo">Logo Image (256×256px recommended)</Label>
                      <div className="flex items-center gap-4">
                        {(logoPreview || formData.logo_url) && (
                          <img src={logoPreview || formData.logo_url} alt="Logo" className="w-16 h-16 rounded-lg object-cover" />
                        )}
                        <Input
                          id="logo"
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileChange(e, 'logo')}
                          className="flex-1"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="banner">Banner Image (1080×600px recommended)</Label>
                      <div className="space-y-2">
                        {(bannerPreview || formData.banner_url) && (
                          <img src={bannerPreview || formData.banner_url} alt="Banner" className="w-full h-24 rounded-lg object-cover" />
                        )}
                        <Input
                          id="banner"
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileChange(e, 'banner')}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center">
                        <Label htmlFor="google_review_url">Google Review Link</Label>
                        <GoogleReviewGuide />
                      </div>
                      <Input
                        id="google_review_url"
                        value={formData.google_review_url}
                        onChange={(e) => handleInputChange('google_review_url', e.target.value)}
                        placeholder="https://g.page/your-business/review"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="tripadvisor_url">TripAdvisor Review Link</Label>
                      <Input
                        id="tripadvisor_url"
                        value={formData.tripadvisor_url}
                        onChange={(e) => handleInputChange('tripadvisor_url', e.target.value)}
                        placeholder="https://www.tripadvisor.com/your-business"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="trustpilot_url">Trustpilot Review Link</Label>
                      <Input
                        id="trustpilot_url"
                        value={formData.trustpilot_url}
                        onChange={(e) => handleInputChange('trustpilot_url', e.target.value)}
                        placeholder="https://www.trustpilot.com/review/your-business"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="facebook_page_url">Facebook Page URL</Label>
                      <Input
                        id="facebook_page_url"
                        value={formData.facebook_page_url}
                        onChange={(e) => handleInputChange('facebook_page_url', e.target.value)}
                        placeholder="https://www.facebook.com/your-business"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="username">Public Profile Username</Label>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-muted-foreground">
                          http://localhost:8080/profile/
                        </span>
                        <Input
                          id="username"
                          value={formData.username}
                          onChange={(e) => handleInputChange('username', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                          placeholder="your-business-name"
                          className="flex-1"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        This creates your public profile URL for customers to spin and win prizes
                      </p>
                      {formData.username && (
                        <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                          <p className="text-sm text-primary font-medium mb-2">
                            Your public profile URL:
                          </p>
                          <div className="flex items-center gap-2">
                            <code className="flex-1 text-sm bg-background px-3 py-2 rounded border">
                              http://localhost:8080/profile/{formData.username}
                            </code>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                navigator.clipboard.writeText(`http://localhost:8080/profile/${formData.username}`);
                                toast({
                                  title: "Copied!",
                                  description: "Profile URL copied to clipboard.",
                                });
                              }}
                            >
                              Copy
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => window.open(`http://localhost:8080/profile/${formData.username}`, '_blank')}
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>

                    <Button type="submit" disabled={loading} className="w-full">
                      {loading ? 'Saving Profile...' : 'Save Profile'}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <LinkIcon className="h-5 w-5" />
                    Optional Links
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="booking_url">Booking Link (Optional)</Label>
                    <Input
                      id="booking_url"
                      value={formData.booking_url}
                      onChange={(e) => handleInputChange('booking_url', e.target.value)}
                      placeholder="https://booking.com/your-business"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="website_url">Website URL</Label>
                    <Input
                      id="website_url"
                      value={formData.website_url}
                      onChange={(e) => handleInputChange('website_url', e.target.value)}
                      placeholder="https://your-business.com"
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Contact Info & Description
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="business_address">Business Address</Label>
                    <Textarea
                      id="business_address"
                      value={formData.business_address}
                      onChange={(e) => handleInputChange('business_address', e.target.value)}
                      placeholder="123 Main Street, City, State 12345"
                      rows={2}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="business_phone">Phone Number</Label>
                    <Input
                      id="business_phone"
                      value={formData.business_phone}
                      onChange={(e) => handleInputChange('business_phone', e.target.value)}
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="business_email">Contact Email</Label>
                    <Input
                      id="business_email"
                      type="email"
                      value={formData.business_email}
                      onChange={(e) => handleInputChange('business_email', e.target.value)}
                      placeholder="contact@your-business.com"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="business_description">Business Description</Label>
                    <Textarea
                      id="business_description"
                      value={formData.business_description}
                      onChange={(e) => handleInputChange('business_description', e.target.value)}
                      placeholder="Describe your business, services, or any announcements..."
                      rows={4}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Live Preview */}
            <div className="space-y-6">
              <Card className="sticky top-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ImageIcon className="h-5 w-5" />
                    Live Preview
                  </CardTitle>
                  <CardDescription>
                    How your business profile will appear to the public
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Banner */}
                    {formData.banner_url && (
                      <div className="w-full h-32 rounded-lg overflow-hidden bg-muted">
                        <img src={formData.banner_url} alt="Banner" className="w-full h-full object-cover" />
                      </div>
                    )}

                    {/* Logo and Business Name */}
                    <div className="flex items-center gap-4">
                      {formData.logo_url ? (
                        <img src={formData.logo_url} alt="Logo" className="w-16 h-16 rounded-lg object-cover" />
                      ) : (
                        <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center">
                          <Building className="h-8 w-8 text-muted-foreground" />
                        </div>
                      )}
                      <div>
                        <h3 className="text-xl font-bold">
                          {formData.business_name || 'Your Business Name'}
                        </h3>
                        {formData.business_description && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {formData.business_description}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Contact Information */}
                    <div className="space-y-2 pt-4 border-t border-border">
                      {formData.business_address && (
                        <div className="flex items-start gap-2 text-sm">
                          <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                          <span>{formData.business_address}</span>
                        </div>
                      )}
                      {formData.business_phone && (
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <span>{formData.business_phone}</span>
                        </div>
                      )}
                      {formData.business_email && (
                        <div className="flex items-center gap-2 text-sm">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span>{formData.business_email}</span>
                        </div>
                      )}
                      {formData.website_url && (
                        <div className="flex items-center gap-2 text-sm">
                          <Globe className="h-4 w-4 text-muted-foreground" />
                          <span>{formData.website_url}</span>
                        </div>
                      )}
                    </div>

                    {/* Call-to-Action Buttons */}
                    <div className="space-y-2 pt-4">
                      {formData.booking_url && (
                        <Button variant="default" className="w-full" disabled>
                          <Calendar className="mr-2 h-4 w-4" />
                          Book your next visit
                        </Button>
                      )}
                      {formData.google_review_url && (
                        <Button variant="outline" className="w-full" disabled>
                          <Star className="mr-2 h-4 w-4" />
                          Leave a Google Review
                        </Button>
                      )}
                      {formData.tripadvisor_url && (
                        <Button variant="outline" className="w-full" disabled>
                          <Star className="mr-2 h-4 w-4" />
                          Leave a TripAdvisor Review
                        </Button>
                      )}
                      {formData.trustpilot_url && (
                        <Button variant="outline" className="w-full" disabled>
                          <Star className="mr-2 h-4 w-4" />
                          Leave a Trustpilot Review
                        </Button>
                      )}
                      {formData.facebook_page_url && (
                        <Button variant="outline" className="w-full" disabled>
                          <Facebook className="mr-2 h-4 w-4" />
                          Visit our Facebook Page
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="subscription" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Account Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Account Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 pb-4 border-b border-border">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={user?.user_metadata?.avatar_url} />
                    <AvatarFallback>
                      {user?.user_metadata?.full_name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">{user?.email}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className="capitalize">
                        {userRole?.replace('_', ' ')}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="display_name">Display Name</Label>
                    <Input
                      id="display_name"
                      value={formData.display_name}
                      onChange={(e) => handleInputChange('display_name', e.target.value)}
                      placeholder="Your display name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="currency">Currency Preference</Label>
                    <Select
                      value={formData.currency_preference}
                      onValueChange={(value) => handleInputChange('currency_preference', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD - US Dollar</SelectItem>
                        <SelectItem value="IDR">IDR - Indonesian Rupiah</SelectItem>
                        <SelectItem value="EUR">EUR - Euro</SelectItem>
                        <SelectItem value="GBP">GBP - British Pound</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Subscription Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Subscription Status
                </CardTitle>
                <CardDescription>
                  Manage your subscription and billing
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-medium">Free Trial</div>
                    <Badge variant="outline" className="bg-success/10 text-success-foreground border-success/20">
                      Active
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">
                    You're currently on a free trial with unlimited access to all features.
                  </p>
                  <div className="text-xs text-muted-foreground">
                    Trial ends: {profile.trial_expiry ? new Date(profile.trial_expiry).toLocaleDateString() : 'Never (for now)'}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span>Monthly spins</span>
                    <span className="font-medium">Unlimited</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>Email collection</span>
                    <span className="font-medium">Unlimited</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>Team members</span>
                    <span className="font-medium">Up to 5</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>Analytics</span>
                    <span className="font-medium">Full access</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-border">
                  <Button variant="outline" className="w-full">
                    <CreditCard className="mr-2 h-4 w-4" />
                    Upgrade Plan
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Profile;