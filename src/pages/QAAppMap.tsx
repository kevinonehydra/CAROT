import { Navigate, Link } from 'react-router-dom';
import { QA_PREVIEW_ENABLED } from '@/lib/qa-mode';
import * as map from '@/lib/qa-app-map';
import * as mock from '@/lib/qa-mock-data';

function buildText(): string {
  const L: string[] = [];
  const hr = () => L.push('='.repeat(72));
  const h = (t: string) => { L.push(''); hr(); L.push(t.toUpperCase()); hr(); };

  L.push('CARROTT — COMPLETE APP MAP (QA PLAIN-TEXT DUMP)');
  L.push('Read-only · Mock data · No secrets, keys, tokens, or real customer data.');

  h('1. Routes');
  map.SCREEN_INVENTORY.forEach((s) => L.push(`- ${s.route}  ->  ${s.name}`));

  h('2. Screens / Modules');
  map.SCREEN_INVENTORY.forEach((s) => {
    L.push(`\n[${s.name}]  (${s.route})  status: ${s.status}`);
    L.push(`  purpose: ${s.purpose}`);
    L.push(`  roles:   ${s.roles}`);
    L.push(`  buttons/actions: ${s.actions.join(', ')}`);
    L.push(`  forms/fields:    ${s.forms}`);
  });

  h('3. Tabs (Marketplace & Audit)');
  L.push('- Marketplace: Find Partner (Globe), Add Your Company, Plan & Cost, Site Selection, AI Site Advisor, Expansion Specs');
  L.push('- Audit Detail: Sections, Observations, Evidence, Compliance Matrix, Report');

  h('4. User Roles');
  map.USER_ROLES.forEach((r) => L.push(`- ${r}`));

  h('5. Workflows');
  map.WORKFLOWS.forEach((w) => {
    L.push(`\n${w.name}:`);
    w.steps.forEach((s, i) => L.push(`  ${i + 1}. ${s}`));
  });

  h('6. Audit Types');
  map.AUDIT_TYPES.forEach((a) => L.push(`- ${a}`));

  h('7. Report Types');
  map.REPORT_TYPES.forEach((r) => L.push(`- ${r}`));

  h('8. Scoring Logic');
  map.SCORING_LOGIC.forEach((s) => L.push(`- ${s}`));

  h('9. Marketplace Items (mock)');
  mock.qaMarketplace.forEach((m) => L.push(`- #${m.rank} ${m.name} | ${m.type} | ${m.region} | ${m.capacity}`));

  h('10. Mock / Demo Data Summary');
  L.push(`- Audits: ${mock.qaAudits.length} (e.g. ${mock.qaAudits.map((a) => a.dcName).join(', ')})`);
  L.push(`- TIA-942 checks: ${mock.qaTia942Checks.length}`);
  L.push(`- Uptime tier checks: ${mock.qaUptimeChecks.length}`);
  L.push(`- Findings: ${mock.qaFindings.length}`);
  L.push(`- Evidence items: ${mock.qaEvidence.length}`);
  L.push(`- Reports: ${mock.qaReports.length}`);
  L.push(`- Readiness domains: ${mock.qaReadiness.map((d) => `${d.domain} ${d.score}%`).join(', ')}`);
  L.push(`- Users: ${mock.qaUsers.length}`);
  L.push(`- Notifications: ${mock.qaNotifications.length}, Activity entries: ${mock.qaActivity.length}`);

  h('11. Components');
  map.COMPONENT_INVENTORY.forEach((c) => L.push(`- ${c.name} | used in: ${c.usedIn} | data: ${c.data} | ${c.notes}`));

  h('12. Incomplete / Placeholder Areas');
  map.KNOWN_LIMITATIONS.unfinished.forEach((i) => L.push(`- ${i}`));
  map.KNOWN_LIMITATIONS.placeholders.forEach((i) => L.push(`- ${i}`));

  h('13. Disabled Actions');
  map.KNOWN_LIMITATIONS.disabledActions.forEach((i) => L.push(`- ${i}`));

  h('14. Known Technical Limitations');
  map.KNOWN_LIMITATIONS.missingBackend.forEach((i) => L.push(`- ${i}`));
  map.KNOWN_LIMITATIONS.brokenNav.forEach((i) => L.push(`- ${i}`));
  map.KNOWN_LIMITATIONS.incompleteForms.forEach((i) => L.push(`- ${i}`));

  L.push('');
  L.push('END OF APP MAP');
  return L.join('\n');
}

export default function QAAppMap() {
  if (!QA_PREVIEW_ENABLED) return <Navigate to="/" replace />;

  return (
    <div style={{ background: '#0d1117', color: '#e6edf3', minHeight: '100vh' }}>
      <div style={{ background: '#9a6700', color: '#fff', padding: '8px 16px', fontSize: 12, fontWeight: 600, textAlign: 'center' }}>
        QA PREVIEW MODE — READ ONLY — MOCK DATA — NO PRODUCTION ACTIONS
      </div>
      <div style={{ padding: '12px 16px', fontSize: 13 }}>
        <Link to="/qa-preview" style={{ color: '#58a6ff' }}>← Back to QA Preview</Link>
      </div>
      <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', padding: '0 24px 48px', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 13, lineHeight: 1.5 }}>
        {buildText()}
      </pre>
    </div>
  );
}
