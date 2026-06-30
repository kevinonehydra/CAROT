import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import {
  Star,
  ShieldCheck,
  Trophy,
  MapPin,
  Mail,
  Phone,
  Building2,
  Calendar,
  Globe2,
  Loader2,
  Quote,
} from 'lucide-react';
import { computeVerification } from '@/lib/dc-marketplace';

// ---------------------------------------------------------------------------
// Part 16 — Provider Capability Passport
// A full, shareable profile view that consolidates a provider's passport,
// verification trust layer (Part 6) and reputation/reviews (Part 14) into a
// single deep-dive. Opens from any Find Partners card.
// ---------------------------------------------------------------------------

export interface PassportProvider {
  id: string;
  company_name: string;
  provider_type: string;
  continent: string;
  country: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  description?: string | null;
  specialist_category: string | null;
  operational_capacity_mw: number;
  planned_capacity_mw: number;
  is_leader: boolean;
  regions_served?: string[] | null;
  established_year?: number | null;
  company_size?: string | null;
  ownership_type?: string | null;
  contact_person?: string | null;
  verified?: boolean | null;
  capability_tags?: string[] | null;
  capabilities?: string[] | null;
  dc_experience?: string[] | null;
  standards_familiarity?: string[] | null;
  capacity_bands?: string[] | null;
  delivery_modes?: string[] | null;
  evidence_types?: string[] | null;
  sectors_served?: string[] | null;
  maturity_level?: string | null;
  reach?: string | null;
  availability?: string | null;
  verification_badges?: string[] | null;
  ownership_attributes?: string[] | null;
  avg_rating?: number | null;
  review_count?: number | null;
}

interface ReviewRow {
  id: string;
  reviewer_name: string | null;
  rating: number;
  quality_rating: number | null;
  communication_rating: number | null;
  timeliness_rating: number | null;
  title: string | null;
  comment: string | null;
  created_at: string;
}

function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          width={size}
          height={size}
          className={i <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground/40'}
        />
      ))}
    </span>
  );
}

function Section({ title, items }: { title: string; items?: string[] | null }) {
  if (!items || items.length === 0) return null;
  return (
    <div>
      <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mb-1.5">{title}</p>
      <div className="flex flex-wrap gap-1">
        {items.map((it) => (
          <Badge key={it} variant="outline" className="text-[10px] font-mono">{it}</Badge>
        ))}
      </div>
    </div>
  );
}

interface Props {
  provider: PassportProvider | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

export function ProviderProfileDialog({ provider, open, onOpenChange }: Props) {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !provider) return;
    let active = true;
    setLoading(true);
    supabase
      .from('dc_provider_reviews')
      .select('id,reviewer_name,rating,quality_rating,communication_rating,timeliness_rating,title,comment,created_at')
      .eq('provider_id', provider.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (!active) return;
        setReviews((data as ReviewRow[]) ?? []);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, provider]);

  if (!provider) return null;

  const v = computeVerification({
    verified: provider.verified,
    evidence_types: provider.evidence_types,
    verification_badges: provider.verification_badges,
  });
  const typeLabel =
    provider.provider_type === 'turnkey'
      ? 'Turnkey builder'
      : provider.provider_type === 'operator'
        ? 'Operator'
        : 'Specialist';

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

        {/* Header chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="outline" className="text-[10px] font-mono">{typeLabel}</Badge>
          {provider.specialist_category && (
            <Badge variant="outline" className="text-[10px] font-mono text-primary border-primary/40">{provider.specialist_category}</Badge>
          )}
          {provider.maturity_level && (
            <Badge variant="outline" className="text-[10px] font-mono border-sky-500/40 text-sky-400">{provider.maturity_level}</Badge>
          )}
          {provider.availability && (
            <Badge variant="outline" className="text-[10px] font-mono border-emerald-500/30 text-emerald-400">{provider.availability}</Badge>
          )}
          {(provider.review_count ?? 0) > 0 && (
            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-400">
              <Stars value={provider.avg_rating ?? 0} size={12} />
              {provider.avg_rating?.toFixed(1)} ({provider.review_count})
            </span>
          )}
        </div>

        {provider.description && (
          <p className="text-sm text-muted-foreground">{provider.description}</p>
        )}

        {/* Verification / trust */}
        {(v.tier !== 'Unverified' || v.awardedBadges.length > 0) && (
          <div className="rounded-md border border-emerald-500/20 bg-emerald-500/5 p-3 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge className="text-[10px] font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                <ShieldCheck className="w-3 h-3 mr-1" />{v.tier}
              </Badge>
              <span className="text-[10px] font-mono text-muted-foreground">Trust {v.trustScore} · Evidence {v.readiness}%</span>
            </div>
            {v.awardedBadges.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {v.awardedBadges.map((b) => (
                  <Badge key={b} variant="outline" className="text-[9px] font-mono border-emerald-500/30 text-emerald-400">{b}</Badge>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Identity quick facts */}
        <div className="grid grid-cols-2 gap-2 text-xs font-mono text-muted-foreground">
          <div className="flex items-center gap-1.5"><Globe2 className="w-3.5 h-3.5 text-primary" />{provider.continent}{provider.country ? ` · ${provider.country}` : ''}</div>
          {provider.established_year && <div className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-primary" />Est. {provider.established_year}</div>}
          {provider.company_size && <div className="flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5 text-primary" />{provider.company_size}</div>}
          {provider.reach && <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-primary" />{provider.reach}</div>}
        </div>

        {provider.provider_type === 'operator' && (
          <div className="flex gap-4 text-xs font-mono">
            <span className="text-emerald-400">{provider.operational_capacity_mw} MW operational</span>
            <span className="text-amber-400">{provider.planned_capacity_mw} MW planned</span>
          </div>
        )}

        <Separator />

        {/* Passport sections */}
        <div className="space-y-3">
          <Section title="Capabilities" items={provider.capability_tags?.length ? provider.capability_tags : provider.capabilities} />
          <Section title="Data center experience" items={provider.dc_experience} />
          <Section title="Standards familiarity" items={provider.standards_familiarity} />
          <Section title="Project capacity" items={provider.capacity_bands} />
          <Section title="Delivery modes" items={provider.delivery_modes} />
          <Section title="Sectors served" items={provider.sectors_served} />
          <Section title="Regions served" items={provider.regions_served} />
          <Section title="Evidence on file" items={provider.evidence_types} />
          <Section title="Inclusive economy" items={provider.ownership_attributes} />
        </div>

        {/* Contact */}
        {(provider.email || provider.phone || provider.contact_person || provider.address) && (
          <>
            <Separator />
            <div className="space-y-1.5">
              <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">Contact</p>
              {provider.contact_person && <p className="text-xs font-mono">{provider.contact_person}</p>}
              {provider.address && <p className="text-xs font-mono text-muted-foreground">{provider.address}</p>}
              <div className="flex flex-wrap gap-2">
                {provider.email && (
                  <Button asChild size="sm" variant="outline" className="h-7 text-xs font-mono">
                    <a href={`mailto:${provider.email}`}><Mail className="w-3 h-3 mr-1" />{provider.email}</a>
                  </Button>
                )}
                {provider.phone && (
                  <Button asChild size="sm" variant="outline" className="h-7 text-xs font-mono">
                    <a href={`tel:${provider.phone}`}><Phone className="w-3 h-3 mr-1" />{provider.phone}</a>
                  </Button>
                )}
              </div>
            </div>
          </>
        )}

        {/* Reviews */}
        <Separator />
        <div className="space-y-2">
          <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
            Reputation {reviews.length > 0 && `· ${reviews.length} review${reviews.length === 1 ? '' : 's'}`}
          </p>
          {loading ? (
            <div className="flex justify-center py-3"><Loader2 className="w-4 h-4 animate-spin text-primary" /></div>
          ) : reviews.length === 0 ? (
            <p className="text-xs text-muted-foreground">No reviews yet. Be the first to leave proof-based feedback.</p>
          ) : (
            <div className="space-y-2">
              {reviews.map((r) => (
                <div key={r.id} className="rounded-md border border-border p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Stars value={r.rating} size={12} />
                      {r.title && <span className="text-sm font-medium text-foreground">{r.title}</span>}
                    </div>
                    <span className="text-[10px] font-mono text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</span>
                  </div>
                  {r.comment && (
                    <p className="text-xs text-muted-foreground mt-1 flex gap-1.5">
                      <Quote className="w-3 h-3 shrink-0 mt-0.5" />{r.comment}
                    </p>
                  )}
                  <p className="text-[10px] font-mono text-muted-foreground mt-1.5">— {r.reviewer_name || 'Verified reviewer'}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
