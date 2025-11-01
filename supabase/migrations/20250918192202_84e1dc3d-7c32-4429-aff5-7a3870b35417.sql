-- Fix infinite recursion in team_members policies
-- Drop existing problematic policies first
DROP POLICY IF EXISTS "Team members can view team membership" ON public.team_members;
DROP POLICY IF EXISTS "Team owners and admins can manage members" ON public.team_members;

DROP POLICY IF EXISTS "Users can view their teams" ON public.teams;

-- Create security definer function to check team ownership
CREATE OR REPLACE FUNCTION public.is_team_owner(_team_id uuid, _user_id uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.teams 
    WHERE id = _team_id AND owner_id = _user_id
  );
$$ LANGUAGE SQL SECURITY DEFINER STABLE SET search_path = public;

-- Create security definer function to check team admin/owner role
CREATE OR REPLACE FUNCTION public.is_team_admin_or_owner(_team_id uuid, _user_id uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.teams 
    WHERE id = _team_id AND owner_id = _user_id
  ) OR EXISTS (
    SELECT 1 FROM public.team_members 
    WHERE team_id = _team_id AND user_id = _user_id AND role IN ('admin', 'owner')
  );
$$ LANGUAGE SQL SECURITY DEFINER STABLE SET search_path = public;

-- Create new non-recursive policies for team_members
CREATE POLICY "Team members can view team membership" 
ON public.team_members FOR SELECT 
USING (
  auth.uid() = user_id OR 
  public.is_team_owner(team_id, auth.uid()) OR
  public.is_team_admin_or_owner(team_id, auth.uid())
);

CREATE POLICY "Team owners and admins can manage members" 
ON public.team_members FOR ALL 
USING (
  public.is_team_owner(team_id, auth.uid()) OR
  public.is_team_admin_or_owner(team_id, auth.uid())
);

-- Fix teams policy
CREATE POLICY "Users can view their teams" 
ON public.teams FOR SELECT 
USING (
  auth.uid() = owner_id OR 
  auth.uid() IN (
    SELECT user_id FROM public.team_members 
    WHERE team_id = teams.id
  )
);