/**
 * Safe, fully synthetic mock data for the QA full-app preview.
 * NONE of this comes from Supabase. No real users, no real customer data,
 * no secrets, tokens, or internal production IDs.
 */

export const qaUser = {
  full_name: 'Demo Auditor (QA)',
  email: 'demo.auditor@qa.example',
  role: 'admin',
  organization: 'QA Demo Data Centres Ltd',
};

export const qaStats = [
  { label: 'Active Audits', value: '12', hint: '+3 this month' },
  { label: 'Avg Readiness', value: '78%', hint: 'TIA-942 Rated 3' },
  { label: 'Open Findings', value: '34', hint: '9 high risk' },
  { label: 'Evidence Items', value: '186', hint: '24 pending review' },
];

export const qaAudits = [
  {
    id: 'qa-aud-001',
    projectNumber: 'MPT0042',
    dcName: 'Aurora Edge Facility',
    location: 'Johannesburg, ZA',
    preparedBy: 'Demo Auditor (QA)',
    status: 'in-progress' as const,
    readiness: 82,
    tier: 'Tier III / Rated 3',
    findings: 11,
    issueDate: '2026-05-12',
  },
  {
    id: 'qa-aud-002',
    projectNumber: 'MPT0043',
    dcName: 'Meridian Core Campus',
    location: 'Nairobi, KE',
    preparedBy: 'Demo Auditor (QA)',
    status: 'completed' as const,
    readiness: 91,
    tier: 'Tier IV / Rated 4',
    findings: 4,
    issueDate: '2026-04-28',
  },
  {
    id: 'qa-aud-003',
    projectNumber: 'MPT0044',
    dcName: 'Cape Harbour Colo',
    location: 'Cape Town, ZA',
    preparedBy: 'Demo Auditor (QA)',
    status: 'draft' as const,
    readiness: 54,
    tier: 'Tier II / Rated 2',
    findings: 19,
    issueDate: '2026-06-01',
  },
];

export const qaTia942Checks = [
  { ref: 'TIA-942 5.2', area: 'Site Location & Architecture', result: 'Pass', rated: 'Rated 3' },
  { ref: 'TIA-942 6.3', area: 'Electrical Distribution', result: 'Conditional', rated: 'Rated 2' },
  { ref: 'TIA-942 7.1', area: 'Mechanical / Cooling', result: 'Pass', rated: 'Rated 3' },
  { ref: 'TIA-942 8.2', area: 'Telecommunications Cabling', result: 'Pass', rated: 'Rated 3' },
  { ref: 'TIA-942 5.4', area: 'Fire Suppression', result: 'Fail', rated: 'Rated 1' },
];

export const qaUptimeChecks = [
  { topology: 'N+1 Redundancy', concurrent: true, fault: false, tier: 'Tier III' },
  { topology: 'Dual Power Path', concurrent: true, fault: true, tier: 'Tier IV' },
  { topology: 'Single UPS Path', concurrent: false, fault: false, tier: 'Tier I' },
  { topology: 'Redundant Cooling Loop', concurrent: true, fault: false, tier: 'Tier III' },
];

export const qaFindings = [
  { id: 'F-101', title: 'Single utility feed — no concurrent maintainability', severity: 'High', area: 'Electrical', status: 'Open' },
  { id: 'F-102', title: 'Fire suppression agent past service date', severity: 'High', area: 'Fire & Safety', status: 'Open' },
  { id: 'F-103', title: 'CRAC units lack redundant compressor', severity: 'Medium', area: 'Mechanical', status: 'In Review' },
  { id: 'F-104', title: 'No flood barrier at loading bay', severity: 'Low', area: 'Civil', status: 'Closed' },
  { id: 'F-105', title: 'Cable trays exceed fill ratio', severity: 'Medium', area: 'Telecoms', status: 'Open' },
];

export const qaEvidence = [
  { id: 'EV-01', name: 'MV switchgear room.jpg', type: 'photo', section: 'Electrical', captured: '2026-05-10' },
  { id: 'EV-02', name: 'Chiller plant walkthrough.mp4', type: 'video', section: 'Mechanical', captured: '2026-05-10' },
  { id: 'EV-03', name: 'Generator load test.m4a', type: 'audio', section: 'Electrical', captured: '2026-05-11' },
  { id: 'EV-04', name: 'Fire panel label.jpg', type: 'photo', section: 'Fire & Safety', captured: '2026-05-11' },
];

export const qaReports = [
  { id: 'R-2042', title: 'Aurora Edge — TIA-942 Audit Report', rev: 'Rev 02', date: '2026-05-12', pages: 48 },
  { id: 'R-2043', title: 'Meridian Core — Tier IV Certification Report', rev: 'Rev 01', date: '2026-04-28', pages: 63 },
];

export const qaReadiness = [
  { domain: 'Electrical', score: 74 },
  { domain: 'Mechanical', score: 81 },
  { domain: 'Telecommunications', score: 88 },
  { domain: 'Architectural', score: 79 },
  { domain: 'Fire & Safety', score: 62 },
  { domain: 'Security', score: 85 },
];

export const qaMarketplace = [
  { id: 'M-01', name: 'Master Power Technologies', type: 'Turnkey Builder', region: 'Africa', rank: 1, capacity: '120 MW' },
  { id: 'M-02', name: 'Raxio Group', type: 'Operator', region: 'Africa', rank: 1, capacity: '48 MW operational' },
  { id: 'M-03', name: 'CoolFlow Systems', type: 'Specialist — Cooling', region: 'Europe', rank: 2, capacity: 'n/a' },
  { id: 'M-04', name: 'FibreLink Networks', type: 'Specialist — Cabling & Fibre', region: 'Asia', rank: 1, capacity: 'n/a' },
];

export const qaUsers = [
  { id: 'U-01', name: 'Demo Auditor (QA)', email: 'demo.auditor@qa.example', role: 'admin', status: 'Active' },
  { id: 'U-02', name: 'Sam Reviewer', email: 'sam.reviewer@qa.example', role: 'member', status: 'Active' },
  { id: 'U-03', name: 'Pat Auditee', email: 'pat.auditee@qa.example', role: 'auditee', status: 'Invited' },
];

export const qaNotifications = [
  { id: 'N-01', text: 'Finding F-101 marked High risk', time: '2h ago' },
  { id: 'N-02', text: 'Evidence EV-02 uploaded to Aurora Edge', time: '5h ago' },
  { id: 'N-03', text: 'Meridian Core report generated (Rev 01)', time: '1d ago' },
];

export const qaActivity = [
  { id: 'A-01', who: 'Demo Auditor (QA)', action: 'Updated section "Electrical Distribution"', time: '2026-06-24 14:02' },
  { id: 'A-02', who: 'Sam Reviewer', action: 'Added remediation note to F-103', time: '2026-06-24 11:40' },
  { id: 'A-03', who: 'Demo Auditor (QA)', action: 'Generated audit report R-2042', time: '2026-06-23 16:18' },
];
