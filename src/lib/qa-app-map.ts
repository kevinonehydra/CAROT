/**
 * Structured, human-readable map of the CAROT app for QA review.
 * Contains NO secrets, keys, tokens, or real customer data — descriptive only.
 * Used by both the QA Review Package export and the /qa-preview/app-map page.
 */

export interface ScreenInfo {
  name: string;
  route: string;
  purpose: string;
  actions: string[];
  forms: string;
  roles: string;
  status: 'Complete' | 'Partial' | 'Placeholder' | 'Mock-only';
}

export const SCREEN_INVENTORY: ScreenInfo[] = [
  { name: 'Landing / Portal Select', route: '/ , /portal', purpose: 'Entry point; choose Auditor, Auditee or Marketplace portal.', actions: ['Select Auditor', 'Select Auditee', 'Select Marketplace'], forms: 'None', roles: 'Authenticated users', status: 'Complete' },
  { name: 'Authentication', route: '/auth', purpose: 'Email/password and Google sign-in / sign-up.', actions: ['Sign in', 'Sign up', 'Google sign-in', 'Forgot password'], forms: 'Email (req), Password (req), Full name (sign-up)', roles: 'Public', status: 'Complete' },
  { name: 'Reset Password', route: '/reset-password', purpose: 'Set a new password from recovery link.', actions: ['Update password'], forms: 'New password (req), Confirm (req)', roles: 'Public (token)', status: 'Complete' },
  { name: 'Onboarding', route: '/onboarding', purpose: 'Create or join an organization after first sign-in.', actions: ['Create organization', 'Join via invite'], forms: 'Organization name (req)', roles: 'Authenticated, no org', status: 'Complete' },
  { name: 'Auditor Workspace Entry', route: '/auditor/dashboard', purpose: 'Enters the auditor workspace; access is enforced by authentication and organization-scoped RLS.', actions: ['Open workspace'], forms: 'None', roles: 'Authenticated + org member', status: 'Complete' },
  { name: 'Auditor Dashboard', route: '/auditor/dashboard', purpose: 'Overview of audit projects and stats.', actions: ['New audit', 'Open audit', 'View report'], forms: 'None', roles: 'Auditor', status: 'Complete' },
  { name: 'New Audit', route: '/audit/new', purpose: 'Create a TIA-942 / Uptime audit project.', actions: ['Create audit', 'Select sections'], forms: 'Project number (req), DC name (req), Location (req), Prepared by (req), Sections', roles: 'Auditor', status: 'Complete' },
  { name: 'Audit Detail', route: '/audit/:id', purpose: 'Edit audit sections, observations, evidence.', actions: ['Save section', 'Add section', 'Capture evidence', 'Update status'], forms: 'Per-section observation/risk/recommendation text', roles: 'Auditor', status: 'Complete' },
  { name: 'Audit Report', route: '/audit/:id/report', purpose: 'Render and export the audit report.', actions: ['Export', 'Send report', 'Print'], forms: 'None', roles: 'Auditor', status: 'Complete' },
  { name: 'Audit Analysis', route: '/audit/:id/analysis', purpose: 'AI-assisted analysis of audit data.', actions: ['Run analysis', 'Bulk analyze'], forms: 'None', roles: 'Auditor', status: 'Partial' },
  { name: 'Remediation', route: '/audit/:id/remediation', purpose: 'AI-generated remediation plan for findings.', actions: ['Generate remediation'], forms: 'None', roles: 'Auditor', status: 'Partial' },
  { name: 'Settings', route: '/settings', purpose: 'Organization details, logo, team management.', actions: ['Save org name', 'Upload logo', 'Invite member', 'Manage team'], forms: 'Org name (req), Logo file', roles: 'Auditor / Admin', status: 'Complete' },
  { name: 'Auditee Dashboard', route: '/auditee', purpose: 'Auditee-facing view of audit progress.', actions: ['View audit', 'View report'], forms: 'None', roles: 'Auditee', status: 'Complete' },
  { name: 'Marketplace (IDCMP)', route: '/marketplace', purpose: '3D globe, provider directory, planner, site advisor for data-centre builders/operators.', actions: ['Add company', 'Filter', 'Run site advisor', 'Plan & cost', 'Upload expansion specs', 'Download specs'], forms: 'Company registration, Planner inputs, Expansion specs', roles: 'Authenticated', status: 'Complete' },
  { name: 'Site Advisor (public)', route: '/site-advisor', purpose: 'Public TIA-942 site suitability advisor.', actions: ['Run analysis'], forms: 'Site details', roles: 'Public', status: 'Complete' },
  { name: 'About', route: '/about', purpose: 'Marketing / product positioning page.', actions: ['Navigate'], forms: 'None', roles: 'Public', status: 'Complete' },
  { name: 'QA Preview', route: '/qa-preview', purpose: 'Read-only full-app QA inspection with mock data.', actions: ['Navigate screens (read-only)', 'Export QA Review Package', 'App Map'], forms: 'All disabled (read-only)', roles: 'QA (flag-gated)', status: 'Mock-only' },
  { name: 'QA App Map', route: '/qa-preview/app-map', purpose: 'Plain-text complete app map for AI/ChatGPT review.', actions: ['None (read-only text)'], forms: 'None', roles: 'QA (flag-gated)', status: 'Mock-only' },
  { name: 'Not Found', route: '*', purpose: '404 fallback.', actions: ['Go home'], forms: 'None', roles: 'Public', status: 'Complete' },
];

export interface Workflow { name: string; steps: string[]; }

export const WORKFLOWS: Workflow[] = [
  { name: 'Login / Signup', steps: ['Visit /auth', 'Enter email + password or use Google', 'On sign-up provide full name', 'Account created via backend auth', 'Redirect to /onboarding if no organization', 'Otherwise redirect to /portal'] },
  { name: 'Onboarding', steps: ['Authenticated user without org lands on /onboarding', 'Create organization (name) or join via invitation', 'Profile linked to organization_id', 'Redirect to portal'] },
  { name: 'Dashboard', steps: ['Choose Auditor at /portal', 'Pass auditor gate code (0000)', 'View /auditor/dashboard with stats + recent audits', 'Drill into an audit'] },
  { name: 'Audit Creation', steps: ['Click New Audit', 'Fill project number, DC name, location, prepared by', 'Select template sections (8 categories / 33 sections)', 'Create audit', 'Open Audit Detail to begin inspection'] },
  { name: 'Evidence Upload', steps: ['Open Audit Detail section', 'Capture photo/video/audio via device', 'File uploaded to storage at {orgId}/{auditId}/', 'Evidence linked to section observations', 'AI image classification may tag equipment'] },
  { name: 'Findings', steps: ['Within a section enter observation', 'Assign risk level / recommendation', 'Findings aggregate into compliance matrix', 'High-risk items flagged for remediation'] },
  { name: 'Report Generation', steps: ['Open Audit Report', 'System compiles sections, evidence, compliance matrix', 'Export HTML/PDF', 'Optionally email report via backend function'] },
  { name: 'Marketplace', steps: ['Open /marketplace', 'Browse 3D globe with #1 ranked providers per continent', 'Filter Builders / Specialists / Operators', 'Run AI Site Advisor for suitability', 'Use Plan & Cost tool', 'Register company or upload/download expansion specs (subscription-gated)'] },
  { name: 'Admin / User Management', steps: ['Open Settings', 'Team Management section', 'Invite members by email', 'Assign roles (admin/member) via user_roles table', 'Members accept invitation to join org'] },
  { name: 'Settings', steps: ['Open /settings', 'Edit organization name', 'Upload logo to storage', 'Manage team'] },
];

export interface ComponentInfo { name: string; usedIn: string; data: string; notes: string; }

export const COMPONENT_INVENTORY: ComponentInfo[] = [
  { name: 'DataCenterGlobe', usedIn: 'Marketplace', data: 'Mock + live providers', notes: '3D react-three-fiber globe with ranked contact markers' },
  { name: 'AuditCard', usedIn: 'Auditor Dashboard', data: 'Live (audit-store)', notes: 'Summary card per audit' },
  { name: 'SectionEditor', usedIn: 'Audit Detail', data: 'Live', notes: 'Edits observation/risk/recommendation per subsection' },
  { name: 'SectionsList', usedIn: 'Audit Detail', data: 'Live', notes: 'Navigates audit sections' },
  { name: 'EvidenceCapture', usedIn: 'Audit Detail', data: 'Live (storage)', notes: 'Camera/mic capture, GPS' },
  { name: 'ImageClassifier', usedIn: 'Evidence flow', data: 'Live (AI)', notes: 'Equipment identification' },
  { name: 'StatsCard', usedIn: 'Dashboard', data: 'Live', notes: 'KPI tiles' },
  { name: 'StandardsReference', usedIn: 'Audit screens', data: 'Static', notes: 'TIA-942 / Uptime reference data' },
  { name: 'TeamManagement', usedIn: 'Settings', data: 'Live', notes: 'Invitations + roles' },
  { name: 'AddCustomSection', usedIn: 'Audit Detail', data: 'Live', notes: 'Create custom audit sections' },
  { name: 'ProtectedRoute / AuditorRoute', usedIn: 'App routing', data: 'Live (auth)', notes: 'Auth + role guards' },
  { name: 'shadcn UI (Button, Card, Table, Tabs, Badge, Input, Progress, Dialog...)', usedIn: 'Entire app', data: 'N/A', notes: 'Reusable design-system primitives' },
  { name: 'QAPreview screens', usedIn: '/qa-preview', data: 'Mock only', notes: 'Read-only mirrors of real screens' },
];

export const KNOWN_LIMITATIONS = {
  unfinished: [
    'Audit Analysis (/audit/:id/analysis) — AI analysis marked Partial.',
    'Remediation (/audit/:id/remediation) — AI remediation marked Partial.',
  ],
  disabledActions: [
    'In /qa-preview ALL write actions are disabled (create, edit, save, submit, delete, approve, reject, invite, upload, purchase, checkout, role changes, integrations).',
    'Expansion spec downloads in Marketplace are gated behind active subscription.',
  ],
  missingBackend: [
    'QA preview uses only synthetic mock data — no backend reads/writes.',
    'Payment / checkout for subscriptions is not yet wired to a payment provider.',
  ],
  placeholders: [
    'Some marketplace specialist categories may have no registered providers yet.',
    'QA preview evidence thumbnails are placeholder icons, not real media.',
  ],
  brokenNav: [
    'None known; QA preview navigation is internal state-based and self-contained.',
  ],
  incompleteForms: [
    'QA preview forms are intentionally read-only and non-submitting.',
  ],
};

export const SCORING_LOGIC = [
  'TIA-942 rating: areas mapped to Rated 1–4 based on redundancy and compliance results (Pass / Conditional / Fail).',
  'Uptime Tier: topology classified Tier I–IV from Concurrent Maintainability and Fault Tolerance flags.',
  'Readiness score: per-domain percentage (Electrical, Mechanical, Telecoms, Architectural, Fire & Safety, Security), averaged for overall readiness.',
  'Risk severity: findings classified High / Medium / Low; High = single points of failure / out-of-service items.',
  'Marketplace provider rank: depth-of-experience trigger ranks providers per region & discipline (#1 shown on globe).',
  'Planner cost: Total IT load (kW) = racks × kW/rack; CAPEX benchmark $10M–$15M per MW with cooling/build-type multipliers.',
];

export const AUDIT_TYPES = ['TIA-942-B Rated 1', 'TIA-942-B Rated 2', 'TIA-942-B Rated 3', 'TIA-942-B Rated 4', 'Uptime Tier I', 'Uptime Tier II', 'Uptime Tier III', 'Uptime Tier IV'];
export const REPORT_TYPES = ['TIA-942 Audit Report', 'Tier Certification Report', 'Remediation Plan', 'Compliance Matrix Export', 'Executive Summary'];
export const USER_ROLES = ['admin', 'member', 'auditee', 'public (unauthenticated)', 'QA preview (flag-gated, read-only)'];
