import { Link } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Trophy, Share2, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { ProviderPassportContent, type PassportProvider } from '@/components/ProviderPassportContent';

// ---------------------------------------------------------------------------
// Part 16 — Provider Capability Passport (dialog view)
// Part 17 — adds a public, shareable link to /provider/:id
// ---------------------------------------------------------------------------

export type { PassportProvider };

interface Props {
  provider: PassportProvider | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

export function ProviderProfileDialog({ provider, open, onOpenChange }: Props) {
  if (!provider) return null;

  const publicUrl = `${window.location.origin}/provider/${provider.id}`;

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: provider.company_name, url: publicUrl });
        return;
      }
      await navigator.clipboard.writeText(publicUrl);
      toast.success('Public passport link copied to clipboard');
    } catch {
      /* user dismissed share sheet */
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-mono">
            {provider.company_name}
            {provider.is_leader && (
              <Badge variant="outline" className="text-[9px] font-mono border-amber-500/40 text-amber-400">
                <Trophy className="w-2.5 h-2.5 mr-1" />Leader
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription className="font-mono text-xs">
            Data center capability passport
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" className="h-7 text-xs font-mono" onClick={share}>
            <Share2 className="w-3 h-3 mr-1" />Share public link
          </Button>
          <Button asChild size="sm" variant="ghost" className="h-7 text-xs font-mono">
            <Link to={`/provider/${provider.id}`} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="w-3 h-3 mr-1" />Open public page
            </Link>
          </Button>
        </div>

        <ProviderPassportContent provider={provider} />
      </DialogContent>
    </Dialog>
  );
}
