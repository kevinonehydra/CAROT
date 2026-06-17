import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Building2, ArrowRight, Loader2, UserCheck } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';

const Onboarding = () => {
  const [orgName, setOrgName] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, refreshProfile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Check if user has a pending invitation
  const { data: invitation, isLoading: checkingInvite } = useQuery({
    queryKey: ['my-invitation', user?.email],
    queryFn: async () => {
      if (!user?.email) return null;
      const { data } = await supabase
        .from('invitations')
        .select('*, organizations(name)')
        .eq('status', 'pending')
        .limit(1)
        .maybeSingle();
      return data;
    },
    enabled: !!user?.email,
  });

  const handleAcceptInvite = async () => {
    if (!user || !invitation) return;
    setLoading(true);

    // Mark invitation as accepted FIRST — profile org linking requires an accepted invitation
    const { error: inviteError } = await supabase
      .from('invitations')
      .update({ status: 'accepted' })
      .eq('id', invitation.id);

    if (inviteError) {
      toast({ title: 'Error', description: inviteError.message, variant: 'destructive' });
      setLoading(false);
      return;
    }

    // Link profile to the invited org
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ organization_id: invitation.organization_id })
      .eq('user_id', user.id);

    if (profileError) {
      toast({ title: 'Error', description: profileError.message, variant: 'destructive' });
      setLoading(false);
      return;
    }

    await refreshProfile();
    setLoading(false);
    navigate('/', { replace: true });
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    const { data: org, error: orgError } = await supabase
      .from('organizations')
      .insert({ name: orgName, created_by: user.id })
      .select()
      .single();

    if (orgError) {
      toast({ title: 'Error', description: orgError.message, variant: 'destructive' });
      setLoading(false);
      return;
    }

    const { error: profileError } = await supabase
      .from('profiles')
      .update({ organization_id: org.id })
      .eq('user_id', user.id);

    if (profileError) {
      toast({ title: 'Error', description: profileError.message, variant: 'destructive' });
      setLoading(false);
      return;
    }

    await refreshProfile();
    setLoading(false);
    navigate('/', { replace: true });
  };

  if (checkingInvite) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  // Show accept invitation view if user has a pending invite
  if (invitation) {
    const orgName = (invitation as any).organizations?.name || 'an organization';
    return (
      <div className="min-h-screen bg-background bg-grid flex items-center justify-center p-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md space-y-8">
          <div className="text-center">
            <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center mx-auto mb-4 glow-primary">
              <UserCheck className="w-7 h-7 text-primary" />
            </div>
            <h1 className="font-mono text-xl font-bold text-foreground">You've Been Invited</h1>
            <p className="text-sm text-muted-foreground mt-1">
              You've been invited to join <span className="text-foreground font-medium">{orgName}</span>
            </p>
          </div>

          <Button
            onClick={handleAcceptInvite}
            disabled={loading}
            className="w-full gap-2 font-mono text-xs h-11"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Join Organization <ArrowRight className="w-3.5 h-3.5" /></>}
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background bg-grid flex items-center justify-center p-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center mx-auto mb-4 glow-primary">
            <Building2 className="w-7 h-7 text-primary" />
          </div>
          <h1 className="font-mono text-xl font-bold text-foreground">Set Up Your Organization</h1>
          <p className="text-sm text-muted-foreground mt-1">Create your company workspace to start auditing</p>
        </div>

        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-2">
            <Label className="font-mono text-xs text-muted-foreground flex items-center gap-2">
              <Building2 className="w-3 h-3" /> Company Name
            </Label>
            <Input
              value={orgName}
              onChange={e => setOrgName(e.target.value)}
              placeholder="Master Power Technologies"
              required
              className="font-mono text-sm bg-card h-11"
            />
          </div>
          <Button type="submit" disabled={loading || !orgName.trim()} className="w-full gap-2 font-mono text-xs h-11">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Create Workspace <ArrowRight className="w-3.5 h-3.5" /></>}
          </Button>
        </form>
      </motion.div>
    </div>
  );
};

export default Onboarding;
