import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { 
  Users, 
  UserPlus, 
  Mail, 
  Crown, 
  Shield, 
  User,
  MoreVertical,
  Trash2
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TeamMember {
  id: string;
  user_id: string;
  role: string;
  invited_at: string;
  joined_at: string | null;
}

interface Team {
  id: string;
  name: string;
  owner_id: string;
  team_members: TeamMember[];
}

const Team = () => {
  const { user, userRole } = useAuth();
  const { toast } = useToast();
  const [team, setTeam] = useState<Team | null>(null);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('member');

  useEffect(() => {
    const fetchTeam = async () => {
      if (!user) return;
      
      try {
        // Fetch team data where user is owner or member
        const { data: teamData } = await supabase
          .from('teams')
          .select(`
            *,
            team_members (
              id,
              user_id,
              role,
              invited_at,
              joined_at
            )
          `)
          .eq('owner_id', user.id)
          .single();
          
        setTeam(teamData);
      } catch (error) {
        console.error('Error fetching team:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchTeam();
  }, [user]);

  const createTeam = async () => {
    if (!user) return;
    
    try {
      const teamName = `${user.user_metadata?.full_name || 'User'}'s Team`;
      
      const { data: newTeam, error } = await supabase
        .from('teams')
        .insert({
          name: teamName,
          owner_id: user.id
        })
        .select()
        .single();
        
      if (error) throw error;
      
      // Add owner as team member
      await supabase
        .from('team_members')
        .insert({
          team_id: newTeam.id,
          user_id: user.id,
          role: 'owner',
          joined_at: new Date().toISOString()
        });
        
      toast({
        title: "Team Created",
        description: "Your team has been created successfully!",
      });
      
      // Refresh team data
      window.location.reload();
    } catch (error) {
      console.error('Error creating team:', error);
      toast({
        title: "Error",
        description: "Failed to create team. Please try again.",
        variant: "destructive"
      });
    }
  };

  const inviteMember = async () => {
    if (!team || !inviteEmail.trim()) return;
    
    try {
      // In a real implementation, this would send an email invitation
      toast({
        title: "Invitation Sent",
        description: `Invitation sent to ${inviteEmail}`,
      });
      
      setInviteEmail('');
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send invitation.",
        variant: "destructive"
      });
    }
  };

  const removeMember = async (memberId: string) => {
    try {
      const { error } = await supabase
        .from('team_members')
        .delete()
        .eq('id', memberId);
        
      if (error) throw error;
      
      toast({
        title: "Member Removed",
        description: "Team member has been removed successfully.",
      });
      
      // Refresh team data
      window.location.reload();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to remove team member.",
        variant: "destructive"
      });
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'owner':
        return <Crown className="h-4 w-4" />;
      case 'admin':
        return <Shield className="h-4 w-4" />;
      default:
        return <User className="h-4 w-4" />;
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'owner':
        return 'default';
      case 'admin':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-pulse">Loading team information...</div>
      </div>
    );
  }

  // Show upgrade prompt for users without teams access
  if (userRole === 'user') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Team Management</h1>
          <p className="text-muted-foreground">Collaborate with your team members</p>
        </div>

        <Card>
          <CardHeader className="text-center">
            <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <CardTitle>Team Features Not Available</CardTitle>
            <CardDescription>
              Team collaboration is available with paid plans. Upgrade to start collaborating with your team.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button>Upgrade to Pro</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Team Management</h1>
          <p className="text-muted-foreground">Create and manage your team</p>
        </div>

        <Card>
          <CardHeader className="text-center">
            <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <CardTitle>No Team Found</CardTitle>
            <CardDescription>
              Create a team to start collaborating with other users and manage your wheels together.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button onClick={createTeam}>
              <UserPlus className="mr-2 h-4 w-4" />
              Create Team
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isOwner = team.owner_id === user?.id;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold gradient-text">Team Management</h1>
        <p className="text-muted-foreground">Manage your team members and collaboration</p>
      </div>

      {/* Team Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            {team.name}
          </CardTitle>
          <CardDescription>
            {team.team_members.length} team member{team.team_members.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Invite Member */}
      {isOwner && (
        <Card>
          <CardHeader>
            <CardTitle>Invite Team Member</CardTitle>
            <CardDescription>Add new members to your team</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <Label htmlFor="invite-email">Email Address</Label>
                <Input
                  id="invite-email"
                  type="email"
                  placeholder="Enter email address"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />
              </div>
              <div className="w-32">
                <Label htmlFor="invite-role">Role</Label>
                <select
                  id="invite-role"
                  className="w-full px-3 py-2 border rounded-md"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                >
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <Button onClick={inviteMember} disabled={!inviteEmail.trim()}>
              <Mail className="mr-2 h-4 w-4" />
              Send Invitation
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Team Members */}
      <Card>
        <CardHeader>
          <CardTitle>Team Members</CardTitle>
          <CardDescription>Current team members and their roles</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {team.team_members.map((member) => (
              <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-medium">
                      Team Member
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {member.joined_at ? 'Active member' : 'Pending invitation'}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Badge 
                    variant={getRoleBadgeVariant(member.role)}
                    className="flex items-center gap-1"
                  >
                    {getRoleIcon(member.role)}
                    {member.role}
                  </Badge>
                  
                  {isOwner && member.user_id !== user?.id && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => removeMember(member.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Remove Member
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Team;