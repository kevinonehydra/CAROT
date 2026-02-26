import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Building2, ArrowRight, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/hooks/use-toast';

const Onboarding = () => {
  const [orgName, setOrgName] = useState('');
  const [loading, setLoading] = useState(false);
  const { user, refreshProfile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    // Create org
    const { data: org, error: orgError } = await supabase
      .from('organizations')
      .insert({ name: orgName })
      .select()
      .single();

    if (orgError) {
      toast({ title: 'Error', description: orgError.message, variant: 'destructive' });
      setLoading(false);
      return;
    }

    // Link profile to org
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ organization_id: org.id })
      .eq('user_id', user.id);

    if (profileError) {
      toast({ title: 'Error', description: profileError.message, variant: 'destructive' });
      setLoading(false);
      return;
    }

    // Give user admin role for their org
    // The default 'member' role was set on signup, add 'admin' too
    await supabase.from('user_roles').insert({ user_id: user.id, role: 'admin' });

    await refreshProfile();
    setLoading(false);
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen bg-background bg-grid flex items-center justify-center p-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center mx-auto mb-4 glow-primary">
            <Building2 className="w-7 h-7 text-primary" />
          </div>
          <h2 className="font-mono text-xl font-bold text-foreground">Set Up Your Organization</h2>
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
