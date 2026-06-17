import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Building2, Save, Loader2, Upload } from 'lucide-react';
import { TeamManagement } from '@/components/TeamManagement';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const Settings = () => {
  const navigate = useNavigate();
  const { profile, refreshProfile } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [orgName, setOrgName] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const { data: org, isLoading } = useQuery({
    queryKey: ['organization', profile?.organization_id],
    queryFn: async () => {
      if (!profile?.organization_id) return null;
      const { data, error } = await supabase
        .from('organizations')
        .select('*')
        .eq('id', profile.organization_id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!profile?.organization_id,
  });

  // Only set orgName from fetched data if user hasn't edited yet
  const displayName = orgName !== null ? orgName : (org?.name ?? '');
  const hasChanges = displayName !== (org?.name ?? '');

  const updateOrgMutation = useMutation({
    mutationFn: async (name: string) => {
      if (!profile?.organization_id) return;
      const { error } = await supabase
        .from('organizations')
        .update({ name })
        .eq('id', profile.organization_id);
      if (error) throw error;
    },
    onSuccess: () => {
      setOrgName(null); // Reset to track from server again
      queryClient.invalidateQueries({ queryKey: ['organization'] });
      toast({ title: 'Updated', description: 'Organization name saved.' });
    },
    onError: (err: any) => {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    },
  });

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile?.organization_id) return;
    setUploading(true);

    const ext = file.name.split('.').pop();
    const path = `${profile.organization_id}/logo.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('logos')
      .upload(path, file, { upsert: true });

    if (uploadError) {
      toast({ title: 'Upload failed', description: uploadError.message, variant: 'destructive' });
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from('logos').getPublicUrl(path);

    const { error: updateError } = await supabase
      .from('organizations')
      .update({ logo_url: urlData.publicUrl })
      .eq('id', profile.organization_id);

    if (updateError) {
      toast({ title: 'Error', description: updateError.message, variant: 'destructive' });
    } else {
      queryClient.invalidateQueries({ queryKey: ['organization'] });
      toast({ title: 'Logo updated' });
    }
    setUploading(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background bg-grid">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between h-14">
          <Button variant="ghost" size="sm" onClick={() => navigate('/')} className="gap-2 font-mono text-xs">
            <ArrowLeft className="w-3.5 h-3.5" />
            Dashboard
          </Button>
          <h1 className="font-mono text-sm font-bold text-foreground">Organization Settings</h1>
          <div className="w-24" />
        </div>
      </header>

      <main className="container py-8 max-w-2xl space-y-6">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          {/* Organization Details */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="font-mono text-base flex items-center gap-2">
                <Building2 className="w-4 h-4 text-primary" />
                Organization
              </CardTitle>
              <CardDescription className="text-xs">Manage your workspace details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Logo */}
              <div className="space-y-2">
                <Label className="font-mono text-xs text-muted-foreground">Logo</Label>
                <div className="flex items-center gap-4">
                  {org?.logo_url ? (
                    <img src={org.logo_url} alt={`${org?.name ?? 'Organization'} logo`} className="w-14 h-14 rounded-lg object-contain border border-border bg-card" />
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-primary/10 flex items-center justify-center border border-border">
                      <Building2 className="w-6 h-6 text-primary/50" />
                    </div>
                  )}
                  <label className="cursor-pointer">
                    <Button variant="outline" size="sm" className="font-mono text-xs gap-2" asChild disabled={uploading}>
                      <span>
                        {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                        {uploading ? 'Uploading...' : 'Upload Logo'}
                      </span>
                    </Button>
                    <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                  </label>
                </div>
              </div>

              {/* Name */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateOrgMutation.mutate(displayName);
                }}
                className="space-y-3"
              >
                <div className="space-y-2">
                  <Label className="font-mono text-xs text-muted-foreground">Organization Name</Label>
                  <Input
                    value={displayName}
                    onChange={(e) => setOrgName(e.target.value)}
                    className="font-mono text-sm bg-card h-10"
                    required
                  />
                </div>
                <Button
                  type="submit"
                  size="sm"
                  disabled={updateOrgMutation.isPending || !hasChanges}
                  className="gap-2 font-mono text-xs"
                >
                  {updateOrgMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  Save Changes
                </Button>
              </form>
            </CardContent>
          </Card>
          {/* Team Management */}
          <TeamManagement />
        </motion.div>
      </main>
    </div>
  );
};

export default Settings;
