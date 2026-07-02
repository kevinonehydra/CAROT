/**
 * Builds the text artifacts for the QA Review Package.
 * Pure string generation — no secrets, no backend, no real data.
 */
import * as map from './qa-app-map';
import * as mock from './qa-mock-data';

export function screenInventoryMd(): string {
  const rows = map.SCREEN_INVENTORY.map(
    (s) =>
      `### ${s.name}\n` +
      `- **Route:** \`${s.route}\`\n` +
      `- **Purpose:** ${s.purpose}\n` +
      `- **Actions:** ${s.actions.join(', ')}\n` +
      `- **Forms / required fields:** ${s.forms}\n` +
      `- **Roles:** ${s.roles}\n` +
      `- **Status:** ${s.status}\n`,
  );
  return `# QA Screen Inventory\n\nEvery screen/page/tab/module in the CARROTT app.\n\n${rows.join('\n')}`;
}

export function workflowMapMd(): string {
  const wf = map.WORKFLOWS.map(
    (w) => `## ${w.name}\n\n${w.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n`,
  );
  return `# QA Workflow Map\n\nKey end-to-end user workflows.\n\n${wf.join('\n')}`;
}

export function componentInventoryMd(): string {
  const rows = map.COMPONENT_INVENTORY.map(
    (c) => `| ${c.name} | ${c.usedIn} | ${c.data} | ${c.notes} |`,
  );
  return (
    `# QA Component Inventory\n\nMajor reusable UI components.\n\n` +
    `| Component | Used In | Data Source | Notes |\n|---|---|---|---|\n${rows.join('\n')}\n`
  );
}

export function knownLimitationsMd(): string {
  const L = map.KNOWN_LIMITATIONS;
  const sec = (title: string, items: string[]) =>
    `## ${title}\n\n${items.map((i) => `- ${i}`).join('\n')}\n`;
  return (
    `# QA Known Limitations\n\n` +
    sec('Unfinished / partial screens', L.unfinished) +
    '\n' +
    sec('Disabled actions', L.disabledActions) +
    '\n' +
    sec('Missing backend connections', L.missingBackend) +
    '\n' +
    sec('Placeholder content', L.placeholders) +
    '\n' +
    sec('Broken navigation', L.brokenNav) +
    '\n' +
    sec('Incomplete forms', L.incompleteForms)
  );
}

export function mockDataJson(): string {
  return JSON.stringify(
    {
      _note: 'Synthetic QA mock data only. No real users, keys, tokens, or customer records.',
      user: mock.qaUser,
      stats: mock.qaStats,
      audits: mock.qaAudits,
      tia942Checks: mock.qaTia942Checks,
      uptimeChecks: mock.qaUptimeChecks,
      findings: mock.qaFindings,
      evidence: mock.qaEvidence,
      reports: mock.qaReports,
      readiness: mock.qaReadiness,
      marketplace: mock.qaMarketplace,
      users: mock.qaUsers,
      notifications: mock.qaNotifications,
      activity: mock.qaActivity,
      auditTypes: map.AUDIT_TYPES,
      reportTypes: map.REPORT_TYPES,
      userRoles: map.USER_ROLES,
      scoringLogic: map.SCORING_LOGIC,
    },
    null,
    2,
  );
}
