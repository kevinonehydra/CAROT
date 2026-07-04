import { useState, useRef, type Dispatch, type SetStateAction } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth-context';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { ArrowLeft, Globe2, Calculator, Building2, Trophy, Loader2, Plus, ExternalLink, Sparkles, MapPin, Snowflake, AlertTriangle, CheckCircle2, Layers, Lock, Trash2, Upload, Download, FileText, Eye, ShieldCheck, Users, Sprout, HeartHandshake, Megaphone, ClipboardCheck, BrainCircuit, UserRound, GraduationCap, MessageSquareQuote, Star, BarChart3, Package, Ship, X, FlaskConical } from 'lucide-react';
import {
  COOLING_OPTIONS, BUILD_OPTIONS, READINESS_ITEMS,
  estimateCost, computeReadiness, formatUsd, coolingAdvice,
  type CoolingType, type BuildType,
} from '@/lib/dc-planner';
import {
  CONTINENTS, SPECIALIST_CAPABILITIES, SPECIALIST_GROUPS, TURNKEY_CAPABILITIES, OPERATOR_CAPABILITIES,
  PROVIDER_TYPES, SPECIALIST_CATEGORIES, FREIGHT_TYPES, isFullMepScope, type Continent, type ProviderType,
  CAPABILITY_TAGS, DC_EXPERIENCE, SECTORS_SERVED, STANDARDS_FAMILIARITY, CAPACITY_BANDS,
  DELIVERY_MODES, EVIDENCE_TYPES, MATURITY_LEVELS, REACH_LEVELS, AVAILABILITY_OPTIONS,
  COMPANY_SIZES, OWNERSHIP_TYPES, OWNERSHIP_ATTRIBUTES, VERIFICATION_BADGES,
  computeProviderScore, computeMatch, loadToCapacityBand, type MatchContext,
  assembleBuildTeam, type TeamProviderInput,
  buildInclusiveEconomy, type InclusiveProviderInput,
  computeVerification, type GapProviderInput, type IntelProviderInput,
  computeTier, TIER_META,

} from '@/lib/dc-marketplace';

import DataCenterGlobe, { type ContinentLeader } from '@/components/DataCenterGlobe';
import OpportunityBoard from '@/components/OpportunityBoard';
import { AuditGapMatch } from '@/components/AuditGapMatch';
import { IntelligenceLayer } from '@/components/IntelligenceLayer';
import { CapabilityMap } from '@/components/CapabilityMap';
import TalentMarketplace from '@/components/TalentMarketplace';
import SupplierExchange from '@/components/SupplierExchange';
import ShippingMarketplace from '@/components/ShippingMarketplace';
import AcademyDirectory from '@/components/AcademyDirectory';
import VerificationCenter from '@/components/VerificationCenter';
import ReviewsCenter from '@/components/ReviewsCenter';
import ProviderAnalytics from '@/components/ProviderAnalytics';

import NotificationBell from '@/components/NotificationBell';
import InsightsDigest from '@/components/InsightsDigest';
import { ProviderProfileDialog } from '@/components/ProviderProfileDialog';
import HubOverview from '@/components/HubOverview';
import { SAMPLE_PROVIDERS } from '@/lib/sample-providers';
import ThemeToggle from '@/components/ThemeToggle';

// Tabs grouped into the logical data-center journey: understand -> plan -> source & build -> verify -> intelligence -> grow -> manage.
const TAB_GROUPS = [
  {
    label: 'Preview',
    items: [
      { value: 'sample', title: 'Sample Data (Demo)', icon: FlaskConical },
    ],
  },
  {
    label: 'Overview',
    items: [
      { value: 'insights', title: 'Insights', icon: Sparkles },
    ],
  },
  {
    label: '1 · Plan & Design',
    items: [
      { value: 'site', title: 'Site Selection', icon: MapPin },
      { value: 'plan', title: 'Plan & Cost', icon: Calculator },
      { value: 'expand', title: 'Expansion Specs', icon: Layers },
    ],
  },
  {
    label: '2 · Source & Build',
    items: [
      { value: 'match', title: 'CAROT Match', icon: Sparkles },
      { value: 'team', title: 'Build Team', icon: Users },
      { value: 'find', title: 'Find Partners', icon: Globe2 },
      { value: 'opportunities', title: 'Opportunities', icon: Megaphone },
      { value: 'inclusive', title: 'Inclusive Economy', icon: Sprout },
    ],
  },
  {
    label: '3 · Verify & Trust',
    items: [
      { value: 'gaps', title: 'Audit Gaps', icon: ClipboardCheck },
      { value: 'verify', title: 'Verification', icon: ShieldCheck },
      { value: 'reviews', title: 'Reviews', icon: MessageSquareQuote },
    ],
  },
  {
    label: '4 · Intelligence',
    items: [
      { value: 'intel', title: 'Intelligence', icon: BrainCircuit },
      { value: 'capmap', title: 'Capability Map', icon: MapPin },
      { value: 'analytics', title: 'My Analytics', icon: BarChart3 },
    ],
  },
  {
    label: '5 · Grow & Learn',
    items: [
      { value: 'talent', title: 'Specialist Talent', icon: UserRound },
      { value: 'supply', title: 'Supplier Pricing', icon: Package },
      { value: 'shipping', title: 'Global Shipping Network', icon: Ship },
      { value: 'academy', title: 'Academy', icon: GraduationCap },


    ],
  },
  {
    label: 'Your Company',
    items: [
      { value: 'list', title: 'List Your Company', icon: Building2 },
    ],
  },
] as const;



interface Provider {
  id: string;
  created_by: string;
  company_name: string;
  provider_type: ProviderType;
  continent: string;
  country: string | null;
  years_experience: number;
  project_count: number;
  total_project_value: number;
  capabilities: string[];
  freight_types?: string[] | null;
  logo_url?: string | null;
  description: string | null;
  website: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  specialist_category: string | null;
  operational_capacity_mw: number;
  planned_capacity_mw: number;
  score: number;
  is_leader: boolean;
  // Part 1 — capability passport
  regions_served?: string[] | null;
  established_year?: number | null;
  company_size?: string | null;
  ownership_type?: string | null;
  contact_person?: string | null;
  verified?: boolean | null;
  capability_tags?: string[] | null;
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


const TENANT_TYPES = [
  { value: 'hyperscaler', label: 'Hyperscaler', desc: 'Cloud-scale, 100+ MW, large land bank' },
  { value: 'enterprise', label: 'Enterprise', desc: 'Single-company private facility' },
  { value: 'colocation', label: 'Colocation', desc: 'Carrier-neutral, multi-tenant' },
  { value: 'edge', label: 'Edge', desc: 'Small, low-latency, near users' },
  { value: 'sovereign', label: 'Sovereign / Government', desc: 'Data residency, max security' },
];

// Structured site-selection questionnaire. Owners answer guided questions
// (mostly yes/no) instead of free-typing every hazard. Each question maps to a
// TIA-942-B Annex E site rule. For yes/no questions, `riskAnswer` marks which
// answer is the red flag so we can summarise hazards for the AI advisor.
type SiteQType = 'text' | 'yesno' | 'select';
interface SiteQuestion {
  key: string;
  label: string;
  type: SiteQType;
  placeholder?: string;
  options?: { value: string; label: string }[];
  riskAnswer?: 'yes' | 'no';
  required?: boolean;
}
interface SiteSectionDef {
  title: string;
  blurb: string;
  questions: SiteQuestion[];
}

const SITE_SECTIONS: SiteSectionDef[] = [
  {
    title: '1 · Organisation & site basics',
    blurb: 'Who is building, and where.',
    questions: [
      { key: 'orgName', label: 'Organisation name', type: 'text', placeholder: 'e.g. Acme Cloud Ltd' },
      { key: 'location', label: 'Site location (city / country) *', type: 'text', placeholder: 'e.g. Nairobi, Kenya', required: true },
      {
        key: 'landSize', label: 'Available land size', type: 'select', options: [
          { value: 'under-1ha', label: 'Under 1 hectare' },
          { value: '1-3ha', label: '1 – 3 hectares' },
          { value: '3-10ha', label: '3 – 10 hectares' },
          { value: 'over-10ha', label: 'Over 10 hectares' },
        ],
      },
      { key: 'landSecured', label: 'Is the land secured (owned or under option)?', type: 'yesno', riskAnswer: 'no' },
      { key: 'zoning', label: 'Is the land zoned / permitted for data-centre use?', type: 'yesno', riskAnswer: 'no' },
      { key: 'environmentalPermit', label: 'Is an environmental / construction permit in place or feasible?', type: 'yesno', riskAnswer: 'no' },
    ],
  },
  {
    title: '2 · Power, connectivity & utilities',
    blurb: 'The lifelines of the facility.',
    questions: [
      {
        key: 'powerFeeds', label: 'Utility power feeds available', type: 'select', options: [
          { value: 'none', label: 'No grid power yet' },
          { value: 'single', label: 'Single feed' },
          { value: 'dual-feed', label: 'Dual feed (one substation)' },
          { value: 'dual-substation', label: 'Dual feed from two substations' },
        ],
      },
      { key: 'powerCapacity', label: 'Power capacity available (MW)', type: 'text', placeholder: 'e.g. 20' },
      {
        key: 'gridTimeline', label: 'When can grid power be delivered?', type: 'select', options: [
          { value: 'now', label: 'Available now' },
          { value: 'under-12', label: 'Within 12 months' },
          { value: '12-24', label: '12 – 24 months' },
          { value: 'over-24', label: 'More than 24 months' },
          { value: 'unknown', label: 'Unknown' },
        ],
      },
      { key: 'onsiteGeneration', label: 'Is on-site / backup generation feasible (space & fuel access)?', type: 'yesno', riskAnswer: 'no' },
      {
        key: 'fiberCarriers', label: 'Fibre carriers reaching the site', type: 'select', options: [
          { value: '0', label: 'None' },
          { value: '1', label: '1 carrier' },
          { value: '2', label: '2 carriers' },
          { value: '3plus', label: '3 or more carriers' },
        ],
      },
      { key: 'fiberDiverse', label: 'Are physically diverse fibre routes available?', type: 'yesno', riskAnswer: 'no' },
      {
        key: 'waterSource', label: 'Water source for cooling', type: 'select', options: [
          { value: 'none', label: 'No reliable source' },
          { value: 'municipal', label: 'Municipal supply' },
          { value: 'borehole', label: 'Borehole / well' },
          { value: 'both', label: 'Municipal + borehole' },
        ],
      },
      { key: 'roadAccess', label: 'Is there suitable heavy-vehicle road access?', type: 'yesno', riskAnswer: 'no' },
    ],
  },
  {
    title: '3 · Hazard & proximity screening (TIA-942 Annex E)',
    blurb: 'A "Yes" here is usually a red flag. Answer honestly — these can disqualify a site.',
    questions: [
      { key: 'floodPlain', label: 'Is the site within a 100-year flood plain?', type: 'yesno', riskAnswer: 'yes' },
      { key: 'earthquakeFault', label: 'Is the site near a known earthquake fault?', type: 'yesno', riskAnswer: 'yes' },
      { key: 'landslide', label: 'Is it on a hillside with landslide / slide risk?', type: 'yesno', riskAnswer: 'yes' },
      { key: 'damDownstream', label: 'Is it downstream from a dam or elevated water tower?', type: 'yesno', riskAnswer: 'yes' },
      { key: 'airportFlightPath', label: 'Is it in the direct flight path of an airport?', type: 'yesno', riskAnswer: 'yes' },
      { key: 'chemicalPlant', label: 'Chemical plant, landfill, river or coastline within 0.4 km?', type: 'yesno', riskAnswer: 'yes' },
      { key: 'militaryBase', label: 'Military base within 0.8 km?', type: 'yesno', riskAnswer: 'yes' },
      { key: 'nuclearPlant', label: 'Nuclear, munitions or defense plant within 1.6 km?', type: 'yesno', riskAnswer: 'yes' },
      { key: 'embassy', label: 'Adjacent to a foreign embassy?', type: 'yesno', riskAnswer: 'yes' },
      { key: 'fuelStation', label: 'Fuel station / fuel storage immediately adjacent?', type: 'yesno', riskAnswer: 'yes' },
      { key: 'parkingGarage', label: 'In close proximity to a parking garage?', type: 'yesno', riskAnswer: 'yes' },
      { key: 'highwayRail', label: 'Major highway or rail line immediately adjacent (spill / derailment)?', type: 'yesno', riskAnswer: 'yes' },
    ],
  },
  {
    title: '4 · Environmental & siting',
    blurb: 'Conditions that affect cooling efficiency and equipment safety.',
    questions: [
      {
        key: 'elevation', label: 'Site elevation', type: 'select', options: [
          { value: 'below-3050', label: 'Below 3,050 m (good for cooling)' },
          { value: 'above-3050', label: 'Above 3,050 m (cooling penalty)' },
        ],
      },
      { key: 'basement', label: 'Will any critical equipment sit in a basement level?', type: 'yesno', riskAnswer: 'yes' },
    ],
  },
];

const SITE_INITIAL: Record<string, string> = SITE_SECTIONS
  .flatMap((s) => s.questions)
  .reduce((acc, q) => ({ ...acc, [q.key]: '' }), { notes: '' } as Record<string, string>);

const QUESTION_LABELS: Record<string, string> = SITE_SECTIONS
  .flatMap((s) => s.questions)
  .reduce((acc, q) => ({ ...acc, [q.key]: q.label }), {} as Record<string, string>);

const RISK_QUESTIONS = SITE_SECTIONS
  .flatMap((s) => s.questions)
  .filter((q) => q.type === 'yesno' && q.riskAnswer);

interface SiteResult {
  suitabilityScore: number;
  tenantFitVerdict: string;
  verdictSummary: string;
  recommendedRating: string;
  disqualifiers: { issue: string; standard?: string; impact: string }[];
  strengths: string[];
  recommendations: { action: string; priority: string }[];
}

const verdictColor = (v: string) => {
  if (v.includes('Excellent') || v.includes('Good')) return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
  if (v.includes('Conditional')) return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
  return 'text-destructive border-destructive/30 bg-destructive/10';
};

const priorityColor = (p: string) => {
  if (p === 'Critical') return 'bg-destructive/15 text-destructive border-destructive/30';
  if (p === 'High') return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
  if (p === 'Medium') return 'bg-primary/15 text-primary border-primary/30';
  return 'bg-muted text-muted-foreground border-border';
};


export default function Marketplace() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('insights');
  const tabsRef = useRef<HTMLDivElement>(null);

  const goToTab = (tab: string) => {
    setActiveTab(tab);
    requestAnimationFrame(() => {
      tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const { data: providers = [], isLoading } = useQuery({
    queryKey: ['dc_providers'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dc_providers_public')
        .select('*')
        .order('score', { ascending: false });
      if (error) throw error;
      const base = (data ?? []) as unknown as Provider[];

      // Contact details (email/phone/address) are only returned to the listing
      // owner and qualified turnkey builders via a secured lookup.
      const { data: contacts } = await supabase.rpc('get_provider_contacts');
      const contactMap = new Map(
        ((contacts ?? []) as { id: string; email: string | null; phone: string | null; address: string | null }[])
          .map((c) => [c.id, c]),
      );
      return base.map((p) => {
        const c = contactMap.get(p.id);
        return { ...p, email: c?.email ?? null, phone: c?.phone ?? null, address: c?.address ?? null };
      });
    },
  });


  // ----- Planner state -----
  const [kwPerRack, setKwPerRack] = useState('');
  const [rackCount, setRackCount] = useState('');
  const [totalLoad, setTotalLoad] = useState('');
  const [cooling, setCooling] = useState<CoolingType>('dx');
  const [build, setBuild] = useState<BuildType>('new');
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [estimate, setEstimate] = useState<ReturnType<typeof estimateCost> | null>(null);
  const [readiness, setReadiness] = useState<ReturnType<typeof computeReadiness> | null>(null);
  const [savingLead, setSavingLead] = useState(false);

  // ----- Site selection state (organisation looking to build) -----
  const [tenantType, setTenantType] = useState('');
  const [site, setSite] = useState<Record<string, string>>(SITE_INITIAL);
  const setSiteField = (k: string, v: string) => setSite((p) => ({ ...p, [k]: v }));
  const siteCaptured = !!(site.orgName?.trim() || site.location?.trim());
  // Hazards flagged by the questionnaire (risk answers chosen).
  const flaggedHazards = RISK_QUESTIONS.filter((q) => site[q.key] === q.riskAnswer).map((q) => q.label);
  const [siteLoading, setSiteLoading] = useState(false);
  const [siteResult, setSiteResult] = useState<SiteResult | null>(null);

  // ----- Part 3: CAROT Match state -----
  const [matchContinent, setMatchContinent] = useState<string>('all');
  const [matchType, setMatchType] = useState<string>('all');
  const [matchInclusive, setMatchInclusive] = useState(false);
  // Part 4 — Build Team Assembly
  const [teamContinent, setTeamContinent] = useState<string>('all');


  const evaluateSite = async () => {
    if (!tenantType) { toast.error('Select the operator / customer you want to attract'); return; }
    if (!site.location.trim()) { toast.error('Enter the site location'); return; }
    setSiteLoading(true);
    setSiteResult(null);
    try {
      // Build a readable, structured answer set for the AI advisor.
      const answers: Record<string, string> = {};
      for (const sec of SITE_SECTIONS) {
        for (const q of sec.questions) {
          const v = site[q.key];
          if (!v) continue;
          if (q.type === 'select') answers[q.label] = q.options?.find((o) => o.value === v)?.label || v;
          else answers[q.label] = v === 'yes' ? 'Yes' : v === 'no' ? 'No' : v;
        }
      }
      const { data, error } = await supabase.functions.invoke('site-advisor', {
        body: {
          tenantType,
          site: {
            location: site.location,
            answers,
            flaggedHazards,
            nearbyHazards: flaggedHazards.join('; '),
            notes: site.notes,
          },
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setSiteResult(data as SiteResult);
    } catch (err: any) {
      toast.error(err?.message || 'Evaluation failed. Please try again.');
    } finally {
      setSiteLoading(false);
    }
  };


  // Auto-link the three IT-load fields so they always agree.
  // total IT load = kW per rack × number of racks.
  const round2 = (n: number) => Math.round(n * 100) / 100;
  const onTotalLoad = (v: string) => {
    setTotalLoad(v);
    const t = parseFloat(v), r = parseInt(rackCount);
    if (t > 0 && r > 0) setKwPerRack(String(round2(t / r)));
  };
  const onRackCount = (v: string) => {
    setRackCount(v);
    const r = parseInt(v), t = parseFloat(totalLoad), k = parseFloat(kwPerRack);
    if (r > 0 && t > 0) setKwPerRack(String(round2(t / r)));
    else if (r > 0 && k > 0) setTotalLoad(String(round2(k * r)));
  };
  const onKwPerRack = (v: string) => {
    setKwPerRack(v);
    const k = parseFloat(v), r = parseInt(rackCount);
    if (k > 0 && r > 0) setTotalLoad(String(round2(k * r)));
  };

  const liveMw = (parseFloat(totalLoad) || (parseFloat(kwPerRack) * parseInt(rackCount)) || 0) / 1000;
  const advice = coolingAdvice(cooling, liveMw);


  const runPlanner = async () => {
    const input = {
      kwPerRack: parseFloat(kwPerRack) || undefined,
      rackCount: parseInt(rackCount) || undefined,
      totalItLoadKw: parseFloat(totalLoad) || undefined,
      cooling,
      build,
    };
    const est = estimateCost(input);
    if (est.totalItLoadKw <= 0) {
      toast.error('Enter total IT load, or kW per rack and rack count');
      return;
    }
    const rd = computeReadiness(checked);
    setEstimate(est);
    setReadiness(rd);

    if (user) {
      setSavingLead(true);
      const siteNotes = [
        tenantType && `Target operator: ${TENANT_TYPES.find((t) => t.value === tenantType)?.label}`,
        siteResult && `Site suitability: ${siteResult.suitabilityScore}/100 (${siteResult.tenantFitVerdict}, ${siteResult.recommendedRating})`,
        site.landSize && `Land: ${SITE_SECTIONS[0].questions.find((q) => q.key === 'landSize')?.options?.find((o) => o.value === site.landSize)?.label}`,
        site.powerCapacity && `Power: ${site.powerCapacity} MW`,
        flaggedHazards.length > 0 && `Flagged: ${flaggedHazards.join('; ')}`,
        site.notes && `Notes: ${site.notes}`,
      ].filter(Boolean).join(' | ');

      const { error } = await supabase.from('dc_planner_leads').insert({
        user_id: user.id,
        project_name: site.orgName.trim() || null,
        country: site.location.trim() || null,
        kw_per_rack: input.kwPerRack ?? null,
        rack_count: input.rackCount ?? null,
        total_it_load_kw: est.totalItLoadKw,
        cooling_type: cooling,
        build_type: build,
        est_capex_min: est.capexMin,
        est_capex_max: est.capexMax,
        readiness_score: rd.score,
        missing_items: rd.missing,
        notes: siteNotes || null,
      });
      setSavingLead(false);
      if (error) toast.error('Could not save your plan');
      else toast.success('Plan saved');
    }
  };


  // ----- Directory filters -----
  const [filterContinent, setFilterContinent] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  // Part 2 — capability search & passport filters
  const [searchText, setSearchText] = useState('');
  const [filterCapacity, setFilterCapacity] = useState<string>('all');
  const [filterStandard, setFilterStandard] = useState<string>('all');
  const [filterMaturity, setFilterMaturity] = useState<string>('all');
  const [filterAvailability, setFilterAvailability] = useState<string>('all');
  const [onlyInclusive, setOnlyInclusive] = useState(false);
  const [onlyVerified, setOnlyVerified] = useState(false);
  // Part 16 — provider capability passport detail view
  const [passportProvider, setPassportProvider] = useState<Provider | null>(null);
  const [passportOpen, setPassportOpen] = useState(false);

  // A specialist matches the chosen discipline if it lists that capability.
  const matchesDiscipline = (p: Provider) =>
    filterType !== 'specialist' || filterCategory === 'all' || p.capabilities.includes(filterCategory);

  // Part 2 — free-text search across every passport field.
  const matchesSearch = (p: Provider) => {
    const q = searchText.trim().toLowerCase();
    if (!q) return true;
    const haystack = [
      p.company_name, p.description, p.country, p.continent, p.specialist_category,
      ...(p.capabilities ?? []), ...(p.capability_tags ?? []), ...(p.standards_familiarity ?? []),
      ...(p.regions_served ?? []), ...(p.dc_experience ?? []), ...(p.sectors_served ?? []),
      ...(p.capacity_bands ?? []), ...(p.ownership_attributes ?? []), ...(p.verification_badges ?? []),
      p.maturity_level, p.availability,
    ].filter(Boolean).join(' ').toLowerCase();
    return haystack.includes(q);
  };

  const filtered = providers
    .filter((p) => filterContinent === 'all' || p.continent === filterContinent)
    .filter((p) => filterType === 'all' || p.provider_type === filterType)
    .filter(matchesDiscipline)
    .filter(matchesSearch)
    .filter((p) => filterCapacity === 'all' || (p.capacity_bands ?? []).includes(filterCapacity))
    .filter((p) => filterStandard === 'all' || (p.standards_familiarity ?? []).includes(filterStandard))
    .filter((p) => filterMaturity === 'all' || p.maturity_level === filterMaturity)
    .filter((p) => filterAvailability === 'all' || p.availability === filterAvailability)
    .filter((p) => !onlyInclusive || (p.ownership_attributes ?? []).length > 0)
    .filter((p) => !onlyVerified || p.verified || (p.verification_badges ?? []).length > 0)
    .slice()
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));

  // #1 ranked company per continent for the globe — respects the current type/discipline filter
  // (but not the continent filter, since the globe always shows every continent).
  const leaders = providers
    .filter((p) => filterType === 'all' || p.provider_type === filterType)
    .filter(matchesDiscipline)
    .reduce((acc, p) => {
      const c = p.continent as Continent;
      if (!acc[c] || p.score > acc[c]!.score) {
        acc[c] = {
          company_name: p.company_name,
          provider_type: p.provider_type,
          country: p.country,
          address: p.address,
          phone: p.phone,
          email: p.email,
          specialist_category:
            p.provider_type === 'specialist' && filterCategory !== 'all'
              ? filterCategory
              : p.specialist_category,
          score: p.score,
        };
      }
      return acc;
    }, {} as Partial<Record<Continent, ContinentLeader>>);

  // The signed-in user is a turnkey builder if they own a listed turnkey
  // provider profile — only they may see talent rates & full CVs.
  const isTurnkeyViewer = providers.some(
    (p) => p.created_by === user?.id && p.provider_type === 'turnkey',
  );
  // Operators must not see the Specialist Talent area at all.
  const isOperatorViewer =
    !isTurnkeyViewer &&
    providers.some((p) => p.created_by === user?.id && p.provider_type === 'operator');


  // ----- Part 3: CAROT Match — rank providers against the current project context -----
  const matchContext: MatchContext = {
    continent: matchContinent !== 'all' ? matchContinent : null,
    totalKw: totalLoad ? Number(totalLoad) : null,
    needsLiquidCooling: cooling === 'liquid' || cooling === 'onchip',
    buildType: build,
    tenantType: tenantType || null,
    preferInclusive: matchInclusive,
  };
  const matchBand = loadToCapacityBand(Number(totalLoad) || 0);
  const matches = providers
    .filter((p) => matchType === 'all' || p.provider_type === matchType)
    .map((p) => ({ provider: p, match: computeMatch(matchContext, p) }))
    .sort((a, b) => b.match.score - a.match.score)
    .slice(0, 12);

  // ----- Part 4: Build Team Assembly — recommend a full delivery team -----
  const teamContext: MatchContext = {
    ...matchContext,
    continent: teamContinent !== 'all' ? teamContinent : matchContext.continent,
  };
  const buildTeam = assembleBuildTeam(
    teamContext,
    providers
      .filter((p) => teamContinent === 'all' || p.continent === teamContinent)
      .map((p) => p as unknown as TeamProviderInput),
  );

  // ----- Part 5: Inclusive Economy — surface emerging suppliers & JV pairings -----
  const inclusiveEconomy = buildInclusiveEconomy(
    providers.map((p) => p as unknown as InclusiveProviderInput),
  );






  return (
    <div className="min-h-screen bg-background bg-grid">
      <Helmet>
        <title>Data Center Capability Exchange & Intelligence Hub | CAROT</title>
        <meta name="description" content="Find data center builders, specialist suppliers and operators by real capability, match them to your project, assemble your build team, and get site, build and market intelligence — across every continent." />
      </Helmet>

      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between h-14">
          <Button variant="ghost" size="sm" onClick={() => navigate('/portal')} className="gap-2 font-mono text-xs">
            <ArrowLeft className="w-3.5 h-3.5" /> Portals
          </Button>
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <NotificationBell userId={user?.id} />
            <span className="text-[10px] font-mono font-semibold tracking-[0.25em] uppercase text-primary">IDCMP</span>
          </div>
        </div>
      </header>

      <main className="container max-w-7xl py-6">
        <Tabs ref={tabsRef} value={activeTab} onValueChange={setActiveTab} className="flex flex-col lg:flex-row gap-6 items-start scroll-mt-20">
          <TabsList className="h-auto w-full lg:w-72 shrink-0 flex flex-col items-stretch gap-0 bg-card/40 border border-border rounded-xl p-3 lg:sticky lg:top-20">
            <div className="px-2 pb-3 mb-2 border-b border-border">
              <div className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Marketplace Journey</div>
              <div className="text-[10px] text-muted-foreground/70 mt-1">Follow the stages from plan to operate</div>
            </div>
            {TAB_GROUPS.map((group, gi) => (
              <div key={group.label} className="w-full mb-1">
                <div className="flex items-center gap-2 px-2 pt-2 pb-1.5">
                  <span className="w-5 h-5 rounded-full border border-primary/40 flex items-center justify-center text-[9px] font-bold text-primary shrink-0">
                    {String(gi + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    {group.label}
                  </span>
                </div>
                <div className="pl-3 ml-[9px] border-l border-border space-y-0.5">
                  {group.items
                    .filter((item) => !(item.value === 'talent' && isOperatorViewer))
                    .map((item) => (
                    <TabsTrigger
                      key={item.value}
                      value={item.value}
                      className="w-full justify-start gap-2 text-xs rounded-md data-[state=active]:bg-primary/15 data-[state=active]:text-primary"
                    >
                      <item.icon className="w-3.5 h-3.5 shrink-0" /> {item.title}
                    </TabsTrigger>
                  ))}
                </div>
              </div>
            ))}
            <div className="mt-2 pt-3 border-t border-border px-2">
              <div className="rounded-lg bg-card/60 border border-border px-3 py-2.5 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span className="text-[10px] text-muted-foreground leading-snug">Live capability network · {providers.length} providers</span>
              </div>
            </div>
          </TabsList>


          <div className="flex-1 min-w-0 w-full space-y-6">


          {/* ---------- SAMPLE DATA (illustrative demo) ---------- */}
          <TabsContent value="sample" className="space-y-6">
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 flex items-start gap-3">
              <FlaskConical className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-foreground">Illustrative preview — sample data, not a live network.</p>
                <p className="text-muted-foreground mt-0.5">
                  This is how CAROT looks once the platform has traction. None of the companies shown here are
                  real, verified CAROT members — they are examples to demonstrate the product at scale. Your live
                  tabs only ever show companies that have genuinely registered.
                </p>
              </div>
            </div>
            <HubOverview
              providers={SAMPLE_PROVIDERS as unknown as Parameters<typeof HubOverview>[0]['providers']}
              onNavigate={() => goToTab('sample')}
            />
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-primary" /> Sample provider directory
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  {SAMPLE_PROVIDERS.length} example companies across every provider type and continent.
                </p>
              </CardHeader>
              <CardContent className="grid gap-3">
                {SAMPLE_PROVIDERS.map((p, i) => (
                  <div key={p.id} className="rounded-lg border border-border bg-card/40 py-4 px-4 flex items-start gap-4">
                    <div className="flex flex-col items-center justify-center w-10 shrink-0">
                      <span className="text-[9px] font-mono text-muted-foreground uppercase">Rank</span>
                      <span className="text-lg font-mono font-bold text-primary">#{i + 1}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-mono font-semibold text-foreground">{p.company_name}</h3>
                        {p.is_leader && <Badge variant="outline" className="text-[9px] font-mono border-amber-500/40 text-amber-400"><Trophy className="w-2.5 h-2.5 mr-1" />Leader</Badge>}
                        <Badge variant="outline" className="text-[9px] font-mono">
                          {p.provider_type === 'turnkey' ? 'Turnkey builder' : p.provider_type === 'operator' ? 'Operator' : p.provider_type === 'shipping' ? 'Shipping / logistics' : 'Specialist supplier'}
                        </Badge>
                        {p.provider_type === 'specialist' && p.specialist_category && (
                          <Badge variant="outline" className="text-[9px] font-mono text-primary border-primary/40">{p.specialist_category}</Badge>
                        )}
                        <Badge variant="outline" className="text-[9px] font-mono text-muted-foreground">{p.continent}{p.country ? ` · ${p.country}` : ''}</Badge>
                        {p.maturity_level && (
                          <Badge variant="outline" className="text-[9px] font-mono border-sky-500/40 text-sky-400">{p.maturity_level}</Badge>
                        )}
                        {p.availability && (
                          <Badge variant="outline" className="text-[9px] font-mono border-emerald-500/30 text-emerald-400">{p.availability}</Badge>
                        )}
                        {p.verified && (
                          <Badge className="text-[9px] font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"><ShieldCheck className="w-2.5 h-2.5 mr-1" />Verified</Badge>
                        )}
                        {p.review_count > 0 && (
                          <Badge variant="outline" className="text-[9px] font-mono border-amber-500/40 text-amber-400">
                            <Star className="w-2.5 h-2.5 mr-1 fill-amber-400" />{p.avg_rating.toFixed(1)} ({p.review_count})
                          </Badge>
                        )}
                      </div>
                      {p.description && <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{p.description}</p>}
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {p.capabilities.slice(0, 5).map((c) => (
                          <span key={c} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted/50 text-muted-foreground border border-border">{c}</span>
                        ))}
                      </div>
                    </div>
                    <div className="hidden sm:flex flex-col items-end shrink-0 gap-1">
                      <span className="text-[9px] font-mono text-muted-foreground uppercase">Score</span>
                      <span className="text-lg font-mono font-bold text-foreground">{p.score}</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ---------- SITE SELECTION ---------- */}
          <TabsContent value="insights" className="space-y-6">
            <HubOverview
              providers={providers as unknown as Parameters<typeof HubOverview>[0]['providers']}
              onNavigate={goToTab}
            />
            <InsightsDigest
              providers={providers as unknown as Parameters<typeof InsightsDigest>[0]['providers']}
              userId={user?.id}
              onNavigate={setActiveTab}
            />
          </TabsContent>

          <TabsContent value="site">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="border-border">
                <CardHeader>
                  <CardTitle className="text-lg font-mono flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" /> Site &amp; target operator
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    For <strong>organisations looking to build a data center</strong>. Tell us the operator / customer you
                    want to attract and describe the candidate site. We score suitability against TIA-942-B, flag risks &amp;
                    disqualifiers, and the captured site is carried into <strong>Plan &amp; Cost</strong> and saved with your plan.
                  </p>

                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Operator / customer you want to attract *</Label>
                    <Select value={tenantType} onValueChange={setTenantType}>
                      <SelectTrigger><SelectValue placeholder="Select target operator type" /></SelectTrigger>
                      <SelectContent>
                        {TENANT_TYPES.map((t) => (
                          <SelectItem key={t.value} value={t.value}>
                            <span className="font-medium">{t.label}</span>
                            <span className="text-muted-foreground"> — {t.desc}</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {SITE_SECTIONS.map((section) => (
                    <div key={section.title} className="space-y-3 border-t border-border pt-4 first:border-t-0 first:pt-0">
                      <div>
                        <p className="text-xs font-mono font-semibold text-foreground">{section.title}</p>
                        <p className="text-[11px] text-muted-foreground">{section.blurb}</p>
                      </div>
                      {section.questions.map((q) => {
                        if (q.type === 'text') {
                          return (
                            <SiteField
                              key={q.key}
                              label={q.label}
                              value={site[q.key] || ''}
                              onChange={(v) => setSiteField(q.key, v)}
                              placeholder={q.placeholder}
                            />
                          );
                        }
                        if (q.type === 'select') {
                          return (
                            <div key={q.key} className="space-y-2">
                              <Label className="text-xs font-mono">{q.label}</Label>
                              <Select value={site[q.key] || ''} onValueChange={(v) => setSiteField(q.key, v)}>
                                <SelectTrigger><SelectValue placeholder="Select…" /></SelectTrigger>
                                <SelectContent>
                                  {q.options!.map((o) => (
                                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          );
                        }
                        // yes/no
                        const flagged = q.riskAnswer && site[q.key] === q.riskAnswer;
                        return (
                          <YesNoField
                            key={q.key}
                            label={q.label}
                            value={site[q.key] || ''}
                            flagged={!!flagged}
                            onChange={(v) => setSiteField(q.key, v)}
                          />
                        );
                      })}
                    </div>
                  ))}

                  {flaggedHazards.length > 0 && (
                    <div className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2">
                      <p className="text-[11px] font-mono text-destructive flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" /> {flaggedHazards.length} potential red flag{flaggedHazards.length > 1 ? 's' : ''} selected — the report will assess them.
                      </p>
                    </div>
                  )}

                  <div className="space-y-2 border-t border-border pt-4">
                    <Label className="text-xs font-mono">Anything else? (optional)</Label>
                    <Textarea value={site.notes} onChange={(e) => setSiteField('notes', e.target.value)} rows={2} placeholder="Grid timelines, planning status, anything else relevant" />
                  </div>


                  <Button onClick={evaluateSite} disabled={siteLoading} className="w-full gap-2 font-mono">
                    {siteLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    {siteLoading ? 'Evaluating site…' : 'Evaluate site & risks'}
                  </Button>
                  <p className="text-[11px] text-muted-foreground">
                    {siteCaptured ? '✓ Site captured — it will be referenced in Plan & Cost.' : 'Captured site details flow into Plan & Cost.'}
                  </p>
                </CardContent>
              </Card>

              <div className="space-y-4">
                {!siteResult && !siteLoading && (
                  <Card className="border-dashed border-border h-full flex items-center justify-center min-h-[300px]">
                    <CardContent className="text-center text-muted-foreground text-sm py-10">
                      <MapPin className="w-8 h-8 mx-auto mb-3 opacity-40" />
                      Your suitability report and risks will appear here.
                    </CardContent>
                  </Card>
                )}
                {siteLoading && (
                  <Card className="border-border h-full flex items-center justify-center min-h-[300px]">
                    <CardContent className="text-center py-10">
                      <Loader2 className="w-8 h-8 mx-auto mb-3 animate-spin text-primary" />
                      <p className="text-sm text-muted-foreground font-mono">Analysing against TIA-942-B…</p>
                    </CardContent>
                  </Card>
                )}
                {siteResult && (
                  <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                    <Card className="border-border">
                      <CardContent className="pt-6">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Suitability Score</p>
                            <p className="text-4xl font-mono font-bold text-foreground">{siteResult.suitabilityScore}<span className="text-lg text-muted-foreground">/100</span></p>
                          </div>
                          <div className="text-right space-y-2">
                            <Badge className={`font-mono ${verdictColor(siteResult.tenantFitVerdict)}`} variant="outline">{siteResult.tenantFitVerdict}</Badge>
                            <p className="text-xs font-mono text-primary">{siteResult.recommendedRating}</p>
                          </div>
                        </div>
                        <p className="text-sm text-foreground/90 leading-relaxed">{siteResult.verdictSummary}</p>
                      </CardContent>
                    </Card>

                    {siteResult.disqualifiers?.length > 0 && (
                      <Card className="border-destructive/30">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-mono flex items-center gap-2 text-destructive">
                            <AlertTriangle className="w-4 h-4" /> Red Flags &amp; Risks
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          {siteResult.disqualifiers.map((d, i) => (
                            <div key={i} className="border-l-2 border-destructive/50 pl-3">
                              <p className="text-sm font-medium text-foreground">{d.issue}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">{d.impact}</p>
                              {d.standard && <p className="text-[10px] font-mono text-primary mt-1">{d.standard}</p>}
                            </div>
                          ))}
                        </CardContent>
                      </Card>
                    )}

                    {siteResult.strengths?.length > 0 && (
                      <Card className="border-border">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-mono flex items-center gap-2 text-emerald-400">
                            <CheckCircle2 className="w-4 h-4" /> Strengths
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-1.5">
                            {siteResult.strengths.map((s, i) => (
                              <li key={i} className="text-sm text-foreground/90 flex gap-2"><span className="text-emerald-400">•</span>{s}</li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>
                    )}

                    {siteResult.recommendations?.length > 0 && (
                      <Card className="border-border">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-sm font-mono">Recommendations</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          {siteResult.recommendations.map((r, i) => (
                            <div key={i} className="flex items-start gap-2">
                              <Badge variant="outline" className={`text-[9px] font-mono shrink-0 ${priorityColor(r.priority)}`}>{r.priority}</Badge>
                              <p className="text-sm text-foreground/90">{r.action}</p>
                            </div>
                          ))}
                        </CardContent>
                      </Card>
                    )}
                  </motion.div>
                )}
              </div>
            </div>
          </TabsContent>



          {/* ---------- PLANNER ---------- */}
          <TabsContent value="plan">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="border-border">
                <CardHeader>
                  <CardTitle className="text-lg font-mono flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-primary" /> Your build
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {siteCaptured && (
                    <div className="rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-[11px] text-muted-foreground">
                      <span className="font-mono text-primary">Site referenced:</span>{' '}
                      {site.orgName && <strong className="text-foreground">{site.orgName}</strong>}
                      {site.location && ` · ${site.location}`}
                      {site.powerCapacity && ` · ${site.powerCapacity} MW`}
                      {siteResult && (
                        <span className="block mt-1 text-primary">
                          Suitability {siteResult.suitabilityScore}/100 · {siteResult.tenantFitVerdict} · {siteResult.recommendedRating}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Total IT load (kW)</Label>
                    <Input type="number" value={totalLoad} onChange={(e) => onTotalLoad(e.target.value)} placeholder="e.g. 1000 (= 1 MW)" />
                    <p className="text-[10px] text-muted-foreground">Total IT load = kW per rack × number of racks. Edit any two and the third updates automatically.</p>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Number of racks</Label>
                    <Input type="number" value={rackCount} onChange={(e) => onRackCount(e.target.value)} placeholder="e.g. 100" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">kW per rack</Label>
                    <Input type="number" value={kwPerRack} onChange={(e) => onKwPerRack(e.target.value)} placeholder="e.g. 10" />
                  </div>
                  {liveMw > 0 && (
                    <p className="text-[11px] font-mono text-primary">= {liveMw.toFixed(2)} MW total IT load</p>
                  )}
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Cooling type</Label>
                    <Select value={cooling} onValueChange={(v) => setCooling(v as CoolingType)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {COOLING_OPTIONS.map((c) => (
                          <SelectItem key={c.value} value={c.value}>
                            <span className="font-medium">{c.label}</span>
                            <span className="text-muted-foreground"> — {c.desc}</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <div className={`rounded-md border px-3 py-2 text-[11px] leading-snug ${
                      advice.tone === 'warn'
                        ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                        : advice.tone === 'good'
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                        : 'border-primary/30 bg-primary/5 text-muted-foreground'
                    }`}>
                      {advice.message}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Build type</Label>
                    <Select value={build} onValueChange={(v) => setBuild(v as BuildType)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {BUILD_OPTIONS.map((b) => (
                          <SelectItem key={b.value} value={b.value}>
                            <span className="font-medium">{b.label}</span>
                            <span className="text-muted-foreground"> — {b.desc}</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2 pt-2">
                    <Label className="text-xs font-mono">Readiness checklist</Label>
                    <div className="space-y-2">
                      {READINESS_ITEMS.map((item) => (
                        <label key={item.key} className="flex items-center gap-2 text-sm cursor-pointer">
                          <Checkbox
                            checked={!!checked[item.key]}
                            onCheckedChange={(v) => setChecked((prev) => ({ ...prev, [item.key]: !!v }))}
                          />
                          {item.label}
                        </label>
                      ))}
                    </div>
                  </div>

                  <Button onClick={runPlanner} disabled={savingLead} className="w-full gap-2 font-mono">
                    {savingLead ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    Estimate cost & readiness
                  </Button>
                </CardContent>
              </Card>

              <div className="space-y-4">
                {!estimate && (
                  <Card className="border-dashed border-border h-full flex items-center justify-center min-h-[300px]">
                    <CardContent className="text-center text-muted-foreground text-sm py-10">
                      <Calculator className="w-8 h-8 mx-auto mb-3 opacity-40" />
                      Your estimate and readiness report will appear here.
                    </CardContent>
                  </Card>
                )}
                {estimate && (
                  <>
                    <Card className="border-border">
                      <CardContent className="pt-6">
                        <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Estimated CAPEX</p>
                        <p className="text-3xl font-mono font-bold text-foreground">
                          {formatUsd(estimate.capexMin)} – {formatUsd(estimate.capexMax)}
                        </p>
                        <p className="text-sm text-muted-foreground mt-2">
                          {estimate.totalItLoadMw.toFixed(2)} MW total IT load
                          {estimate.rackCount ? ` · ${estimate.rackCount} racks` : ''}
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-3 leading-relaxed border-t border-border pt-3">
                          Benchmark: a new-build 1 MW data center costs <strong>$10M–$15M</strong> from the structure down to the
                          nuts and bolts (basic spec). Retrofits are cheaper. Cooling choice shifts cost — DX is cheapest,
                          chilled water is CAPEX-heavy but lowers PUE/OPEX above 1 MW, and liquid/immersion is the most expensive.
                        </p>

                      </CardContent>
                    </Card>
                    {readiness && (
                      <Card className="border-border">
                        <CardContent className="pt-6">
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">Readiness</p>
                            <p className="text-2xl font-mono font-bold text-primary">{readiness.score}%</p>
                          </div>
                          {readiness.missing.length > 0 ? (
                            <>
                              <p className="text-xs text-muted-foreground mb-1">Still needed before you build:</p>
                              <ul className="space-y-1">
                                {readiness.missing.map((m) => (
                                  <li key={m} className="text-sm text-foreground/90 flex gap-2"><span className="text-amber-400">•</span>{m}</li>
                                ))}
                              </ul>
                            </>
                          ) : (
                            <p className="text-sm text-emerald-400">You're fully ready to engage a builder.</p>
                          )}
                        </CardContent>
                      </Card>
                    )}
                  </>
                )}

                <Card className="border-border">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-mono flex items-center gap-2">
                      <Snowflake className="w-4 h-4 text-primary" /> Cooling — understand the trade-off
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      Before you brief a turnkey builder, understand how cooling drives both CAPEX and the long-term PUE/OPEX.
                      Below ~1 MW of IT, DX usually wins; above ~1 MW, chilled water's lower PUE starts to pay back its higher CAPEX.
                    </p>
                    {COOLING_OPTIONS.map((c) => (
                      <div key={c.value} className={`rounded-md border px-3 py-2 ${cooling === c.value ? 'border-primary/50 bg-primary/5' : 'border-border'}`}>
                        <p className="text-xs font-mono font-semibold text-foreground">{c.label}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{c.desc}</p>
                        <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-1 text-[10px] font-mono">
                          <span className="text-primary">PUE {c.pue}</span>
                          <span className="text-muted-foreground">CAPEX: {c.capex}</span>
                          <span className="text-muted-foreground">OPEX: {c.opex}</span>
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-0.5">Best for: {c.bestFor}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>


          {/* ---------- EXPANSION SPECS ---------- */}
          <TabsContent value="expand">
            <ExpansionSpecs userId={user?.id} />
          </TabsContent>

          {/* ---------- CAROT MATCH ---------- */}
          <TabsContent value="match" className="space-y-6">
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="font-mono text-base flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" /> CAROT Match
                </CardTitle>
                <p className="text-xs text-muted-foreground font-mono">
                  Ranks providers against your project. Match improves as you fill in Site Selection &amp; Plan &amp; Cost.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Project context summary */}
                <div className="flex flex-wrap gap-2 text-[10px] font-mono">
                  <Badge variant="outline" className="border-primary/40 text-primary">
                    {tenantType ? tenantType : 'Tenant type: not set'}
                  </Badge>
                  <Badge variant="outline">
                    {matchBand ? `Capacity: ${matchBand}` : 'IT load: not set'}
                  </Badge>
                  <Badge variant="outline">
                    {cooling === 'liquid' || cooling === 'onchip' ? 'Liquid cooling' : 'Air cooling'}
                  </Badge>
                  <Badge variant="outline">{build === 'retrofit' ? 'Retrofit' : 'New build'}</Badge>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Select value={matchContinent} onValueChange={setMatchContinent}>
                    <SelectTrigger className="w-[180px] font-mono text-xs"><SelectValue placeholder="Target region" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Any region</SelectItem>
                      {CONTINENTS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Select value={matchType} onValueChange={setMatchType}>
                    <SelectTrigger className="w-[220px] font-mono text-xs"><SelectValue placeholder="Partner type" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All partner types</SelectItem>
                      <SelectItem value="turnkey">Turnkey builders</SelectItem>
                      <SelectItem value="specialist">Specialist suppliers</SelectItem>
                      <SelectItem value="operator">Operators</SelectItem>
                    </SelectContent>
                  </Select>
                  <label className="flex items-center gap-2 text-xs font-mono text-muted-foreground cursor-pointer">
                    <Checkbox checked={matchInclusive} onCheckedChange={(v) => setMatchInclusive(!!v)} />
                    Prefer inclusive-economy suppliers
                  </label>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-3">
              {matches.map(({ provider: p, match }) => (
                <Card key={p.id} className="border-border">
                  <CardContent className="py-4 flex items-start gap-4">
                    <div className="flex flex-col items-center justify-center w-14 shrink-0">
                      <span className="text-[9px] font-mono text-muted-foreground uppercase">Match</span>
                      <span className={`text-2xl font-mono font-bold ${match.score >= 70 ? 'text-emerald-400' : match.score >= 45 ? 'text-amber-400' : 'text-muted-foreground'}`}>{match.score}</span>
                      <span className="text-[8px] font-mono text-muted-foreground">/ 100</span>
                    </div>
                    {p.logo_url && (
                      <div className="w-10 h-10 shrink-0 rounded-md border border-border bg-background flex items-center justify-center overflow-hidden">
                        <img src={p.logo_url} alt={`${p.company_name} logo`} className="w-full h-full object-contain" loading="lazy" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-mono font-semibold text-foreground">{p.company_name}</h3>
                        <Badge variant="outline" className="text-[9px] font-mono">
                          {p.provider_type === 'turnkey' ? 'Turnkey builder' : p.provider_type === 'operator' ? 'Operator' : p.provider_type === 'shipping' ? 'Shipping / logistics' : 'Specialist supplier'}
                        </Badge>
                        <Badge variant="outline" className="text-[9px] font-mono text-muted-foreground">{p.continent}{p.country ? ` · ${p.country}` : ''}</Badge>
                      </div>
                      {match.reasons.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {match.reasons.map((r) => (
                            <Badge key={r} variant="outline" className="text-[9px] font-mono border-emerald-500/30 text-emerald-400"><CheckCircle2 className="w-2.5 h-2.5 mr-1" />{r}</Badge>
                          ))}
                        </div>
                      )}
                      {match.gaps.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {match.gaps.map((g) => (
                            <Badge key={g} variant="outline" className="text-[9px] font-mono border-amber-500/30 text-amber-400"><AlertTriangle className="w-2.5 h-2.5 mr-1" />{g}</Badge>
                          ))}
                        </div>
                      )}
                      {(p.email || p.website) && (
                        <div className="flex flex-wrap gap-x-4 mt-2 text-[10px] font-mono border-t border-border pt-2">
                          {p.email && <a href={`mailto:${p.email}`} className="text-primary">✉ {p.email}</a>}
                          {p.website && <a href={p.website} target="_blank" rel="noopener noreferrer" className="text-primary inline-flex items-center gap-1">Website <ExternalLink className="w-2.5 h-2.5" /></a>}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
              {matches.length === 0 && (
                <p className="text-center text-sm text-muted-foreground py-10 font-mono">No providers registered yet to match against.</p>
              )}
            </div>
          </TabsContent>

          {/* ---------- BUILD TEAM ASSEMBLY ---------- */}
          <TabsContent value="team" className="space-y-6">
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="font-mono text-base flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" /> Build Team Assembly
                </CardTitle>
                <p className="text-xs text-muted-foreground font-mono">
                  Auto-assembles a complete delivery team — a lead partner plus the core trades your build needs — ranked against your project context.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <Select value={teamContinent} onValueChange={setTeamContinent}>
                    <SelectTrigger className="w-[180px] font-mono text-xs"><SelectValue placeholder="Region" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Any region</SelectItem>
                      {CONTINENTS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-mono text-muted-foreground uppercase">Coverage</span>
                    <span className={`text-2xl font-mono font-bold ${buildTeam.coverage >= 75 ? 'text-emerald-400' : buildTeam.coverage >= 40 ? 'text-amber-400' : 'text-muted-foreground'}`}>{buildTeam.coverage}%</span>
                    <span className="text-[10px] font-mono text-muted-foreground">{buildTeam.filled}/{buildTeam.total} roles filled</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-3">
              {buildTeam.assignments.map(({ role, provider: p, matchScore }) => (
                <Card key={role.key} className="border-border">
                  <CardContent className="py-4 flex items-start gap-4">
                    <div className="flex flex-col items-center justify-center w-14 shrink-0">
                      {p ? (
                        <>
                          <span className="text-[9px] font-mono text-muted-foreground uppercase">Fit</span>
                          <span className={`text-2xl font-mono font-bold ${matchScore >= 70 ? 'text-emerald-400' : matchScore >= 45 ? 'text-amber-400' : 'text-muted-foreground'}`}>{matchScore}</span>
                        </>
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-amber-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] font-mono uppercase tracking-wide text-primary">{role.label}</span>
                      {p ? (
                        <>
                          <div className="flex items-center gap-2 flex-wrap mt-1">
                            {p.logo_url && (
                              <img src={p.logo_url} alt={`${p.company_name} logo`} className="w-6 h-6 rounded border border-border object-contain bg-background" loading="lazy" />
                            )}
                            <h3 className="font-mono font-semibold text-foreground">{p.company_name}</h3>
                            <Badge variant="outline" className="text-[9px] font-mono">
                              {p.provider_type === 'turnkey' ? 'Turnkey builder' : p.provider_type === 'operator' ? 'Operator' : p.provider_type === 'shipping' ? 'Shipping / logistics' : 'Specialist supplier'}
                            </Badge>
                            <Badge variant="outline" className="text-[9px] font-mono text-muted-foreground">{p.continent}{p.country ? ` · ${p.country}` : ''}</Badge>
                          </div>
                          {(p.email || p.website) && (
                            <div className="flex flex-wrap gap-x-4 mt-2 text-[10px] font-mono">
                              {p.email && <a href={`mailto:${p.email}`} className="text-primary">✉ {p.email}</a>}
                              {p.website && <a href={p.website} target="_blank" rel="noopener noreferrer" className="text-primary inline-flex items-center gap-1">Website <ExternalLink className="w-2.5 h-2.5" /></a>}
                            </div>
                          )}
                        </>
                      ) : (
                        <p className="text-xs font-mono text-amber-400 mt-1">No provider registered for this role — a gap in your build team.</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* ---------- INCLUSIVE ECONOMY ---------- */}
          <TabsContent value="inclusive" className="space-y-6">
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="font-mono text-base flex items-center gap-2">
                  <Sprout className="w-4 h-4 text-emerald-400" /> Inclusive Economy
                </CardTitle>
                <p className="text-xs text-muted-foreground font-mono">
                  Opening data center supply chains to emerging, SME and locally-owned suppliers — and pairing them with established partners for joint ventures and mentorship.
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <span className="text-[9px] font-mono text-muted-foreground uppercase">Inclusive suppliers</span>
                    <p className="text-2xl font-mono font-bold text-emerald-400">{inclusiveEconomy.inclusive.length}</p>
                  </div>
                  <div>
                    <span className="text-[9px] font-mono text-muted-foreground uppercase">Emerging</span>
                    <p className="text-2xl font-mono font-bold text-sky-400">{inclusiveEconomy.emergingCount}</p>
                  </div>
                  <div>
                    <span className="text-[9px] font-mono text-muted-foreground uppercase">Inclusive share</span>
                    <p className="text-2xl font-mono font-bold text-foreground">{inclusiveEconomy.inclusiveShare}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Suggested joint-venture / mentorship pairings */}
            <div>
              <h3 className="font-mono text-sm font-semibold mb-3 flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 text-primary" /> Suggested JV & mentorship pairings
              </h3>
              {inclusiveEconomy.pairings.length === 0 ? (
                <p className="text-xs font-mono text-muted-foreground">No emerging suppliers registered yet — encourage local SMEs to list their company.</p>
              ) : (
                <div className="grid gap-3">
                  {inclusiveEconomy.pairings.map((pair) => (
                    <Card key={pair.emerging.id} className="border-border">
                      <CardContent className="py-4 space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="outline" className="text-[9px] font-mono border-sky-500/40 text-sky-400">Emerging</Badge>
                          <h4 className="font-mono font-semibold text-foreground">{pair.emerging.company_name}</h4>
                          <Badge variant="outline" className="text-[9px] font-mono text-muted-foreground">{pair.region}</Badge>
                        </div>
                        {(pair.emerging.ownership_attributes?.length ?? 0) > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {pair.emerging.ownership_attributes!.map((a) => (
                              <Badge key={a} variant="secondary" className="text-[9px] font-mono">{a}</Badge>
                            ))}
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                          <HeartHandshake className="w-3.5 h-3.5 text-primary shrink-0" />
                          {pair.mentor ? (
                            <span>Pair with <span className="text-foreground font-semibold">{pair.mentor.company_name}</span> — {pair.rationale}</span>
                          ) : (
                            <span className="text-amber-400">{pair.rationale}</span>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>













          {/* ---------- OPPORTUNITY BOARD ---------- */}
          <TabsContent value="opportunities">
            <OpportunityBoard userId={user?.id} userEmail={user?.email} />
          </TabsContent>

          <TabsContent value="gaps">
            <AuditGapMatch providers={providers as unknown as GapProviderInput[]} />
          </TabsContent>

          <TabsContent value="intel">
            <IntelligenceLayer providers={providers as unknown as IntelProviderInput[]} />
          </TabsContent>

          <TabsContent value="capmap">
            <CapabilityMap providers={providers as unknown as IntelProviderInput[]} />
          </TabsContent>

          <TabsContent value="talent">
            {isOperatorViewer ? (
              <div className="text-center py-16 text-muted-foreground text-sm">
                The Specialist Talent area is reserved for turnkey builders and specialist suppliers.
              </div>
            ) : (
              <TalentMarketplace userId={user?.id} userEmail={user?.email} isTurnkeyViewer={isTurnkeyViewer} />
            )}
          </TabsContent>

          <TabsContent value="supply">
            <SupplierExchange userId={user?.id} providers={providers as unknown as Parameters<typeof SupplierExchange>[0]['providers']} isTurnkeyViewer={isTurnkeyViewer} />
          </TabsContent>

          <TabsContent value="shipping">
            <ShippingMarketplace userId={user?.id} providers={providers as unknown as Parameters<typeof ShippingMarketplace>[0]['providers']} />
          </TabsContent>


          <TabsContent value="academy">
            <AcademyDirectory userId={user?.id} />
          </TabsContent>

          <TabsContent value="verify">
            <VerificationCenter providers={providers} userId={user?.id} />
          </TabsContent>

          <TabsContent value="reviews">
            <ReviewsCenter providers={providers} userId={user?.id} />
          </TabsContent>

          <TabsContent value="analytics">
            <ProviderAnalytics providers={providers as unknown as Parameters<typeof ProviderAnalytics>[0]['providers']} userId={user?.id} />
          </TabsContent>




          {/* ---------- FIND PARTNERS ---------- */}
          <TabsContent value="find" className="space-y-6">
            <DataCenterGlobe leaders={leaders} />
            <p className="text-[11px] text-muted-foreground font-mono -mt-2">
              Click a marker to reveal that continent’s #1 company for your current filter — address, landline and email.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Select value={filterContinent} onValueChange={setFilterContinent}>
                <SelectTrigger className="w-[180px] font-mono text-xs"><SelectValue placeholder="Continent" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All continents</SelectItem>
                  {CONTINENTS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={filterType} onValueChange={(v) => { setFilterType(v); if (v !== 'specialist') setFilterCategory('all'); }}>
                <SelectTrigger className="w-[220px] font-mono text-xs"><SelectValue placeholder="Type" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All providers</SelectItem>
                  <SelectItem value="turnkey">Turnkey data center builders</SelectItem>
                  <SelectItem value="specialist">Specialist suppliers</SelectItem>
                  <SelectItem value="operator">Data center operators</SelectItem>
                  <SelectItem value="shipping">Shipping / logistics</SelectItem>
                </SelectContent>
              </Select>
              {filterType === 'specialist' && (
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger className="w-[260px] font-mono text-xs"><SelectValue placeholder="Specialist discipline" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All specialist disciplines</SelectItem>
                    {SPECIALIST_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              )}
              <span className="text-xs text-muted-foreground font-mono ml-auto">{filtered.length} ranked providers</span>
            </div>

            {/* Part 2 — capability search & passport filters */}
            <div className="space-y-3">
              <Input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search by capability, standard, region, sector, company…"
                className="font-mono text-xs"
              />
              <div className="flex flex-wrap items-center gap-3">
                <Select value={filterCapacity} onValueChange={setFilterCapacity}>
                  <SelectTrigger className="w-[180px] font-mono text-xs"><SelectValue placeholder="Capacity" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any capacity</SelectItem>
                    {CAPACITY_BANDS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={filterStandard} onValueChange={setFilterStandard}>
                  <SelectTrigger className="w-[180px] font-mono text-xs"><SelectValue placeholder="Standard" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any standard</SelectItem>
                    {STANDARDS_FAMILIARITY.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={filterMaturity} onValueChange={setFilterMaturity}>
                  <SelectTrigger className="w-[200px] font-mono text-xs"><SelectValue placeholder="Maturity" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any maturity</SelectItem>
                    {MATURITY_LEVELS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={filterAvailability} onValueChange={setFilterAvailability}>
                  <SelectTrigger className="w-[200px] font-mono text-xs"><SelectValue placeholder="Availability" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any availability</SelectItem>
                    {AVAILABILITY_OPTIONS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
                <label className="flex items-center gap-2 text-xs font-mono text-muted-foreground cursor-pointer">
                  <Checkbox checked={onlyVerified} onCheckedChange={(v) => setOnlyVerified(!!v)} />
                  Verified only
                </label>
                <label className="flex items-center gap-2 text-xs font-mono text-muted-foreground cursor-pointer">
                  <Checkbox checked={onlyInclusive} onCheckedChange={(v) => setOnlyInclusive(!!v)} />
                  Inclusive economy
                </label>
                {(searchText || filterCapacity !== 'all' || filterStandard !== 'all' || filterMaturity !== 'all' || filterAvailability !== 'all' || onlyInclusive || onlyVerified) && (
                  <Button variant="ghost" size="sm" className="text-xs font-mono h-7" onClick={() => { setSearchText(''); setFilterCapacity('all'); setFilterStandard('all'); setFilterMaturity('all'); setFilterAvailability('all'); setOnlyInclusive(false); setOnlyVerified(false); }}>
                    Clear filters
                  </Button>
                )}
              </div>
            </div>



            {isLoading ? (
              <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
            ) : (
              <div className="grid gap-3">
                {filtered.map((p, i) => (
                  <Card key={p.id} className="border-border">
                    <CardContent className="py-4 flex items-start gap-4">
                      <div className="flex flex-col items-center justify-center w-10 shrink-0">
                        <span className="text-[9px] font-mono text-muted-foreground uppercase">Rank</span>
                        <span className="text-lg font-mono font-bold text-primary">#{i + 1}</span>
                      </div>
                      {p.logo_url && (
                        <div className="w-12 h-12 shrink-0 rounded-md border border-border bg-background flex items-center justify-center overflow-hidden">
                          <img src={p.logo_url} alt={`${p.company_name} logo`} className="w-full h-full object-contain" loading="lazy" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-mono font-semibold text-foreground">{p.company_name}</h3>
                          {p.is_leader && <Badge variant="outline" className="text-[9px] font-mono border-amber-500/40 text-amber-400"><Trophy className="w-2.5 h-2.5 mr-1" />Leader</Badge>}
                          <Badge variant="outline" className="text-[9px] font-mono">
                            {p.provider_type === 'turnkey' ? 'Turnkey builder' : p.provider_type === 'operator' ? 'Operator' : p.provider_type === 'shipping' ? 'Shipping / logistics' : 'Specialist supplier'}
                          </Badge>
                          {p.provider_type === 'specialist' && p.specialist_category && (
                            <Badge variant="outline" className="text-[9px] font-mono text-primary border-primary/40">{p.specialist_category}</Badge>
                          )}
                          <Badge variant="outline" className="text-[9px] font-mono text-muted-foreground">{p.continent}{p.country ? ` · ${p.country}` : ''}</Badge>
                          {p.maturity_level && (
                            <Badge variant="outline" className="text-[9px] font-mono border-sky-500/40 text-sky-400">{p.maturity_level}</Badge>
                          )}
                          {p.availability && (
                            <Badge variant="outline" className="text-[9px] font-mono border-emerald-500/30 text-emerald-400">{p.availability}</Badge>
                          )}
                          {(p.review_count ?? 0) > 0 && (
                            <Badge variant="outline" className="text-[9px] font-mono border-amber-500/40 text-amber-400" title={`${p.avg_rating?.toFixed(1)} from ${p.review_count} review${p.review_count === 1 ? '' : 's'}`}>
                              <Star className="w-2.5 h-2.5 mr-1 fill-amber-400" />{p.avg_rating?.toFixed(1)} ({p.review_count})
                            </Badge>
                          )}
                        </div>
                        {/* Part 6 — evidence-based verification status */}
                        {(() => {
                          const v = computeVerification({
                            verified: p.verified,
                            evidence_types: p.evidence_types,
                            verification_badges: p.verification_badges,
                          });
                          if (v.tier === 'Unverified' && v.awardedBadges.length === 0 && v.eligibleBadges.length === 0) return null;
                          return (
                            <div className="mt-2 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-1">
                                <Badge className="text-[9px] font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                  <ShieldCheck className="w-2.5 h-2.5 mr-1" />{v.tier}
                                </Badge>
                                <span className="text-[9px] font-mono text-muted-foreground">Trust {v.trustScore} · Evidence {v.readiness}%</span>
                                {v.awardedBadges.map((b) => (
                                  <Badge key={b} variant="outline" className="text-[9px] font-mono border-emerald-500/30 text-emerald-400">{b}</Badge>
                                ))}
                                {v.eligibleBadges.map((b) => (
                                  <Badge key={b} variant="outline" className="text-[9px] font-mono border-amber-500/30 text-amber-400/80" title="Evidence supplied — awaiting review">{b} (pending)</Badge>
                                ))}
                              </div>
                            </div>
                          );
                        })()}

                        {p.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{p.description}</p>}
                        <div className="flex flex-wrap gap-1 mt-2">
                          {(p.capability_tags && p.capability_tags.length > 0 ? p.capability_tags : p.capabilities).slice(0, 6).map((c) => (
                            <span key={c} className="text-[9px] font-mono bg-muted px-1.5 py-0.5 rounded text-muted-foreground">{c}</span>
                          ))}
                        </div>
                        {/* Passport quick facts */}
                        {((p.capacity_bands?.length ?? 0) > 0 || (p.standards_familiarity?.length ?? 0) > 0 || (p.dc_experience?.length ?? 0) > 0) && (
                          <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-2 text-[10px] font-mono text-muted-foreground">
                            {(p.capacity_bands?.length ?? 0) > 0 && <span>⚡ {p.capacity_bands!.join(', ')}</span>}
                            {(p.standards_familiarity?.length ?? 0) > 0 && <span>📐 {p.standards_familiarity!.slice(0, 3).join(', ')}</span>}
                            {(p.dc_experience?.length ?? 0) > 0 && <span>🏢 {p.dc_experience!.slice(0, 3).join(', ')}</span>}
                          </div>
                        )}
                        {/* Part 5 — inclusive economy attributes */}
                        {(p.ownership_attributes?.length ?? 0) > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {p.ownership_attributes!.map((a) => (
                              <Badge key={a} variant="outline" className="text-[9px] font-mono border-violet-500/30 text-violet-400">{a}</Badge>
                            ))}
                          </div>
                        )}

                        {p.provider_type === 'operator' ? (
                          <div className="flex gap-4 mt-2 text-[10px] font-mono text-muted-foreground">
                            <span className="text-emerald-400">{p.operational_capacity_mw} MW operational</span>
                            <span className="text-amber-400">{p.planned_capacity_mw} MW planned</span>
                          </div>
                        ) : p.provider_type === 'shipping' ? (
                          <div className="mt-2 space-y-1.5">
                            <div className="text-[10px] font-mono text-muted-foreground">{p.years_experience} yrs experience</div>
                            {(p.freight_types?.length ?? 0) > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {p.freight_types!.map((ft) => (
                                  <Badge key={ft} variant="outline" className="text-[9px] font-mono border-primary/40 text-primary">{ft}</Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="flex gap-4 mt-2 text-[10px] font-mono text-muted-foreground">
                            <span>{p.years_experience} yrs exp</span>
                            <span>{p.project_count} projects</span>
                            <span>{formatUsd(p.total_project_value)} delivered</span>
                          </div>
                        )}
                        {(p.address || p.phone || p.email || p.website) && (
                          <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-2 text-[10px] font-mono text-muted-foreground border-t border-border pt-2">
                            {p.address && <span>📍 {p.address}</span>}
                            {p.phone && <span>☎ {p.phone}</span>}
                            {p.email && <a href={`mailto:${p.email}`} className="text-primary">✉ {p.email}</a>}
                            {p.website && <a href={p.website} target="_blank" rel="noopener noreferrer" className="text-primary inline-flex items-center gap-1">Website <ExternalLink className="w-2.5 h-2.5" /></a>}
                          </div>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-3 h-7 text-xs font-mono"
                          onClick={() => { setPassportProvider(p); setPassportOpen(true); }}
                        >
                          <FileText className="w-3 h-3 mr-1" />View full passport
                        </Button>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-[9px] font-mono text-muted-foreground uppercase block mb-1">Standing</span>
                        {(() => {
                          const tier = computeTier(p as any);
                          return (
                            <Badge variant="outline" className={`text-[10px] font-mono ${TIER_META[tier].tone}`}>
                              {tier === 'Leader' && <Trophy className="w-2.5 h-2.5 mr-1" />}{TIER_META[tier].label}
                            </Badge>
                          );
                        })()}
                      </div>

                    </CardContent>
                  </Card>
                ))}
                {filtered.length === 0 && (
                  <p className="text-center text-sm text-muted-foreground py-10 font-mono">No providers match these filters yet.</p>
                )}
              </div>
            )}
          </TabsContent>

          {/* ---------- LIST YOUR COMPANY ---------- */}
          <TabsContent value="list">
            <ProviderRegister onCreated={() => queryClient.invalidateQueries({ queryKey: ['dc_providers'] })} userId={user?.id} />
          </TabsContent>
          </div>
        </Tabs>
      </main>
      <ProviderProfileDialog provider={passportProvider} open={passportOpen} onOpenChange={setPassportOpen} />
    </div>
  );
}

// Reusable chip multi-select used across the capability passport.
function ChipMulti({ label, options, selected, onToggle, hint }: {
  label: string; options: readonly string[]; selected: string[];
  onToggle: (v: string) => void; hint?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-mono">{label}</Label>
      {hint && <p className="text-[10px] text-muted-foreground">{hint}</p>}
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => {
          const on = selected.includes(o);
          return (
            <button
              key={o}
              type="button"
              onClick={() => onToggle(o)}
              className={`text-[10px] rounded-full border px-2.5 py-1 transition-colors ${
                on ? 'bg-primary text-primary-foreground border-transparent' : 'border-border text-muted-foreground hover:border-primary/50'
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const TURNKEY_REQUIREMENTS = [
  'Previous completed data center projects',
  'Tier III / Tier IV or TIA-942-related project experience',
  'Client references from mission-critical environments',
  'Strong commissioning records',
  'OEM partnerships and certified installers',
  'Financial strength and bonding capacity',
  'Detailed procurement and long-lead equipment control',
  'Experienced project team CVs',
  'Quality, safety, and document-control systems',
  'Post-handover maintenance and 24/7 support capability',
];

function ProviderRegister({ onCreated, userId }: { onCreated: () => void; userId?: string }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [type, setType] = useState<ProviderType>('turnkey');
  const [form, setForm] = useState({
    company_name: '', continent: '', country: '', years_experience: '', project_count: '',
    total_project_value: '', description: '', website: '',
    address: '', phone: '', email: '', specialist_category: '',
    operational_capacity_mw: '', planned_capacity_mw: '',
    established_year: '', company_size: '', ownership_type: '', contact_person: '',
    maturity_level: '', reach: '', availability: '',
  });
  const [caps, setCaps] = useState<string[]>([]);
  const [freightTypes, setFreightTypes] = useState<string[]>([]);
  const [logoUrl, setLogoUrl] = useState('');
  const [logoUploading, setLogoUploading] = useState(false);
  const [capSearch, setCapSearch] = useState('');
  // Part 1 — capability passport multi-selects
  const [capabilityTags, setCapabilityTags] = useState<string[]>([]);
  const [regionsServed, setRegionsServed] = useState<string[]>([]);
  const [dcExperience, setDcExperience] = useState<string[]>([]);
  const [sectorsServed, setSectorsServed] = useState<string[]>([]);
  const [standards, setStandards] = useState<string[]>([]);
  const [capacityBands, setCapacityBands] = useState<string[]>([]);
  const [deliveryModes, setDeliveryModes] = useState<string[]>([]);
  const [evidenceTypes, setEvidenceTypes] = useState<string[]>([]);
  const [ownershipAttrs, setOwnershipAttrs] = useState<string[]>([]);
  // Qualification gates — turnkey & specialist structuring
  const [tierDesignerRows, setTierDesignerRows] = useState<{ name: string; credential: string }[]>([{ name: '', credential: '' }]);
  const [turnkeyBuildCount, setTurnkeyBuildCount] = useState('');
  const [turnkeyEvidence, setTurnkeyEvidence] = useState('');
  const [turnkeyQuals, setTurnkeyQuals] = useState<string[]>([]);
  // Structured, view-only client references (no documents stored on platform)
  const [referenceContacts, setReferenceContacts] = useState<{ name: string; phone: string; email: string; link: string }[]>([{ name: '', phone: '', email: '', link: '' }]);
  // Aggregated, view-only evidence library links (SharePoint / Google Drive)
  const [evidenceLinks, setEvidenceLinks] = useState<{ label: string; url: string }[]>([{ label: '', url: '' }]);
  const [contractedBy, setContractedBy] = useState('');
  const [contractedProjectCount, setContractedProjectCount] = useState('');



  const capOptions = type === 'turnkey' ? TURNKEY_CAPABILITIES : type === 'operator' ? OPERATOR_CAPABILITIES : SPECIALIST_CAPABILITIES;
  const q = capSearch.trim().toLowerCase();
  const filteredCapOptions = q ? capOptions.filter((c) => c.toLowerCase().includes(q)) : capOptions;
  // Grouped view for specialists; non-specialists keep the flat list under one heading.
  const capGroups = type === 'specialist'
    ? SPECIALIST_GROUPS.map((g) => ({ family: g.family, items: g.items.filter((c) => !q || c.toLowerCase().includes(q)) })).filter((g) => g.items.length > 0)
    : [{ family: '', items: filteredCapOptions }];
  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));
  const toggleCap = (c: string) => setCaps((prev) => prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]);
  const toggleIn = (setter: Dispatch<SetStateAction<string[]>>, v: string) =>
    setter((prev) => prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]);

  const uploadLogo = async (file: File) => {
    if (!userId) { toast.error('Please sign in first'); return; }
    if (!file.type.startsWith('image/')) { toast.error('Please choose an image file'); return; }
    if (file.size > 2 * 1024 * 1024) { toast.error('Logo must be under 2MB'); return; }
    setLogoUploading(true);
    const ext = file.name.split('.').pop() || 'png';
    const path = `${userId}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from('logos').upload(path, file, { upsert: true });
    if (error) { setLogoUploading(false); toast.error('Could not upload logo'); return; }
    const { data } = supabase.storage.from('logos').getPublicUrl(path);
    setLogoUrl(data.publicUrl);
    setLogoUploading(false);
    toast.success('Logo uploaded');
  };


  const submit = async () => {
    if (!userId) { toast.error('Please sign in first'); return; }
    if (!form.company_name.trim() || !form.continent) { toast.error('Company name and continent are required'); return; }
    if (type === 'specialist' && caps.length === 0) { toast.error('Pick at least one specialist discipline'); return; }
    if (type === 'shipping' && freightTypes.length === 0) { toast.error('Pick at least one freight type (road / air / sea / rail)'); return; }
    const evidenceList = turnkeyEvidence.split('\n').map((l) => l.trim()).filter(Boolean);
    const contractedList = contractedBy.split('\n').map((l) => l.trim()).filter(Boolean);
    const cleanTierDesigners = tierDesignerRows
      .map((r) => ({ name: r.name.trim(), credential: r.credential.trim() }))
      .filter((r) => r.name || r.credential);
    const cleanReferenceContacts = referenceContacts
      .map((r) => ({ name: r.name.trim(), phone: r.phone.trim(), email: r.email.trim(), link: r.link.trim() }))
      .filter((r) => r.name || r.phone || r.email || r.link);
    const cleanEvidenceLinks = evidenceLinks
      .map((r) => ({ label: r.label.trim(), url: r.url.trim() }))
      .filter((r) => r.url);
    if (type === 'turnkey') {
      if (cleanTierDesigners.length === 0) { toast.error('Turnkey builders must list their Uptime Institute Tier Designer personnel'); return; }
      if ((parseInt(turnkeyBuildCount) || 0) < 3 || evidenceList.length < 3) {
        toast.error('Turnkey builders need evidence of at least 3 completed turnkey builds'); return;
      }
      if (turnkeyQuals.length < TURNKEY_REQUIREMENTS.length) {
        toast.error('Confirm all turnkey builder requirements to qualify for RFP access'); return;
      }
    }


    setSaving(true);
    const { error } = await supabase.from('dc_providers').insert({
      created_by: userId,
      company_name: form.company_name.trim(),
      provider_type: type,
      continent: form.continent,
      country: form.country.trim() || null,
      years_experience: parseInt(form.years_experience) || 0,
      project_count: parseInt(form.project_count) || 0,
      total_project_value: parseFloat(form.total_project_value) || 0,
      operational_capacity_mw: parseFloat(form.operational_capacity_mw) || 0,
      planned_capacity_mw: parseFloat(form.planned_capacity_mw) || 0,
      specialist_category: type === 'specialist' ? (caps[0] ?? null) : null,
      capabilities: caps,
      freight_types: type === 'shipping' ? freightTypes : [],
      logo_url: logoUrl.trim() || null,
      description: form.description.trim() || null,
      website: form.website.trim() || null,
      address: form.address.trim() || null,
      phone: form.phone.trim() || null,
      email: form.email.trim() || null,
      // Part 1 — capability passport
      established_year: parseInt(form.established_year) || null,
      company_size: form.company_size || null,
      ownership_type: form.ownership_type || null,
      contact_person: form.contact_person.trim() || null,
      maturity_level: form.maturity_level || null,
      reach: form.reach || null,
      availability: form.availability || null,
      capability_tags: capabilityTags,
      regions_served: regionsServed,
      dc_experience: dcExperience,
      sectors_served: sectorsServed,
      standards_familiarity: standards,
      capacity_bands: capacityBands,
      delivery_modes: deliveryModes,
      evidence_types: evidenceTypes,
      ownership_attributes: ownershipAttrs,
      // Qualification gates — turnkey stays unqualified until verified
      turnkey_qualified: false,
      tier_designers: type === 'turnkey' ? cleanTierDesigners : [],
      turnkey_build_count: type === 'turnkey' ? (parseInt(turnkeyBuildCount) || 0) : 0,
      turnkey_evidence: type === 'turnkey' ? evidenceList : [],
      turnkey_qualifications: type === 'turnkey' ? turnkeyQuals : [],
      turnkey_references: type === 'turnkey' && cleanReferenceContacts.length
        ? cleanReferenceContacts.map((r) => [r.name, r.phone, r.email, r.link].filter(Boolean).join(' — ')).join('\n')
        : null,
      turnkey_reference_contacts: type === 'turnkey' ? cleanReferenceContacts : [],
      evidence_library_links: type === 'turnkey' ? cleanEvidenceLinks : [],
      contracted_by: type === 'specialist' ? contractedList : [],
      contracted_project_count: type === 'specialist' ? (parseInt(contractedProjectCount) || 0) : 0,
    });

    setSaving(false);
    if (error) { toast.error('Could not save listing'); return; }
    toast.success(type === 'turnkey'
      ? 'Listed. Your turnkey qualification (Tier Designers + 3 builds) is pending verification before you can access RFPs.'
      : 'Your company is now listed and ranked');
    setOpen(false);
    setForm({ company_name: '', continent: '', country: '', years_experience: '', project_count: '', total_project_value: '', description: '', website: '', address: '', phone: '', email: '', specialist_category: '', operational_capacity_mw: '', planned_capacity_mw: '', established_year: '', company_size: '', ownership_type: '', contact_person: '', maturity_level: '', reach: '', availability: '' });
    setCaps([]);
    setFreightTypes([]);
    setLogoUrl('');
    setCapSearch('');
    setTierDesignerRows([{ name: '', credential: '' }]); setTurnkeyBuildCount(''); setTurnkeyEvidence(''); setTurnkeyQuals([]); setReferenceContacts([{ name: '', phone: '', email: '', link: '' }]); setEvidenceLinks([{ label: '', url: '' }]); setContractedBy(''); setContractedProjectCount('');
    setCapabilityTags([]); setRegionsServed([]); setDcExperience([]); setSectorsServed([]);
    setStandards([]); setCapacityBands([]); setDeliveryModes([]); setEvidenceTypes([]); setOwnershipAttrs([]);

    onCreated();
  };



  return (
    <Card className="border-border">
      <CardHeader>
        <CardTitle className="text-lg font-mono">List your company in the marketplace</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground leading-relaxed">
          Register as a <strong>turnkey data center builder</strong>, a <strong>specialist supplier</strong> (fire, cooling,
          power, DCIM, civil, UPS, switchgear and more), a <strong>data center operator</strong> (showing your operational
          and planned capacity), or a <strong>shipping / logistics agent</strong> (your contact details, years of experience
          and freight modes). Your ranking is calculated automatically from the depth of detail you provide.
        </p>
        <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 p-3 space-y-1.5">
          <p className="text-[11px] font-mono text-emerald-500 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" /> Local supplier advantage
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Are you a local supplier or specialist?</strong> Listing your company puts you
            in front of turnkey builders sourcing on your continent. Local sourcing cuts shipping costs, import duties and lead
            times — so your pricing becomes more competitive and you're far more likely to win the job. Buyers can filter for
            in-region partners, giving nearby suppliers a real edge over distant competitors.
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 font-mono"><Plus className="w-4 h-4" /> Add your company</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
            <DialogHeader><DialogTitle className="font-mono">Company listing</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs font-mono">Provider type</Label>
                <Select value={type} onValueChange={(v) => { setType(v as ProviderType); setCaps([]); }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PROVIDER_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {type === 'specialist' && (
                <p className="text-[11px] text-muted-foreground">
                  Tick every discipline you deliver below — each is filterable on its own, so single-product specialists
                  (e.g. only batteries, or only ventilation) still show up.
                </p>
              )}

              <div className="space-y-2">
                <Label className="text-xs font-mono">Company name *</Label>
                <Input value={form.company_name} onChange={(e) => set('company_name', e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-mono">Company logo</Label>
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 shrink-0 rounded-md border border-border bg-muted/40 flex items-center justify-center overflow-hidden">
                    {logoUrl ? (
                      <img src={logoUrl} alt="Company logo preview" className="w-full h-full object-contain" />
                    ) : (
                      <Building2 className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <Input
                        type="file"
                        accept="image/*"
                        className="text-xs file:text-xs file:font-mono"
                        disabled={logoUploading}
                        onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadLogo(f); }}
                      />
                      {logoUploading && <Loader2 className="w-4 h-4 animate-spin text-primary shrink-0" />}
                      {logoUrl && !logoUploading && (
                        <Button type="button" size="icon" variant="ghost" className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive" onClick={() => setLogoUrl('')}>
                          <X className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                    <Input
                      value={logoUrl}
                      onChange={(e) => setLogoUrl(e.target.value)}
                      placeholder="…or paste a logo image URL"
                      className="text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="text-xs font-mono">Continent *</Label>
                  <Select value={form.continent} onValueChange={(v) => set('continent', v)}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>{CONTINENTS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-mono">Country</Label>
                  <Input value={form.country} onChange={(e) => set('country', e.target.value)} />
                </div>
              </div>
              {type === 'shipping' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Years of experience</Label>
                    <Input type="number" value={form.years_experience} onChange={(e) => set('years_experience', e.target.value)} placeholder="e.g. 12" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Type of freight you handle *</Label>
                    <div className="flex flex-wrap gap-2">
                      {FREIGHT_TYPES.map((ft) => {
                        const active = freightTypes.includes(ft);
                        return (
                          <button
                            key={ft}
                            type="button"
                            onClick={() => setFreightTypes((prev) => prev.includes(ft) ? prev.filter((x) => x !== ft) : [...prev, ft])}
                            className={`text-xs font-mono rounded-full border px-3 py-1.5 transition-colors ${active ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/40'}`}
                          >
                            {ft}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[10px] text-muted-foreground">Only your contact details, years of experience and freight modes are listed — nothing else is required.</p>
                  </div>
                </div>
              )}
              {type !== 'operator' && type !== 'shipping' && (
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Years exp.</Label>
                    <Input type="number" value={form.years_experience} onChange={(e) => set('years_experience', e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Projects</Label>
                    <Input type="number" value={form.project_count} onChange={(e) => set('project_count', e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Value ($)</Label>
                    <Input type="number" value={form.total_project_value} onChange={(e) => set('total_project_value', e.target.value)} placeholder="USD" />
                  </div>
                </div>
              )}
              {type === 'operator' && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Operational capacity (MW)</Label>
                    <Input type="number" value={form.operational_capacity_mw} onChange={(e) => set('operational_capacity_mw', e.target.value)} placeholder="Live today" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Planned capacity (MW)</Label>
                    <Input type="number" value={form.planned_capacity_mw} onChange={(e) => set('planned_capacity_mw', e.target.value)} placeholder="Pipeline" />
                  </div>
                </div>
              )}

              {type === 'turnkey' && (
                <div className="space-y-3 rounded-md border border-amber-500/30 bg-amber-500/5 p-3">
                  <p className="text-[11px] font-mono text-amber-400 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" /> Turnkey qualification (required, verified before RFP access)
                  </p>
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Uptime Institute Tier Designer personnel *</Label>
                    <div className="space-y-2">
                      {tierDesignerRows.map((row, i) => (
                        <div key={i} className="flex gap-2 items-start">
                          <Input
                            value={row.name}
                            onChange={(e) => setTierDesignerRows((p) => p.map((r, idx) => idx === i ? { ...r, name: e.target.value } : r))}
                            placeholder="Full name — e.g. Jane Doe"
                            className="text-xs flex-1"
                          />
                          <Input
                            value={row.credential}
                            onChange={(e) => setTierDesignerRows((p) => p.map((r, idx) => idx === i ? { ...r, credential: e.target.value } : r))}
                            placeholder="ATD credential — e.g. ATD #1234"
                            className="text-xs flex-1"
                          />
                          <Button
                            type="button" size="icon" variant="ghost"
                            className="h-9 w-9 shrink-0 text-muted-foreground hover:text-destructive"
                            disabled={tierDesignerRows.length === 1}
                            onClick={() => setTierDesignerRows((p) => p.filter((_, idx) => idx !== i))}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      ))}
                      <Button
                        type="button" size="sm" variant="outline"
                        className="h-7 text-xs font-mono gap-1"
                        onClick={() => setTierDesignerRows((p) => [...p, { name: '', credential: '' }])}
                      >
                        <Plus className="w-3 h-3" /> Add personnel
                      </Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-2 col-span-1">
                      <Label className="text-xs font-mono">Turnkey builds *</Label>
                      <Input type="number" min={3} value={turnkeyBuildCount} onChange={(e) => setTurnkeyBuildCount(e.target.value)} placeholder="≥ 3" />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label className="text-xs font-mono">Project evidence (≥3 links/refs) *</Label>
                      <Textarea
                        value={turnkeyEvidence}
                        onChange={(e) => setTurnkeyEvidence(e.target.value)}
                        placeholder={'One completed build per line — project name, capacity, link'}
                        className="text-xs min-h-[60px]"
                      />
                    </div>
                  </div>

                  {/* Aggregated, view-only evidence library links */}
                  <div className="space-y-2">
                    <Label className="text-xs font-mono flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5" /> Evidence library links (view-only)
                    </Label>
                    <p className="text-[10px] text-muted-foreground leading-relaxed">
                      Link to where your structured evidence lives (SharePoint / Google Drive / data room).
                      CAROT only aggregates the links — nothing is stored here. Share folders as
                      <strong> view-only, download disabled</strong> so your evidence stays protected.
                    </p>
                    <div className="space-y-2">
                      {evidenceLinks.map((row, i) => (
                        <div key={i} className="flex gap-2 items-start">
                          <Input
                            value={row.label}
                            onChange={(e) => setEvidenceLinks((p) => p.map((r, idx) => idx === i ? { ...r, label: e.target.value } : r))}
                            placeholder="Label — e.g. Commissioning records"
                            className="text-xs w-2/5"
                          />
                          <Input
                            value={row.url}
                            onChange={(e) => setEvidenceLinks((p) => p.map((r, idx) => idx === i ? { ...r, url: e.target.value } : r))}
                            placeholder="https://...sharepoint / drive.google.com/..."
                            className="text-xs flex-1"
                          />
                          <Button
                            type="button" size="icon" variant="ghost"
                            className="h-9 w-9 shrink-0 text-muted-foreground hover:text-destructive"
                            disabled={evidenceLinks.length === 1}
                            onClick={() => setEvidenceLinks((p) => p.filter((_, idx) => idx !== i))}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      ))}
                      <Button
                        type="button" size="sm" variant="outline"
                        className="h-7 text-xs font-mono gap-1"
                        onClick={() => setEvidenceLinks((p) => [...p, { label: '', url: '' }])}
                      >
                        <Plus className="w-3 h-3" /> Add evidence link
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Turnkey builder requirements (confirm all) *</Label>
                    <div className="grid grid-cols-1 gap-1.5 rounded-md border border-amber-500/20 bg-background/40 p-2.5">
                      {TURNKEY_REQUIREMENTS.map((req) => {
                        const checked = turnkeyQuals.includes(req);
                        return (
                          <label key={req} className="flex items-start gap-2 cursor-pointer text-xs">
                            <Checkbox
                              checked={checked}
                              onCheckedChange={() => toggleIn(setTurnkeyQuals, req)}
                              className="mt-0.5"
                            />
                            <span className={checked ? 'text-foreground' : 'text-muted-foreground'}>{req}</span>
                          </label>
                        );
                      })}
                    </div>
                    <p className="text-[10px] text-muted-foreground">
                      {turnkeyQuals.length}/{TURNKEY_REQUIREMENTS.length} confirmed — all required for RFP access.
                    </p>
                  </div>

                  {/* Structured client references — contact + view-only reference link */}
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Client references (mission-critical environments)</Label>
                    <p className="text-[10px] text-muted-foreground leading-relaxed">
                      Give the client contact so operators can verify you. For the reference letter, paste a
                      <strong> view-only link</strong> (download disabled). Documents are never stored on CAROT —
                      they're only kept once a tender is awarded, in the operator's own folder.
                    </p>
                    <div className="space-y-3">
                      {referenceContacts.map((row, i) => (
                        <div key={i} className="rounded-md border border-amber-500/20 bg-background/40 p-2.5 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono text-muted-foreground">Reference {i + 1}</span>
                            <Button
                              type="button" size="icon" variant="ghost"
                              className="h-6 w-6 text-muted-foreground hover:text-destructive"
                              disabled={referenceContacts.length === 1}
                              onClick={() => setReferenceContacts((p) => p.filter((_, idx) => idx !== i))}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <Input
                              value={row.name}
                              onChange={(e) => setReferenceContacts((p) => p.map((r, idx) => idx === i ? { ...r, name: e.target.value } : r))}
                              placeholder="Client contact name"
                              className="text-xs"
                            />
                            <Input
                              value={row.phone}
                              onChange={(e) => setReferenceContacts((p) => p.map((r, idx) => idx === i ? { ...r, phone: e.target.value } : r))}
                              placeholder="Contact number (+code)"
                              className="text-xs"
                            />
                          </div>
                          <Input
                            type="email"
                            value={row.email}
                            onChange={(e) => setReferenceContacts((p) => p.map((r, idx) => idx === i ? { ...r, email: e.target.value } : r))}
                            placeholder="Contact email"
                            className="text-xs"
                          />
                          <Input
                            value={row.link}
                            onChange={(e) => setReferenceContacts((p) => p.map((r, idx) => idx === i ? { ...r, link: e.target.value } : r))}
                            placeholder="View-only reference letter link (SharePoint / Drive)"
                            className="text-xs"
                          />
                        </div>
                      ))}
                      <Button
                        type="button" size="sm" variant="outline"
                        className="h-7 text-xs font-mono gap-1"
                        onClick={() => setReferenceContacts((p) => [...p, { name: '', phone: '', email: '', link: '' }])}
                      >
                        <Plus className="w-3 h-3" /> Add reference
                      </Button>
                    </div>
                  </div>

                </div>
              )}

              {type === 'specialist' && (
                <div className="space-y-3 rounded-md border border-primary/30 bg-primary/5 p-3">
                  <p className="text-[11px] font-mono text-primary flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" /> Specialist track record (keeps the space controlled)
                  </p>
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Turnkey builders who contracted you</Label>
                    <Textarea
                      value={contractedBy}
                      onChange={(e) => setContractedBy(e.target.value)}
                      placeholder={'One per line — e.g. Master Power Technologies'}
                      className="text-xs min-h-[50px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Projects contracted for</Label>
                    <Input type="number" value={contractedProjectCount} onChange={(e) => setContractedProjectCount(e.target.value)} placeholder="Number of projects" />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-xs font-mono">Address</Label>
                <Input value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="Head office address" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="text-xs font-mono">Landline (with country code)</Label>
                  <Input value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+27 11 000 0000" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-mono">Email</Label>
                  <Input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="sales@company.com" />
                </div>
              </div>
              {type !== 'operator' && type !== 'shipping' && (
              <div className="space-y-2">
                <Label className="text-xs font-mono">
                  What you specialise in {type === 'specialist' && '— tick every component you provide'}
                </Label>
                {caps.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {caps.map((c) => (
                      <Badge key={c} variant="secondary" className="text-[10px] cursor-pointer" onClick={() => toggleCap(c)}>
                        {c} ✕
                      </Badge>
                    ))}
                  </div>
                )}
                {type === 'specialist' && (
                  <Input
                    value={capSearch}
                    onChange={(e) => setCapSearch(e.target.value)}
                    placeholder="Search components (e.g. tiles, windows, busbar, UPS)…"
                    className="text-xs"
                  />
                )}
                <div className="grid grid-cols-1 gap-1.5 max-h-64 overflow-y-auto border border-border rounded-md p-2">
                  {capGroups.map((g) => (
                    <div key={g.family || 'all'} className="space-y-1.5">
                      {g.family && (
                        <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground pt-1.5 pb-0.5 border-b border-border/60">
                          {g.family}
                        </p>
                      )}
                      {g.items.map((c) => (
                        <label key={c} className="flex items-center gap-2 text-xs cursor-pointer pl-0.5">
                          <Checkbox checked={caps.includes(c)} onCheckedChange={() => toggleCap(c)} />
                          {c}
                        </label>
                      ))}
                    </div>
                  ))}
                  {capGroups.length === 0 && (
                    <p className="text-[11px] text-muted-foreground py-2 text-center">No component matches "{capSearch}".</p>
                  )}
                </div>

              </div>
              )}

              <div className="space-y-2">
                <Label className="text-xs font-mono">
                  {type === 'operator' ? 'About your organisation — a short story of who you are' : 'Experience / project highlights'}
                </Label>
                <Textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={3} placeholder={type === 'operator' ? 'Tell us briefly who you are as a data center operator / owner.' : 'Describe your depth of experience and notable projects — more detail ranks you higher.'} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-mono">Contact person</Label>
                <Input value={form.contact_person} onChange={(e) => set('contact_person', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-mono">Website</Label>
                <Input value={form.website} onChange={(e) => set('website', e.target.value)} placeholder="https://" />
              </div>
              {type === 'operator' && (
                <ChipMulti label="Where you have data centers around the world" options={CONTINENTS}
                  selected={regionsServed} onToggle={(v) => toggleIn(setRegionsServed, v)} />
              )}


              {/* Part 1 — Capability Passport (not for operators) */}
              {type !== 'operator' && type !== 'shipping' && (
              <div className="pt-2 border-t border-border space-y-4">

                <p className="text-xs font-mono uppercase tracking-wider text-primary">Capability passport</p>
                <p className="text-[10px] text-muted-foreground -mt-2">
                  The more of your professional data-center passport you complete, the higher your capability score and
                  the more matches you receive.
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Established year</Label>
                    <Input type="number" value={form.established_year} onChange={(e) => set('established_year', e.target.value)} placeholder="e.g. 2014" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Contact person</Label>
                    <Input value={form.contact_person} onChange={(e) => set('contact_person', e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Company size</Label>
                    <Select value={form.company_size} onValueChange={(v) => set('company_size', v)}>
                      <SelectTrigger><SelectValue placeholder="Employees" /></SelectTrigger>
                      <SelectContent>{COMPANY_SIZES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Ownership type</Label>
                    <Select value={form.ownership_type} onValueChange={(v) => set('ownership_type', v)}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>{OWNERSHIP_TYPES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Maturity level</Label>
                    <Select value={form.maturity_level} onValueChange={(v) => set('maturity_level', v)}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>{MATURITY_LEVELS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Reach</Label>
                    <Select value={form.reach} onValueChange={(v) => set('reach', v)}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>{REACH_LEVELS.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label className="text-xs font-mono">Availability</Label>
                    <Select value={form.availability} onValueChange={(v) => set('availability', v)}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>{AVAILABILITY_OPTIONS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>

                <ChipMulti label="Capability tags — what you can do" options={CAPABILITY_TAGS}
                  selected={capabilityTags} onToggle={(v) => toggleIn(setCapabilityTags, v)} />
                <ChipMulti label="Data-center experience" options={DC_EXPERIENCE}
                  selected={dcExperience} onToggle={(v) => toggleIn(setDcExperience, v)} />
                <ChipMulti label="Sectors served" options={SECTORS_SERVED}
                  selected={sectorsServed} onToggle={(v) => toggleIn(setSectorsServed, v)} />
                <ChipMulti label="Standards familiarity" options={STANDARDS_FAMILIARITY}
                  selected={standards} onToggle={(v) => toggleIn(setStandards, v)} />
                <ChipMulti label="Project capacity you can handle" options={CAPACITY_BANDS}
                  selected={capacityBands} onToggle={(v) => toggleIn(setCapacityBands, v)} />
                <ChipMulti label="Delivery modes" options={DELIVERY_MODES}
                  selected={deliveryModes} onToggle={(v) => toggleIn(setDeliveryModes, v)} />
                <ChipMulti label="Regions you can work in" options={CONTINENTS}
                  selected={regionsServed} onToggle={(v) => toggleIn(setRegionsServed, v)} />
                <ChipMulti label="Evidence you can provide" options={EVIDENCE_TYPES}
                  selected={evidenceTypes} onToggle={(v) => toggleIn(setEvidenceTypes, v)} />
                <ChipMulti label="Inclusive economy attributes" options={OWNERSHIP_ATTRIBUTES}
                  hint="Helps buyers discover capable local, SME and emerging specialists. Optional — declare only what applies."
                  selected={ownershipAttrs} onToggle={(v) => toggleIn(setOwnershipAttrs, v)} />

                <div className="rounded-md border border-border bg-muted/30 p-3">
                  <p className="text-[11px] font-mono text-muted-foreground">
                    Live capability score preview:{' '}
                    <span className="text-primary font-semibold">
                      {computeProviderScore({
                        years_experience: parseInt(form.years_experience) || 0,
                        project_count: parseInt(form.project_count) || 0,
                        dc_experience: dcExperience,
                        standards_familiarity: standards,
                        regions_served: regionsServed,
                        capacity_bands: capacityBands,
                        evidence_types: evidenceTypes,
                        verification_badges: [],
                        description: form.description,
                      }).total}/100
                    </span>{' '}
                    — verification badges are awarded after evidence review and add further points.
                  </p>
                </div>

                {/* Part 6 — verification readiness preview */}
                {(() => {
                  const v = computeVerification({ verified: false, evidence_types: evidenceTypes, verification_badges: [] });
                  return (
                    <div className="rounded-md border border-emerald-500/20 bg-emerald-500/5 p-3 space-y-1.5">
                      <p className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> Verification readiness: {v.readiness}% · {v.tier}
                      </p>
                      {v.eligibleBadges.length > 0 ? (
                        <p className="text-[10px] font-mono text-muted-foreground">
                          Your evidence qualifies you for: {v.eligibleBadges.join(', ')} — awarded after our team reviews your proof.
                        </p>
                      ) : (
                        <p className="text-[10px] font-mono text-muted-foreground">
                          Add evidence above (project photos, references, certifications…) to unlock verification badges and build buyer trust.
                        </p>
                      )}
                    </div>
                  );
                })()}
              </div>
              )}


            </div>
            <DialogFooter>
              <Button onClick={submit} disabled={saving} className="gap-2 font-mono">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null} Submit listing
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}

interface ExpansionSpec {
  id: string;
  created_by: string;
  operator_company: string;
  continent: string | null;
  country: string | null;
  title: string;
  description: string | null;
  scope_items: string[];
  is_full_mep: boolean;
  budget_usd: number | null;
  timeline: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  document_path: string | null;
  document_name: string | null;
  created_at: string;
}

function ExpansionSpecs({ userId }: { userId?: string }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [scopeSearch, setScopeSearch] = useState('');
  const [scope, setScope] = useState<string[]>([]);
  const [docFile, setDocFile] = useState<File | null>(null);

  const { data: subscribed = false } = useQuery({
    queryKey: ['my_subscription', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data } = await (supabase as any)
        .from('profiles')
        .select('subscription_active')
        .eq('user_id', userId)
        .maybeSingle();
      return !!data?.subscription_active;
    },
  });
  const [form, setForm] = useState({
    operator_company: '', continent: '', country: '', title: '', description: '',
    budget_usd: '', timeline: '', contact_email: '', contact_phone: '',
  });
  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));
  const toggleScope = (c: string) =>
    setScope((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  const fullMep = isFullMepScope(scope);
  const q = scopeSearch.trim().toLowerCase();
  const scopeGroups = SPECIALIST_GROUPS
    .map((g) => ({ family: g.family, items: g.items.filter((c) => !q || c.toLowerCase().includes(q)) }))
    .filter((g) => g.items.length > 0);

  const { data: specs = [], isLoading } = useQuery({
    queryKey: ['dc_expansion_specs'],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('dc_expansion_specs')
        .select('id,created_by,operator_company,continent,country,title,description,scope_items,is_full_mep,timeline,document_path,document_name,created_at,updated_at')
        .order('created_at', { ascending: false });
      if (error) throw error;
      const base = (data ?? []) as ExpansionSpec[];

      // Contact details and budget are only returned to the spec owner via a
      // secured lookup — competing providers never receive them.
      const { data: contacts } = await (supabase as any).rpc('get_expansion_spec_contacts');
      const contactMap = new Map(
        ((contacts ?? []) as { id: string; contact_email: string | null; contact_phone: string | null; budget_usd: number | null }[])
          .map((c) => [c.id, c]),
      );
      return base.map((s) => {
        const c = contactMap.get(s.id);
        return {
          ...s,
          contact_email: c?.contact_email ?? null,
          contact_phone: c?.contact_phone ?? null,
          budget_usd: c?.budget_usd ?? null,
        };
      }) as ExpansionSpec[];
    },
  });

  const submit = async () => {
    if (!userId) { toast.error('Please sign in first'); return; }
    if (!form.operator_company.trim() || !form.title.trim()) { toast.error('Company name and a spec title are required'); return; }
    if (scope.length === 0) { toast.error('Pick at least one component to upgrade'); return; }
    setSaving(true);

    let documentPath: string | null = null;
    let documentName: string | null = null;
    if (docFile) {
      const ext = docFile.name.split('.').pop() || 'bin';
      const path = `${userId}/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('spec-documents').upload(path, docFile);
      if (upErr) { setSaving(false); toast.error('Could not upload document'); return; }
      documentPath = path;
      documentName = docFile.name;
    }

    const { error } = await (supabase as any).from('dc_expansion_specs').insert({
      created_by: userId,
      operator_company: form.operator_company.trim(),
      continent: form.continent || null,
      country: form.country.trim() || null,
      title: form.title.trim(),
      description: form.description.trim() || null,
      scope_items: scope,
      is_full_mep: fullMep,
      budget_usd: parseFloat(form.budget_usd) || null,
      timeline: form.timeline.trim() || null,
      contact_email: form.contact_email.trim() || null,
      contact_phone: form.contact_phone.trim() || null,
      document_path: documentPath,
      document_name: documentName,
    });
    setSaving(false);
    if (error) { toast.error('Could not publish spec'); return; }
    toast.success(fullMep ? 'Full MEP spec published — turnkey builders can now see it' : 'Spec published — only matching specialists can see it');
    setOpen(false);
    setForm({ operator_company: '', continent: '', country: '', title: '', description: '', budget_usd: '', timeline: '', contact_email: '', contact_phone: '' });
    setScope([]);
    setScopeSearch('');
    setDocFile(null);
    queryClient.invalidateQueries({ queryKey: ['dc_expansion_specs'] });
  };

  const remove = async (id: string) => {
    const { error } = await (supabase as any).from('dc_expansion_specs').delete().eq('id', id);
    if (error) { toast.error('Could not delete spec'); return; }
    toast.success('Spec deleted');
    queryClient.invalidateQueries({ queryKey: ['dc_expansion_specs'] });
  };

  return (
    <div className="space-y-6">
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-lg font-mono flex items-center gap-2">
            <Layers className="w-4 h-4 text-primary" /> Expansion & upgrade specifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            For <strong>existing data center operators</strong> who want to expand or upgrade a facility. Publish a spec of
            exactly what you want done. <strong>Full MEP (mechanical + electrical + plumbing) upgrades</strong> are shown to
            turnkey data center builders first. Narrower, niche upgrades are visible <strong>only to the companies in that
            scope</strong> — e.g. a camera upgrade is seen only by security &amp; access-control firms, never by a doors,
            civil or racks company.
          </p>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 font-mono"><Plus className="w-4 h-4" /> Publish an upgrade spec</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
              <DialogHeader><DialogTitle className="font-mono">New expansion / upgrade spec</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-xs font-mono">Operator / facility company *</Label>
                  <Input value={form.operator_company} onChange={(e) => set('operator_company', e.target.value)} placeholder="Your company / facility name" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-mono">Spec title *</Label>
                  <Input value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Phase 2 cooling upgrade, CCTV refresh" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Continent</Label>
                    <Select value={form.continent} onValueChange={(v) => set('continent', v)}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>{CONTINENTS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Country</Label>
                    <Input value={form.country} onChange={(e) => set('country', e.target.value)} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-mono">Scope — what needs upgrading? *</Label>
                  <p className="text-[11px] text-muted-foreground">
                    Tick every component in scope. Picking work across mechanical, electrical and plumbing marks this as a
                    full MEP upgrade for turnkey builders.
                  </p>
                  {scope.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {scope.map((c) => (
                        <Badge key={c} variant="secondary" className="text-[10px] cursor-pointer" onClick={() => toggleScope(c)}>{c} ✕</Badge>
                      ))}
                    </div>
                  )}
                  <div className={`rounded-md border px-3 py-2 text-[11px] font-mono ${fullMep ? 'border-primary/40 bg-primary/5 text-primary' : 'border-border text-muted-foreground'}`}>
                    {fullMep
                      ? '✓ Full MEP upgrade — visible to turnkey data center builders.'
                      : 'Niche upgrade — visible only to specialists matching the selected scope.'}
                  </div>
                  <Input value={scopeSearch} onChange={(e) => setScopeSearch(e.target.value)} placeholder="Search components (e.g. cameras, chillers, distribution boards)…" className="text-xs" />
                  <div className="grid grid-cols-1 gap-1.5 max-h-64 overflow-y-auto border border-border rounded-md p-2">
                    {scopeGroups.map((g) => (
                      <div key={g.family} className="space-y-1.5">
                        <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground pt-1.5 pb-0.5 border-b border-border/60">{g.family}</p>
                        {g.items.map((c) => (
                          <label key={c} className="flex items-center gap-2 text-xs cursor-pointer pl-0.5">
                            <Checkbox checked={scope.includes(c)} onCheckedChange={() => toggleScope(c)} />
                            {c}
                          </label>
                        ))}
                      </div>
                    ))}
                    {scopeGroups.length === 0 && (
                      <p className="text-[11px] text-muted-foreground py-2 text-center">No component matches "{scopeSearch}".</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-mono">Spec details</Label>
                  <Textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={3} placeholder="Describe the scope, quantities, standards and constraints in as much detail as possible." />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Budget ($)</Label>
                    <Input type="number" value={form.budget_usd} onChange={(e) => set('budget_usd', e.target.value)} placeholder="USD (optional)" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Timeline</Label>
                    <Input value={form.timeline} onChange={(e) => set('timeline', e.target.value)} placeholder="e.g. Q3 2026" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Contact email</Label>
                    <Input type="email" value={form.contact_email} onChange={(e) => set('contact_email', e.target.value)} placeholder="procurement@company.com" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-mono">Contact phone</Label>
                    <Input value={form.contact_phone} onChange={(e) => set('contact_phone', e.target.value)} placeholder="+27 11 000 0000" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-mono">Specification document</Label>
                  <p className="text-[11px] text-muted-foreground">
                    Attach the full specification (PDF or image). It will be previewed faintly to providers — only subscribers can download the usable file.
                  </p>
                  <label className="flex items-center gap-2 rounded-md border border-dashed border-border px-3 py-3 text-xs font-mono cursor-pointer hover:border-primary/40 transition-colors">
                    <Upload className="w-4 h-4 text-primary" />
                    <span className="truncate">{docFile ? docFile.name : 'Choose a PDF or image…'}</span>
                    <input
                      type="file"
                      accept="application/pdf,image/*"
                      className="hidden"
                      onChange={(e) => setDocFile(e.target.files?.[0] ?? null)}
                    />
                  </label>
                  {docFile && (
                    <button type="button" className="text-[10px] font-mono text-destructive" onClick={() => setDocFile(null)}>Remove file</button>
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button onClick={submit} disabled={saving} className="gap-2 font-mono">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null} Publish spec
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
        <Lock className="w-3.5 h-3.5 text-primary" />
        You only see specs that match your scope of work.
      </div>

      {isLoading ? (
        <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
      ) : (
        <div className="grid gap-3">
          {specs.map((s) => (
            <Card key={s.id} className="border-border">
              <CardContent className="py-4">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-mono font-semibold text-foreground">{s.title}</h3>
                      {s.is_full_mep ? (
                        <Badge variant="outline" className="text-[9px] font-mono border-primary/40 text-primary">Full MEP</Badge>
                      ) : (
                        <Badge variant="outline" className="text-[9px] font-mono">Niche upgrade</Badge>
                      )}
                      <Badge variant="outline" className="text-[9px] font-mono text-muted-foreground">
                        {s.operator_company}{s.continent ? ` · ${s.continent}` : ''}{s.country ? ` · ${s.country}` : ''}
                      </Badge>
                    </div>
                    {s.description && <p className="text-xs text-muted-foreground mt-1">{s.description}</p>}
                    <div className="flex flex-wrap gap-1 mt-2">
                      {s.scope_items.map((c) => (
                        <span key={c} className="text-[9px] font-mono bg-muted px-1.5 py-0.5 rounded text-muted-foreground">{c}</span>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-0.5 mt-2 text-[10px] font-mono text-muted-foreground border-t border-border pt-2">
                      {s.budget_usd ? <span>{formatUsd(s.budget_usd)} budget</span> : null}
                      {s.timeline && <span>🗓 {s.timeline}</span>}
                      {s.contact_email && <a href={`mailto:${s.contact_email}`} className="text-primary">✉ {s.contact_email}</a>}
                      {s.contact_phone && <span>☎ {s.contact_phone}</span>}
                    </div>
                    {s.document_path && (
                      <SpecDocument
                        path={s.document_path}
                        name={s.document_name}
                        canDownload={subscribed || s.created_by === userId}
                      />
                    )}
                  </div>
                  {s.created_by === userId && (
                    <Button variant="ghost" size="sm" className="gap-1 text-destructive shrink-0" onClick={() => remove(s.id)}>
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
          {specs.length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-10 font-mono">
              No expansion specs visible to you yet. Operators: publish one above. Providers: only specs matching your scope appear here.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function SpecDocument({ path, name, canDownload }: { path: string; name: string | null; canDownload: boolean }) {
  const isPdf = (name || path).toLowerCase().endsWith('.pdf');

  const { data: url } = useQuery({
    queryKey: ['spec_doc_url', path],
    queryFn: async () => {
      const { data } = await supabase.storage.from('spec-documents').createSignedUrl(path, 600);
      return data?.signedUrl ?? null;
    },
  });

  const download = async () => {
    if (!canDownload) { toast.error('Downloading specs requires an active subscription'); return; }
    const { data, error } = await supabase.storage.from('spec-documents').download(path);
    if (error || !data) { toast.error('Could not download document'); return; }
    const objectUrl = URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = name || 'specification';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(objectUrl);
  };

  return (
    <div className="mt-3 border-t border-border pt-3 space-y-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="flex items-center gap-1.5 text-[10px] font-mono text-muted-foreground">
          <FileText className="w-3.5 h-3.5 text-primary" /> {name || 'Specification document'}
        </span>
        <Button
          size="sm"
          variant={canDownload ? 'default' : 'outline'}
          className="gap-1.5 font-mono text-[10px] h-7"
          onClick={download}
          disabled={!canDownload}
        >
          {canDownload ? <Download className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
          {canDownload ? 'Download' : 'Subscribe to download'}
        </Button>
      </div>

      {/* Faint preview — readable but watermarked, full download is gated */}
      <div className="relative rounded-md border border-border overflow-hidden bg-muted/30" style={{ height: 320 }}>
        {url ? (
          isPdf ? (
            <iframe
              src={`${url}#toolbar=0&navpanes=0`}
              title="Specification preview"
              className="w-full h-full opacity-40 pointer-events-none select-none"
            />
          ) : (
            <img
              src={url}
              alt="Specification preview"
              className="w-full h-full object-contain opacity-40 pointer-events-none select-none"
            />
          )
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin" />
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-base font-mono uppercase tracking-[0.3em] text-foreground/20 -rotate-12 flex items-center gap-2">
            <Eye className="w-4 h-4" /> Preview only
          </span>
        </div>
      </div>
    </div>
  );
}





function SiteField({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="space-y-2">
      <Label className="text-xs font-mono">{label}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  );
}

function YesNoField({ label, value, flagged, onChange }: { label: string; value: string; flagged: boolean; onChange: (v: string) => void }) {
  const opts = [
    { v: 'yes', l: 'Yes' },
    { v: 'no', l: 'No' },
    { v: 'unsure', l: 'Unsure' },
  ];
  return (
    <div className="flex items-start justify-between gap-3 py-1">
      <Label className={`text-xs leading-snug pt-1 ${flagged ? 'text-destructive' : 'text-foreground'}`}>{label}</Label>
      <div className="flex shrink-0 rounded-md border border-border overflow-hidden">
        {opts.map((o) => {
          const active = value === o.v;
          const danger = active && flagged;
          return (
            <button
              key={o.v}
              type="button"
              onClick={() => onChange(o.v)}
              className={`px-3 py-1.5 text-[11px] font-mono transition-colors ${
                danger
                  ? 'bg-destructive text-destructive-foreground'
                  : active
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-transparent text-muted-foreground hover:bg-muted'
              }`}
            >
              {o.l}
            </button>
          );
        })}
      </div>
    </div>
  );
}


