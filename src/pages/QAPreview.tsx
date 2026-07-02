import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { toPng } from 'html-to-image';
import JSZip from 'jszip';
import { Download, Map as MapIcon, Loader2 } from 'lucide-react';
import {
  screenInventoryMd, workflowMapMd, componentInventoryMd,
  knownLimitationsMd, mockDataJson,
} from '@/lib/qa-export';
import { Navigate } from 'react-router-dom';
import {
  LayoutDashboard, ClipboardList, FilePlus2, FileSearch, AlertTriangle,
  Camera, FileText, Gauge, Store, Settings as SettingsIcon, Users,
  ShieldCheck, Bell, Activity, Lock, ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { QA_PREVIEW_ENABLED, qaBlockedAction } from '@/lib/qa-mode';
import * as mock from '@/lib/qa-mock-data';

type ScreenId =
  | 'dashboard' | 'audits' | 'create' | 'details' | 'findings' | 'evidence'
  | 'reports' | 'readiness' | 'marketplace' | 'settings' | 'users'
  | 'admin' | 'notifications' | 'activity';

const NAV: { id: ScreenId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'audits', label: 'Audits', icon: ClipboardList },
  { id: 'create', label: 'Create Audit', icon: FilePlus2 },
  { id: 'details', label: 'Audit Details', icon: FileSearch },
  { id: 'findings', label: 'Findings', icon: AlertTriangle },
  { id: 'evidence', label: 'Evidence', icon: Camera },
  { id: 'reports', label: 'Reports', icon: FileText },
  { id: 'readiness', label: 'Certification Readiness', icon: Gauge },
  { id: 'marketplace', label: 'Marketplace', icon: Store },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
  { id: 'users', label: 'User Management', icon: Users },
  { id: 'admin', label: 'Admin', icon: ShieldCheck },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'activity', label: 'Activity Log', icon: Activity },
];

/** A button that looks real but is read-only in QA mode. */
function QAAction({ children, variant = 'default', size = 'sm' }: { children: React.ReactNode; variant?: any; size?: any }) {
  return (
    <Button variant={variant} size={size} onClick={qaBlockedAction} className="gap-1.5">
      {children}
    </Button>
  );
}

function sevColor(s: string) {
  if (s === 'High') return 'bg-destructive/15 text-destructive border-destructive/30';
  if (s === 'Medium') return 'bg-warning/15 text-warning border-warning/30';
  return 'bg-muted text-muted-foreground border-border';
}

function ScreenHeader({ title, desc, action }: { title: string; desc: string; action?: string }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">{title}</h2>
        <p className="text-sm text-muted-foreground mt-1">{desc}</p>
      </div>
      {action && <QAAction>{action}</QAAction>}
    </div>
  );
}

function Dashboard() {
  return (
    <>
      <ScreenHeader title="Dashboard" desc="Portfolio overview across all data centre audits." action="New Audit" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {mock.qaStats.map((s) => (
          <Card key={s.label} className="border-border">
            <CardContent className="pt-5">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className="text-2xl font-bold text-foreground mt-1">{s.value}</p>
              <p className="text-xs text-primary mt-1">{s.hint}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="border-border">
        <CardHeader><CardTitle className="text-base">Recent Audits</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow>
              <TableHead>Project</TableHead><TableHead>Facility</TableHead>
              <TableHead>Status</TableHead><TableHead>Readiness</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {mock.qaAudits.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-mono text-xs">{a.projectNumber}</TableCell>
                  <TableCell>{a.dcName}</TableCell>
                  <TableCell><Badge variant="outline" className="capitalize">{a.status}</Badge></TableCell>
                  <TableCell>{a.readiness}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}

function Audits() {
  return (
    <>
      <ScreenHeader title="Audits" desc="All data centre audit projects." action="Create Audit" />
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mock.qaAudits.map((a) => (
          <Card key={a.id} className="border-border">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{a.dcName}</CardTitle>
                <Badge variant="outline" className="capitalize text-xs">{a.status}</Badge>
              </div>
              <CardDescription className="font-mono text-xs">{a.projectNumber} · {a.location}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-xs text-muted-foreground">{a.tier}</div>
              <div>
                <div className="flex justify-between text-xs mb-1"><span>Readiness</span><span>{a.readiness}%</span></div>
                <Progress value={a.readiness} />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{a.findings} findings</span>
                <QAAction variant="outline">Open</QAAction>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}

function CreateAudit() {
  return (
    <>
      <ScreenHeader title="Create Audit" desc="Set up a new TIA-942 / Uptime audit project." />
      <Card className="border-border max-w-2xl">
        <CardContent className="pt-6 space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2"><Label>Project Number</Label><Input defaultValue="MPT0045" readOnly /></div>
            <div className="space-y-2"><Label>Data Centre Name</Label><Input defaultValue="Demo Facility" readOnly /></div>
            <div className="space-y-2"><Label>Location</Label><Input defaultValue="Lagos, NG" readOnly /></div>
            <div className="space-y-2"><Label>Prepared By</Label><Input defaultValue="Demo Auditor (QA)" readOnly /></div>
          </div>
          <div className="space-y-2"><Label>Scope Notes</Label><Textarea defaultValue="Full TIA-942-B Rated 3 assessment with Uptime Tier III mapping." readOnly /></div>
          <QAAction>Create Audit</QAAction>
        </CardContent>
      </Card>
    </>
  );
}

function AuditDetails() {
  const a = mock.qaAudits[0];
  return (
    <>
      <ScreenHeader title="Audit Details" desc={`${a.dcName} · ${a.projectNumber}`} action="Generate Report" />
      <div className="grid lg:grid-cols-2 gap-4 mb-4">
        <Card className="border-border">
          <CardHeader><CardTitle className="text-base">TIA-942 Checks</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Ref</TableHead><TableHead>Area</TableHead><TableHead>Result</TableHead></TableRow></TableHeader>
              <TableBody>
                {mock.qaTia942Checks.map((c) => (
                  <TableRow key={c.ref}>
                    <TableCell className="font-mono text-xs">{c.ref}</TableCell>
                    <TableCell className="text-sm">{c.area}</TableCell>
                    <TableCell><Badge className={sevColor(c.result === 'Fail' ? 'High' : c.result === 'Conditional' ? 'Medium' : 'Low')} variant="outline">{c.result}</Badge></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardHeader><CardTitle className="text-base">Uptime Tier Topology</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Topology</TableHead><TableHead>Conc.</TableHead><TableHead>Fault</TableHead><TableHead>Tier</TableHead></TableRow></TableHeader>
              <TableBody>
                {mock.qaUptimeChecks.map((c) => (
                  <TableRow key={c.topology}>
                    <TableCell className="text-sm">{c.topology}</TableCell>
                    <TableCell>{c.concurrent ? '✓' : '—'}</TableCell>
                    <TableCell>{c.fault ? '✓' : '—'}</TableCell>
                    <TableCell className="text-xs">{c.tier}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      <div className="flex gap-2">
        <QAAction>Save Changes</QAAction>
        <QAAction variant="outline">Add Section</QAAction>
        <QAAction variant="destructive">Delete Audit</QAAction>
      </div>
    </>
  );
}

function Findings() {
  return (
    <>
      <ScreenHeader title="Findings" desc="Risks and non-conformities raised during inspection." action="Add Finding" />
      <Card className="border-border">
        <CardContent className="pt-6">
          <Table>
            <TableHeader><TableRow>
              <TableHead>ID</TableHead><TableHead>Finding</TableHead><TableHead>Area</TableHead>
              <TableHead>Severity</TableHead><TableHead>Status</TableHead><TableHead></TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {mock.qaFindings.map((f) => (
                <TableRow key={f.id}>
                  <TableCell className="font-mono text-xs">{f.id}</TableCell>
                  <TableCell className="text-sm">{f.title}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{f.area}</TableCell>
                  <TableCell><Badge variant="outline" className={sevColor(f.severity)}>{f.severity}</Badge></TableCell>
                  <TableCell className="text-xs">{f.status}</TableCell>
                  <TableCell><QAAction variant="ghost">Edit</QAAction></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}

function Evidence() {
  return (
    <>
      <ScreenHeader title="Evidence" desc="Captured photos, video and audio for audit sections." action="Upload Evidence" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {mock.qaEvidence.map((e) => (
          <Card key={e.id} className="border-border">
            <CardContent className="pt-5">
              <div className="aspect-video rounded-md bg-muted flex items-center justify-center mb-3">
                <Camera className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium truncate">{e.name}</p>
              <p className="text-xs text-muted-foreground">{e.section} · {e.type}</p>
              <p className="text-xs text-muted-foreground mt-1">{e.captured}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}

function Reports() {
  return (
    <>
      <ScreenHeader title="Reports" desc="Generated audit and certification reports." />
      <div className="space-y-3">
        {mock.qaReports.map((r) => (
          <Card key={r.id} className="border-border">
            <CardContent className="pt-5 flex items-center justify-between">
              <div>
                <p className="font-medium">{r.title}</p>
                <p className="text-xs text-muted-foreground">{r.rev} · {r.date} · {r.pages} pages</p>
              </div>
              <div className="flex gap-2">
                <QAAction variant="outline">Preview</QAAction>
                <QAAction>Download</QAAction>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}

function Readiness() {
  const avg = Math.round(mock.qaReadiness.reduce((s, d) => s + d.score, 0) / mock.qaReadiness.length);
  return (
    <>
      <ScreenHeader title="Certification Readiness" desc="Domain-by-domain readiness toward TIA-942 / Uptime certification." />
      <Card className="border-border mb-4">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-2"><span className="text-sm">Overall readiness</span><span className="text-2xl font-bold text-primary">{avg}%</span></div>
          <Progress value={avg} />
        </CardContent>
      </Card>
      <div className="grid md:grid-cols-2 gap-4">
        {mock.qaReadiness.map((d) => (
          <Card key={d.domain} className="border-border">
            <CardContent className="pt-5">
              <div className="flex justify-between text-sm mb-2"><span>{d.domain}</span><span>{d.score}%</span></div>
              <Progress value={d.score} />
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}

function Marketplace() {
  return (
    <>
      <ScreenHeader title="Marketplace" desc="Ranked builders, operators and specialists (IDCMP)." action="Add Your Company" />
      <Card className="border-border">
        <CardContent className="pt-6">
          <Table>
            <TableHeader><TableRow>
              <TableHead>Rank</TableHead><TableHead>Company</TableHead><TableHead>Type</TableHead>
              <TableHead>Region</TableHead><TableHead>Capacity</TableHead><TableHead></TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {mock.qaMarketplace.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="font-mono">#{m.rank}</TableCell>
                  <TableCell className="font-medium">{m.name}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{m.type}</TableCell>
                  <TableCell className="text-xs">{m.region}</TableCell>
                  <TableCell className="text-xs">{m.capacity}</TableCell>
                  <TableCell><QAAction variant="outline">Contact</QAAction></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}

function SettingsScreen() {
  return (
    <>
      <ScreenHeader title="Settings" desc="Organization and workspace configuration." />
      <Card className="border-border max-w-2xl">
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-2"><Label>Organization Name</Label><Input defaultValue={mock.qaUser.organization} readOnly /></div>
          <div className="space-y-2"><Label>Primary Contact</Label><Input defaultValue={mock.qaUser.email} readOnly /></div>
          <div className="flex gap-2">
            <QAAction>Save Changes</QAAction>
            <QAAction variant="outline">Upload Logo</QAAction>
          </div>
        </CardContent>
      </Card>
    </>
  );
}

function UserManagement() {
  return (
    <>
      <ScreenHeader title="User Management" desc="Team members and their roles." action="Invite User" />
      <Card className="border-border">
        <CardContent className="pt-6">
          <Table>
            <TableHeader><TableRow>
              <TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead>
              <TableHead>Status</TableHead><TableHead></TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {mock.qaUsers.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">{u.name}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{u.email}</TableCell>
                  <TableCell><Badge variant="outline" className="capitalize">{u.role}</Badge></TableCell>
                  <TableCell className="text-xs">{u.status}</TableCell>
                  <TableCell><QAAction variant="ghost">Change Role</QAAction></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}

function Admin() {
  return (
    <>
      <ScreenHeader title="Admin" desc="Administrative controls (mock — all disabled)." />
      <div className="grid md:grid-cols-2 gap-4">
        <Card className="border-border"><CardHeader><CardTitle className="text-base">Roles & Permissions</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between text-sm"><span>Admins</span><span>1</span></div>
            <div className="flex justify-between text-sm"><span>Members</span><span>1</span></div>
            <div className="flex justify-between text-sm"><span>Auditees</span><span>1</span></div>
            <QAAction variant="outline">Manage Roles</QAAction>
          </CardContent>
        </Card>
        <Card className="border-border"><CardHeader><CardTitle className="text-base">Integrations</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between text-sm"><span>Email Relay</span><Badge variant="outline">Connected</Badge></div>
            <div className="flex justify-between text-sm"><span>AI Gateway</span><Badge variant="outline">Connected</Badge></div>
            <QAAction variant="outline">Configure</QAAction>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function Notifications() {
  return (
    <>
      <ScreenHeader title="Notifications" desc="Recent system notifications." />
      <div className="space-y-2">
        {mock.qaNotifications.map((n) => (
          <Card key={n.id} className="border-border"><CardContent className="py-3 flex items-center justify-between">
            <span className="text-sm">{n.text}</span><span className="text-xs text-muted-foreground">{n.time}</span>
          </CardContent></Card>
        ))}
      </div>
    </>
  );
}

function ActivityLog() {
  return (
    <>
      <ScreenHeader title="Activity Log" desc="Audit trail of recent actions (mock)." />
      <Card className="border-border"><CardContent className="pt-6">
        <Table>
          <TableHeader><TableRow><TableHead>User</TableHead><TableHead>Action</TableHead><TableHead>Time</TableHead></TableRow></TableHeader>
          <TableBody>
            {mock.qaActivity.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="text-sm">{a.who}</TableCell>
                <TableCell className="text-sm">{a.action}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{a.time}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent></Card>
    </>
  );
}

const SCREENS: Record<ScreenId, () => JSX.Element> = {
  dashboard: Dashboard, audits: Audits, create: CreateAudit, details: AuditDetails,
  findings: Findings, evidence: Evidence, reports: Reports, readiness: Readiness,
  marketplace: Marketplace, settings: SettingsScreen, users: UserManagement,
  admin: Admin, notifications: Notifications, activity: ActivityLog,
};

export default function QAPreview() {
  const [screen, setScreen] = useState<ScreenId>('dashboard');
  const [exporting, setExporting] = useState(false);
  const [captureWidth, setCaptureWidth] = useState<number | null>(null);
  const captureRef = useRef<HTMLDivElement>(null);

  // Flag gate: when disabled, behave as if the route does not exist.
  if (!QA_PREVIEW_ENABLED) {
    return <Navigate to="/" replace />;
  }

  const Screen = SCREENS[screen];
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  async function snap(folder: JSZip | null, prefix: string, width: number | null) {
    setCaptureWidth(width);
    for (const n of NAV) {
      setScreen(n.id);
      await wait(380);
      if (!captureRef.current) continue;
      try {
        const dataUrl = await toPng(captureRef.current, {
          backgroundColor: '#0f1419',
          pixelRatio: width ? 1.5 : 1,
          skipFonts: true,
          cacheBust: false,
        });
        folder?.file(`${prefix}_${n.id}.png`, dataUrl.split(',')[1], { base64: true });
      } catch {
        /* skip a screen that fails to render */
      }
    }
  }

  async function handleExport() {
    setExporting(true);
    try {
      const zip = new JSZip();
      zip.file('qa_screen_inventory.md', screenInventoryMd());
      zip.file('qa_workflow_map.md', workflowMapMd());
      zip.file('qa_component_inventory.md', componentInventoryMd());
      zip.file('qa_known_limitations.md', knownLimitationsMd());
      zip.file('qa_mock_data.json', mockDataJson());
      zip.file(
        'README.md',
        '# CARROTT QA Review Package\n\nGenerated from /qa-preview (read-only, mock data).\n' +
          'Contains NO secrets, keys, tokens, or real customer data.\n\n' +
          '- qa_screen_inventory.md — every screen, route, action, form, role, status\n' +
          '- qa_workflow_map.md — key end-to-end workflows\n' +
          '- qa_component_inventory.md — reusable components and data sources\n' +
          '- qa_mock_data.json — all synthetic demo data\n' +
          '- qa_known_limitations.md — unfinished/placeholder/disabled areas\n' +
          '- screenshots/ — desktop + mobile captures of each QA screen\n',
      );

      const shots = zip.folder('screenshots');
      await snap(shots, 'desktop', null);
      await snap(shots, 'mobile', 390);

      // restore view
      setCaptureWidth(null);
      setScreen('dashboard');

      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'carrott_qa_review_package.zip';
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Global banner */}
      <div className="sticky top-0 z-50 bg-warning text-warning-foreground text-center text-xs font-semibold py-2 px-4 tracking-wide flex items-center justify-center gap-2">
        <Lock className="w-3.5 h-3.5" />
        QA PREVIEW MODE — READ ONLY — MOCK DATA — NO PRODUCTION ACTIONS
      </div>

      <div className="flex">
        {/* QA navigation panel */}
        <aside className="w-60 shrink-0 border-r border-border bg-card/50 min-h-[calc(100vh-33px)] p-3">
          <div className="px-2 py-3 mb-2">
            <p className="text-sm font-bold">CARROTT · QA Preview</p>
            <p className="text-xs text-muted-foreground">{mock.qaUser.full_name}</p>
          </div>

          <div className="space-y-2 mb-3 px-1">
            <Button size="sm" className="w-full gap-1.5" onClick={handleExport} disabled={exporting}>
              {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {exporting ? 'Building…' : 'Export QA Review Package'}
            </Button>
            <Button size="sm" variant="outline" className="w-full gap-1.5" asChild>
              <Link to="/qa-preview/app-map"><MapIcon className="w-4 h-4" /> App Map (text)</Link>
            </Button>
          </div>

          <nav className="space-y-0.5">
            {NAV.map((n) => {
              const Icon = n.icon;
              const active = screen === n.id;
              return (
                <button
                  key={n.id}
                  onClick={() => setScreen(n.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors ${
                    active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1 text-left">{n.label}</span>
                  {active && <ChevronRight className="w-3.5 h-3.5" />}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Screen */}
        <main className="flex-1 p-6 overflow-x-auto">
          <div
            ref={captureRef}
            className="bg-background"
            style={captureWidth ? { width: captureWidth, maxWidth: '100%' } : { maxWidth: '72rem' }}
          >
            <Screen />
          </div>
        </main>
      </div>
    </div>
  );
}

