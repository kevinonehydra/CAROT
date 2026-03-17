import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, UserPlus, Loader2, Trash2, Mail } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export function TeamManagement() {
  const [inviteEmail, setInviteEmail] = useState('');
  const { profile, user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch team members (profiles in same org)
  const { data: members = [] } = useQuery({
    queryKey: ['team-members', profile?.organization_id],
    queryFn: async () => {
      if (!profile?.organization_id) return [];
      const { data, error } = await supabase
        .from('profiles')
        .select('id, user_id, full_name, email, avatar_url')
        .eq('organization_id', profile.organization_id);
      if (error) throw error;
      return data;
    },
    enabled: !!profile?.organization_id,
  });

  // Fetch pending invitations
  const { data: invitations = [] } = useQuery({
    queryKey: ['invitations', profile?.organization_id],
    queryFn: async () => {
      if (!profile?.organization_id) return [];
      const { data, error } = await supabase
        .from('invitations')
        .select('*')
        .eq('organization_id', profile.organization_id)
        .eq('status', 'pending');
      if (error) throw error;
      return data;
    },
    enabled: !!profile?.organization_id,
  });

  const inviteMutation = useMutation({
    mutationFn: async (email: string) => {
      if (!profile?.organization_id || !user) throw new Error('No org');
      const { error } = await supabase.from('invitations').insert({
        organization_id: profile.organization_id,
        email: email.toLowerCase().trim(),
        invited_by: user.id,
      });
      if (error) {
        if (error.code === '23505') throw new Error('This email has already been invited');
        throw error;
      }
    },
    onSuccess: () => {
      setInviteEmail('');
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
      toast({ title: 'Invitation sent', description: 'They can now sign up and join your organization.' });
    },
    onError: (err: any) => {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('invitations').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
      toast({ title: 'Invitation revoked' });
    },
  });

  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle className="font-mono text-base flex items-center gap-2">
          <Users className="w-4 h-4 text-primary" />
          Team Members
        </CardTitle>
        <CardDescription className="text-xs">
          Invite auditors and team members to your organization
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current members */}
        <div className="space-y-2">
          <Label className="font-mono text-xs text-muted-foreground">Active Members</Label>
          <div className="space-y-2">
            {members.map((m) => (
              <div key={m.id} className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30 border border-border">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-mono font-bold text-primary">
                    {(m.full_name || m.email || '?')[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-mono font-medium text-foreground">{m.full_name || 'Unnamed'}</p>
                    <p className="text-[10px] font-mono text-muted-foreground">{m.email}</p>
                  </div>
                </div>
                {m.user_id === user?.id && (
                  <Badge variant="secondary" className="font-mono text-[10px]">You</Badge>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Pending invitations */}
        {invitations.length > 0 && (
          <div className="space-y-2">
            <Label className="font-mono text-xs text-muted-foreground">Pending Invitations</Label>
            <div className="space-y-2">
              {invitations.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30 border border-border">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
                      <Mail className="w-3.5 h-3.5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-mono text-foreground">{inv.email}</p>
                      <p className="text-[10px] font-mono text-muted-foreground">
                        Invited · Expires {new Date(inv.expires_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                    onClick={() => deleteMutation.mutate(inv.id)}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Invite form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (inviteEmail.trim()) inviteMutation.mutate(inviteEmail);
          }}
          className="space-y-3"
        >
          <div className="space-y-2">
            <Label className="font-mono text-xs text-muted-foreground">Invite by Email</Label>
            <div className="flex gap-2">
              <Input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="colleague@company.com"
                className="font-mono text-sm bg-card h-10"
                required
              />
              <Button
                type="submit"
                size="sm"
                disabled={inviteMutation.isPending || !inviteEmail.trim()}
                className="gap-2 font-mono text-xs h-10 px-4"
              >
                {inviteMutation.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <UserPlus className="w-3.5 h-3.5" />
                )}
                Invite
              </Button>
            </div>
          </div>
          <p className="text-[10px] font-mono text-muted-foreground">
            They'll need to sign up with this email. They'll automatically join your organization.
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
