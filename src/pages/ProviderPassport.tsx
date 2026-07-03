import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, Trophy, ArrowLeft, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { ProviderPassportContent, type PassportProvider } from '@/components/ProviderPassportContent';

// ---------------------------------------------------------------------------
// Part 17 — Public, shareable Provider Capability Passport page.
// Accessible without signing in at /provider/:id so providers can share a
// trusted profile link and search engines / ChatGPT can read it.
// ---------------------------------------------------------------------------

export default function ProviderPassport() {
  const { id } = useParams<{ id: string }>();

  const { data: provider, isLoading, error } = useQuery({
    queryKey: ['public_provider', id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dc_providers_public')
        .select('*')
        .eq('id', id!)
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      // Contact details only returned to the owner or turnkey builders.
      const { data: contacts } = await supabase.rpc('get_provider_contacts');
      const c = ((contacts ?? []) as { id: string; email: string | null; phone: string | null; address: string | null }[])
        .find((x) => x.id === id);
      return {
        ...(data as Record<string, unknown>),
        email: c?.email ?? null,
        phone: c?.phone ?? null,
        address: c?.address ?? null,
      } as unknown as PassportProvider;
    },
  });

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: provider?.company_name ?? 'Provider passport', url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard');
    } catch {
      /* dismissed */
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>
          {provider ? `${provider.company_name} — Data Center Capability Passport | CAROT` : 'Provider Passport | CAROT'}
        </title>
        <meta
          name="description"
          content={
            provider
              ? `${provider.company_name} is a ${provider.continent} data center ${provider.provider_type} on CAROT. View verified capabilities, standards, capacity and reputation.`
              : 'Verified data center provider capability passport on CAROT.'
          }
        />
        <link rel="canonical" href={`${window.location.origin}/provider/${id}`} />
      </Helmet>

      <header className="border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <Button asChild variant="ghost" size="sm" className="h-8 text-xs font-mono">
            <Link to="/marketplace"><ArrowLeft className="w-3.5 h-3.5 mr-1" />CAROT Marketplace</Link>
          </Button>
          {provider && (
            <Button variant="outline" size="sm" className="h-8 text-xs font-mono" onClick={share}>
              <Share2 className="w-3.5 h-3.5 mr-1" />Share
            </Button>
          )}
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
        ) : error || !provider ? (
          <Card>
            <CardContent className="py-12 text-center space-y-3">
              <p className="text-sm font-mono text-muted-foreground">This provider passport is not available.</p>
              <Button asChild size="sm" variant="outline" className="font-mono">
                <Link to="/marketplace">Browse the marketplace</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <article className="space-y-4">
            <h1 className="flex items-center gap-2 text-2xl font-mono font-bold text-foreground">
              {provider.company_name}
              {provider.is_leader && (
                <Badge variant="outline" className="text-[9px] font-mono border-amber-500/40 text-amber-400">
                  <Trophy className="w-2.5 h-2.5 mr-1" />Leader
                </Badge>
              )}
            </h1>
            <p className="text-xs font-mono text-muted-foreground -mt-2">Data center capability passport</p>
            <ProviderPassportContent provider={provider} />
          </article>
        )}
      </main>
    </div>
  );
}
