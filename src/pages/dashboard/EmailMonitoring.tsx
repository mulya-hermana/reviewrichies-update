import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Mail, Send, Clock, CheckCircle, XCircle, Eye, MousePointer, Users, TrendingUp, Calendar } from 'lucide-react';

interface EmailCampaign {
  id: string;
  name: string;
  subject: string;
  template_name: string;
  template_id?: string;
  cc_enabled: boolean;
  cc_emails: string[];
  schedule_config: any;
  is_active: boolean;
  created_at: string;
}

interface EmailReminder {
  id: string;
  campaign_id: string;
  customer_email: string;
  customer_name?: string;
  reminder_number: number;
  scheduled_at: string;
  sent_at?: string;
  status: 'pending' | 'sent' | 'failed' | 'bounced';
  opened_at?: string;
  clicked_at?: string;
  review_submitted_at?: string;
  error_message?: string;
}

interface TrackingEvent {
  id: string;
  event_type: 'sent' | 'delivered' | 'opened' | 'clicked' | 'bounced' | 'complained' | 'unsubscribed';
  timestamp: string;
  ip_address?: string;
  user_agent?: string;
  event_data: any;
}

interface EmailTemplate {
  id: string;
  user_id: string;
  name: string;
  subject: string;
  html_content: string;
  text_content?: string;
  template_type: string;
  variables: any;
  is_default: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export default function EmailMonitoring() {
  const [campaigns, setCampaigns] = useState<EmailCampaign[]>([]);
  const [reminders, setReminders] = useState<EmailReminder[]>([]);
  const [trackingEvents, setTrackingEvents] = useState<TrackingEvent[]>([]);
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [showCreateCampaign, setShowCreateCampaign] = useState(false);
  const [showSendReminder, setShowSendReminder] = useState(false);
  const [showManageTemplates, setShowManageTemplates] = useState(false);
  const [showCreateTemplate, setShowCreateTemplate] = useState(false);
  const { toast } = useToast();

  const [newCampaign, setNewCampaign] = useState({
    name: '',
    subject: '',
    template_id: '',
    cc_enabled: false,
    cc_emails: [] as string[],
    schedule_config: { reminders: [1, 3, 7], unit: 'days' }
  });

  const [newTemplate, setNewTemplate] = useState({
    name: '',
    subject: '',
    html_content: '',
    text_content: '',
    template_type: 'review_reminder',
    variables: {} as Record<string, string>,
    is_default: false,
    is_active: true
  });

  const [newReminder, setNewReminder] = useState({
    campaignId: '',
    customerEmail: '',
    customerName: '',
    transactionId: '',
    reviewUrl: '',
    reminderNumber: 1
  });

  useEffect(() => {
    fetchCampaigns();
    fetchReminders();
    fetchTrackingEvents();
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const { data, error } = await supabase
        .from('email_templates')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTemplates(data || []);
    } catch (error: any) {
      toast({
        title: 'Error fetching templates',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const fetchCampaigns = async () => {
    try {
      const { data, error } = await supabase
        .from('email_campaigns')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCampaigns(data || []);
    } catch (error: any) {
      toast({
        title: 'Error fetching campaigns',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchReminders = async () => {
    try {
      const { data, error } = await supabase
        .from('email_reminders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReminders(data || []);
    } catch (error: any) {
      toast({
        title: 'Error fetching reminders',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const fetchTrackingEvents = async () => {
    try {
      const { data, error } = await supabase
        .from('email_tracking_events')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(100);

      if (error) throw error;
      setTrackingEvents(data || []);
    } catch (error: any) {
      toast({
        title: 'Error fetching tracking events',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const createCampaign = async () => {
    try {
      const { data, error } = await supabase
        .from('email_campaigns')
        .insert([newCampaign])
        .select()
        .single();

      if (error) throw error;
      
      setCampaigns([data, ...campaigns]);
      setShowCreateCampaign(false);
      setNewCampaign({
        name: '',
        subject: '',
        template_id: '',
        cc_enabled: false,
        cc_emails: [],
        schedule_config: { reminders: [1, 3, 7], unit: 'days' }
      });
      
      toast({
        title: 'Campaign created successfully',
        description: 'Your email campaign has been created.'
      });
    } catch (error: any) {
      toast({
        title: 'Error creating campaign',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const createTemplate = async () => {
    try {
      const { data, error } = await supabase
        .from('email_templates')
        .insert([newTemplate])
        .select()
        .single();

      if (error) throw error;
      
      setTemplates([data, ...templates]);
      setShowCreateTemplate(false);
      setNewTemplate({
        name: '',
        subject: '',
        html_content: '',
        text_content: '',
        template_type: 'review_reminder',
        variables: {},
        is_default: false,
        is_active: true
      });
      
      toast({
        title: 'Template created successfully',
        description: 'Your email template has been created.'
      });
    } catch (error: any) {
      toast({
        title: 'Error creating template',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const sendReminder = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('send-email-reminder', {
        body: newReminder
      });

      if (error) throw error;
      
      if (data.success) {
        fetchReminders();
        fetchTrackingEvents();
        setShowSendReminder(false);
        setNewReminder({
          campaignId: '',
          customerEmail: '',
          customerName: '',
          transactionId: '',
          reviewUrl: '',
          reminderNumber: 1
        });
        
        toast({
          title: 'Reminder sent successfully',
          description: 'Email reminder has been sent to the customer.'
        });
      } else {
        throw new Error(data.error);
      }
    } catch (error: any) {
      toast({
        title: 'Error sending reminder',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'bounced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getEventTypeIcon = (eventType: string) => {
    switch (eventType) {
      case 'sent': return <Send className="h-4 w-4" />;
      case 'opened': return <Eye className="h-4 w-4" />;
      case 'clicked': return <MousePointer className="h-4 w-4" />;
      case 'delivered': return <CheckCircle className="h-4 w-4" />;
      case 'bounced': return <XCircle className="h-4 w-4" />;
      default: return <Mail className="h-4 w-4" />;
    }
  };

  const filteredReminders = selectedCampaign && selectedCampaign !== 'all'
    ? reminders.filter(r => r.campaign_id === selectedCampaign)
    : reminders;

  const stats = {
    totalSent: reminders.filter(r => r.status === 'sent').length,
    totalPending: reminders.filter(r => r.status === 'pending').length,
    totalFailed: reminders.filter(r => r.status === 'failed' || r.status === 'bounced').length,
    totalOpened: reminders.filter(r => r.opened_at).length,
    totalClicked: reminders.filter(r => r.clicked_at).length,
    totalReviews: reminders.filter(r => r.review_submitted_at).length
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Email Monitoring</h1>
          <p className="text-muted-foreground">Monitor your email campaigns and reminders</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showCreateCampaign} onOpenChange={setShowCreateCampaign}>
            <DialogTrigger asChild>
              <Button>Create Campaign</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Email Campaign</DialogTitle>
                <DialogDescription>
                  Set up a new email campaign for review reminders
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Campaign Name</Label>
                    <Input
                      id="name"
                      value={newCampaign.name}
                      onChange={(e) => setNewCampaign({...newCampaign, name: e.target.value})}
                      placeholder="e.g., Review Reminder Campaign"
                    />
                  </div>
                  <div>
                    <Label htmlFor="subject">Email Subject</Label>
                    <Input
                      id="subject"
                      value={newCampaign.subject}
                      onChange={(e) => setNewCampaign({...newCampaign, subject: e.target.value})}
                      placeholder="e.g., Please share your review"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="template">Email Template</Label>
                  <Select value={newCampaign.template_id} onValueChange={(value) => setNewCampaign({...newCampaign, template_id: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a template" />
                    </SelectTrigger>
                    <SelectContent>
                      {templates.map((template) => (
                        <SelectItem key={template.id} value={template.id}>
                          {template.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="cc-enabled"
                    checked={newCampaign.cc_enabled}
                    onCheckedChange={(checked) => setNewCampaign({...newCampaign, cc_enabled: checked})}
                  />
                  <Label htmlFor="cc-enabled">Enable CC to buyer</Label>
                </div>

                {newCampaign.cc_enabled && (
                  <div>
                    <Label htmlFor="cc-emails">CC Emails (comma separated)</Label>
                    <Textarea
                      id="cc-emails"
                      value={newCampaign.cc_emails.join(', ')}
                      onChange={(e) => setNewCampaign({
                        ...newCampaign, 
                        cc_emails: e.target.value.split(',').map(email => email.trim()).filter(Boolean)
                      })}
                      placeholder="buyer@yourbusiness.com, manager@yourbusiness.com"
                    />
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button onClick={createCampaign}>Create Campaign</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={showManageTemplates} onOpenChange={setShowManageTemplates}>
            <DialogTrigger asChild>
              <Button variant="outline">Manage Templates</Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl">
              <DialogHeader>
                <DialogTitle>Email Templates</DialogTitle>
                <DialogDescription>
                  Manage your email templates for campaigns
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Existing Templates</h3>
                  <Button onClick={() => setShowCreateTemplate(true)}>Create New Template</Button>
                </div>
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Subject</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Default</TableHead>
                        <TableHead>Active</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {templates.map((template) => (
                        <TableRow key={template.id}>
                          <TableCell className="font-medium">{template.name}</TableCell>
                          <TableCell>{template.subject}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{template.template_type}</Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={template.is_default ? 'default' : 'secondary'}>
                              {template.is_default ? 'Yes' : 'No'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={template.is_active ? 'default' : 'secondary'}>
                              {template.is_active ? 'Active' : 'Inactive'}
                            </Badge>
                          </TableCell>
                          <TableCell>{new Date(template.created_at).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button variant="outline" size="sm">Edit</Button>
                              <Button variant="destructive" size="sm">Delete</Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={showCreateTemplate} onOpenChange={setShowCreateTemplate}>
            <DialogTrigger asChild>
              <Button variant="outline">Create Template</Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl">
              <DialogHeader>
                <DialogTitle>Create Email Template</DialogTitle>
                <DialogDescription>
                  Create a new email template for your campaigns
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="template-name">Template Name</Label>
                    <Input
                      id="template-name"
                      value={newTemplate.name}
                      onChange={(e) => setNewTemplate({...newTemplate, name: e.target.value})}
                      placeholder="e.g., Welcome Email"
                    />
                  </div>
                  <div>
                    <Label htmlFor="template-subject">Subject</Label>
                    <Input
                      id="template-subject"
                      value={newTemplate.subject}
                      onChange={(e) => setNewTemplate({...newTemplate, subject: e.target.value})}
                      placeholder="e.g., Welcome to our service"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="template-type">Template Type</Label>
                  <Select value={newTemplate.template_type} onValueChange={(value) => setNewTemplate({...newTemplate, template_type: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="review_reminder">Review Reminder</SelectItem>
                      <SelectItem value="welcome">Welcome</SelectItem>
                      <SelectItem value="newsletter">Newsletter</SelectItem>
                      <SelectItem value="custom">Custom</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="html-content">HTML Content</Label>
                  <Textarea
                    id="html-content"
                    value={newTemplate.html_content}
                    onChange={(e) => setNewTemplate({...newTemplate, html_content: e.target.value})}
                    placeholder="Enter HTML email content..."
                    rows={10}
                  />
                </div>

                <div>
                  <Label htmlFor="text-content">Text Content (Optional)</Label>
                  <Textarea
                    id="text-content"
                    value={newTemplate.text_content}
                    onChange={(e) => setNewTemplate({...newTemplate, text_content: e.target.value})}
                    placeholder="Enter plain text email content..."
                    rows={6}
                  />
                </div>

                <div className="flex items-center space-x-4">
                  <Switch
                    id="template-default"
                    checked={newTemplate.is_default}
                    onCheckedChange={(checked) => setNewTemplate({...newTemplate, is_default: checked})}
                  />
                  <Label htmlFor="template-default">Set as default template</Label>
                </div>

                <div className="flex items-center space-x-4">
                  <Switch
                    id="template-active"
                    checked={newTemplate.is_active}
                    onCheckedChange={(checked) => setNewTemplate({...newTemplate, is_active: checked})}
                  />
                  <Label htmlFor="template-active">Active</Label>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowCreateTemplate(false)}>Cancel</Button>
                <Button onClick={createTemplate}>Create Template</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog open={showSendReminder} onOpenChange={setShowSendReminder}>
            <DialogTrigger asChild>
              <Button variant="outline">Send Reminder</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Send Email Reminder</DialogTitle>
                <DialogDescription>
                  Send a review reminder to a customer
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div>
                  <Label htmlFor="campaign">Campaign</Label>
                  <Select value={newReminder.campaignId} onValueChange={(value) => setNewReminder({...newReminder, campaignId: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select campaign" />
                    </SelectTrigger>
                    <SelectContent>
                      {campaigns.map((campaign) => (
                        <SelectItem key={campaign.id} value={campaign.id}>
                          {campaign.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="customer-email">Customer Email</Label>
                  <Input
                    id="customer-email"
                    type="email"
                    value={newReminder.customerEmail}
                    onChange={(e) => setNewReminder({...newReminder, customerEmail: e.target.value})}
                    placeholder="customer@example.com"
                  />
                </div>
                <div>
                  <Label htmlFor="customer-name">Customer Name</Label>
                  <Input
                    id="customer-name"
                    value={newReminder.customerName}
                    onChange={(e) => setNewReminder({...newReminder, customerName: e.target.value})}
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <Label htmlFor="review-url">Review URL</Label>
                  <Input
                    id="review-url"
                    value={newReminder.reviewUrl}
                    onChange={(e) => setNewReminder({...newReminder, reviewUrl: e.target.value})}
                    placeholder="https://example.com/review"
                  />
                </div>
                <div>
                  <Label htmlFor="transaction-id">Transaction ID (Optional)</Label>
                  <Input
                    id="transaction-id"
                    value={newReminder.transactionId}
                    onChange={(e) => setNewReminder({...newReminder, transactionId: e.target.value})}
                    placeholder="TXN123456"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={sendReminder}>Send Reminder</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sent</CardTitle>
            <Send className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalSent}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Failed</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.totalFailed}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Opened</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalOpened}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Clicked</CardTitle>
            <MousePointer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalClicked}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reviews</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.totalReviews}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="campaigns" className="space-y-4">
        <TabsList>
          <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
          <TabsTrigger value="reminders">Reminders</TabsTrigger>
          <TabsTrigger value="tracking">Tracking Events</TabsTrigger>
        </TabsList>

        <TabsContent value="campaigns" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Email Campaigns</CardTitle>
              <CardDescription>Manage your email campaigns</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Template</TableHead>
                    <TableHead>CC Enabled</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {campaigns.map((campaign) => (
                    <TableRow key={campaign.id}>
                      <TableCell className="font-medium">{campaign.name}</TableCell>
                      <TableCell>{campaign.subject}</TableCell>
                      <TableCell>{campaign.template_name}</TableCell>
                      <TableCell>
                        <Badge variant={campaign.cc_enabled ? 'default' : 'secondary'}>
                          {campaign.cc_enabled ? 'Yes' : 'No'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={campaign.is_active ? 'default' : 'secondary'}>
                          {campaign.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(campaign.created_at).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reminders" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Email Reminders</CardTitle>
              <CardDescription>
                <div className="flex items-center gap-2">
                  <span>Filter by campaign:</span>
                  <Select value={selectedCampaign} onValueChange={setSelectedCampaign}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="All campaigns" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All campaigns</SelectItem>
                      {campaigns.map((campaign) => (
                        <SelectItem key={campaign.id} value={campaign.id}>
                          {campaign.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Reminder #</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Sent</TableHead>
                    <TableHead>Opened</TableHead>
                    <TableHead>Clicked</TableHead>
                    <TableHead>Review</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReminders.map((reminder) => (
                    <TableRow key={reminder.id}>
                      <TableCell className="font-medium">{reminder.customer_name || 'N/A'}</TableCell>
                      <TableCell>{reminder.customer_email}</TableCell>
                      <TableCell>#{reminder.reminder_number}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(reminder.status)}>
                          {reminder.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {reminder.sent_at ? new Date(reminder.sent_at).toLocaleDateString() : '-'}
                      </TableCell>
                      <TableCell>
                        {reminder.opened_at ? new Date(reminder.opened_at).toLocaleDateString() : '-'}
                      </TableCell>
                      <TableCell>
                        {reminder.clicked_at ? new Date(reminder.clicked_at).toLocaleDateString() : '-'}
                      </TableCell>
                      <TableCell>
                        {reminder.review_submitted_at ? 
                          <Badge className="bg-green-100 text-green-800">Yes</Badge> : 
                          <Badge variant="secondary">No</Badge>
                        }
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tracking" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Tracking Events</CardTitle>
              <CardDescription>Recent email tracking events</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Event Type</TableHead>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>IP Address</TableHead>
                    <TableHead>User Agent</TableHead>
                    <TableHead>Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {trackingEvents.map((event) => (
                    <TableRow key={event.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getEventTypeIcon(event.event_type)}
                          <span className="capitalize">{event.event_type}</span>
                        </div>
                      </TableCell>
                      <TableCell>{new Date(event.timestamp).toLocaleString()}</TableCell>
                      <TableCell>{event.ip_address || '-'}</TableCell>
                      <TableCell className="max-w-xs truncate">{event.user_agent || '-'}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {event.event_data?.template || 'N/A'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
