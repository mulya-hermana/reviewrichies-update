import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { QrCode, Gift, Users, Eye, CheckCircle, Clock, TrendingUp, Calendar } from 'lucide-react';

interface RewardQRCode {
  id: string;
  customer_email: string;
  customer_name?: string;
  transaction_id?: string;
  reward_type: string;
  reward_title: string;
  reward_description?: string;
  reward_value?: string;
  qr_token: string;
  qr_code_url: string;
  scan_url: string;
  is_claimed: boolean;
  claimed_at?: string;
  claimed_by?: string;
  expires_at: string;
  created_at: string;
}

interface QRScanEvent {
  id: string;
  qr_code_id: string;
  scan_type: string;
  ip_address?: string;
  user_agent?: string;
  scan_result: any;
  timestamp: string;
}

export default function QRRewards() {
  const [qrCodes, setQrCodes] = useState<RewardQRCode[]>([]);
  const [scanEvents, setScanEvents] = useState<QRScanEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateQR, setShowCreateQR] = useState(false);
  const { toast } = useToast();

  const [newQR, setNewQR] = useState({
    customerEmail: '',
    customerName: '',
    transactionId: '',
    rewardType: 'gift',
    rewardTitle: '',
    rewardDescription: '',
    rewardValue: '',
    expiresInDays: 30
  });

  useEffect(() => {
    fetchQRCodes();
    fetchScanEvents();
  }, []);

  const fetchQRCodes = async () => {
    try {
      const { data, error } = await supabase
        .from('reward_qr_codes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setQrCodes(data || []);
    } catch (error: any) {
      toast({
        title: 'Error fetching QR codes',
        description: error.message,
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchScanEvents = async () => {
    try {
      const { data, error } = await supabase
        .from('qr_scan_events')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(100);

      if (error) throw error;
      setScanEvents(data || []);
    } catch (error: any) {
      toast({
        title: 'Error fetching scan events',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const generateQRCode = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('generate-reward-qr', {
        body: newQR
      });

      if (error) throw error;
      
      if (data.success) {
        fetchQRCodes();
        setShowCreateQR(false);
        setNewQR({
          customerEmail: '',
          customerName: '',
          transactionId: '',
          rewardType: 'gift',
          rewardTitle: '',
          rewardDescription: '',
          rewardValue: '',
          expiresInDays: 30
        });
        
        toast({
          title: 'QR Code generated successfully',
          description: 'Reward QR code has been created and sent to the customer.'
        });
      } else {
        throw new Error(data.error);
      }
    } catch (error: any) {
      toast({
        title: 'Error generating QR code',
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const getStatusColor = (isClaimed: boolean, expiresAt: string) => {
    if (isClaimed) return 'bg-green-100 text-green-800';
    if (new Date(expiresAt) < new Date()) return 'bg-red-100 text-red-800';
    return 'bg-blue-100 text-blue-800';
  };

  const getStatusText = (isClaimed: boolean, expiresAt: string) => {
    if (isClaimed) return 'Claimed';
    if (new Date(expiresAt) < new Date()) return 'Expired';
    return 'Active';
  };

  const getRewardTypeIcon = (type: string) => {
    switch (type) {
      case 'gift': return <Gift className="h-4 w-4" />;
      case 'discount': return <TrendingUp className="h-4 w-4" />;
      default: return <QrCode className="h-4 w-4" />;
    }
  };

  const stats = {
    totalGenerated: qrCodes.length,
    totalClaimed: qrCodes.filter(qr => qr.is_claimed).length,
    totalExpired: qrCodes.filter(qr => !qr.is_claimed && new Date(qr.expires_at) < new Date()).length,
    totalActive: qrCodes.filter(qr => !qr.is_claimed && new Date(qr.expires_at) >= new Date()).length,
    totalScans: scanEvents.length,
    uniqueScanners: new Set(scanEvents.map(event => event.ip_address)).size
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">QR Code Rewards</h1>
          <p className="text-muted-foreground">Manage reward QR codes and track claims</p>
        </div>
        <Dialog open={showCreateQR} onOpenChange={setShowCreateQR}>
          <DialogTrigger asChild>
            <Button>Generate QR Code</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Generate Reward QR Code</DialogTitle>
              <DialogDescription>
                Create a new QR code for customer rewards
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="customer-email">Customer Email *</Label>
                  <Input
                    id="customer-email"
                    type="email"
                    value={newQR.customerEmail}
                    onChange={(e) => setNewQR({...newQR, customerEmail: e.target.value})}
                    placeholder="customer@example.com"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="customer-name">Customer Name</Label>
                  <Input
                    id="customer-name"
                    value={newQR.customerName}
                    onChange={(e) => setNewQR({...newQR, customerName: e.target.value})}
                    placeholder="John Doe"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="transaction-id">Transaction ID</Label>
                <Input
                  id="transaction-id"
                  value={newQR.transactionId}
                  onChange={(e) => setNewQR({...newQR, transactionId: e.target.value})}
                  placeholder="TXN123456"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="reward-type">Reward Type</Label>
                  <Select value={newQR.rewardType} onValueChange={(value) => setNewQR({...newQR, rewardType: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gift">Gift</SelectItem>
                      <SelectItem value="discount">Discount</SelectItem>
                      <SelectItem value="voucher">Voucher</SelectItem>
                      <SelectItem value="points">Points</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="reward-title">Reward Title *</Label>
                  <Input
                    id="reward-title"
                    value={newQR.rewardTitle}
                    onChange={(e) => setNewQR({...newQR, rewardTitle: e.target.value})}
                    placeholder="Free Coffee"
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="reward-description">Reward Description</Label>
                <Textarea
                  id="reward-description"
                  value={newQR.rewardDescription}
                  onChange={(e) => setNewQR({...newQR, rewardDescription: e.target.value})}
                  placeholder="Enjoy a free coffee on your next visit"
                />
              </div>

              <div>
                <Label htmlFor="reward-value">Reward Value</Label>
                <Input
                  id="reward-value"
                  value={newQR.rewardValue}
                  onChange={(e) => setNewQR({...newQR, rewardValue: e.target.value})}
                  placeholder="$5.00 or 10% off"
                />
              </div>

              <div>
                <Label htmlFor="expires-in-days">Expires In (Days)</Label>
                <Input
                  id="expires-in-days"
                  type="number"
                  value={newQR.expiresInDays}
                  onChange={(e) => setNewQR({...newQR, expiresInDays: parseInt(e.target.value)})}
                  placeholder="30"
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={generateQRCode}>Generate QR Code</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Generated</CardTitle>
            <QrCode className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalGenerated}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <Gift className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.totalActive}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Claimed</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.totalClaimed}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expired</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.totalExpired}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Scans</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalScans}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unique Scanners</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.uniqueScanners}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="qrcodes" className="space-y-4">
        <TabsList>
          <TabsTrigger value="qrcodes">QR Codes</TabsTrigger>
          <TabsTrigger value="scans">Scan Events</TabsTrigger>
        </TabsList>

        <TabsContent value="qrcodes" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Reward QR Codes</CardTitle>
              <CardDescription>Manage your reward QR codes</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Reward</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Expires</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {qrCodes.map((qr) => (
                    <TableRow key={qr.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{qr.customer_name || 'N/A'}</div>
                          <div className="text-sm text-muted-foreground">{qr.customer_email}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{qr.reward_title}</div>
                          <div className="text-sm text-muted-foreground">{qr.reward_description}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getRewardTypeIcon(qr.reward_type)}
                          <span className="capitalize">{qr.reward_type}</span>
                        </div>
                      </TableCell>
                      <TableCell>{qr.reward_value || '-'}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(qr.is_claimed, qr.expires_at)}>
                          {getStatusText(qr.is_claimed, qr.expires_at)}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(qr.expires_at).toLocaleDateString()}</TableCell>
                      <TableCell>{new Date(qr.created_at).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(qr.qr_code_url, '_blank')}
                          >
                            View QR
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigator.clipboard.writeText(qr.scan_url)}
                          >
                            Copy Link
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scans" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>QR Scan Events</CardTitle>
              <CardDescription>Recent QR code scanning activity</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Scan Type</TableHead>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>IP Address</TableHead>
                    <TableHead>User Agent</TableHead>
                    <TableHead>Result</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {scanEvents.map((event) => (
                    <TableRow key={event.id}>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {event.scan_type}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(event.timestamp).toLocaleString()}</TableCell>
                      <TableCell>{event.ip_address || '-'}</TableCell>
                      <TableCell className="max-w-xs truncate">
                        {event.user_agent || '-'}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {event.scan_result?.status || 'N/A'}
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
