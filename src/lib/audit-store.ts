import { Audit, AuditRoom, ChecklistItem, MediaFile } from '@/types/audit';
import { UPTIME_TIA_CHECKLIST } from '@/data/checklist';
// Simple in-memory store with subscription pattern

let audits: Audit[] = [];
let listeners: (() => void)[] = [];

function notify() {
  listeners.forEach(l => l());
}

export function createAudit(name: string, facilityName: string, location: string, auditor: string, selectedRooms: string[]): Audit {
  const audit: Audit = {
    id: crypto.randomUUID(),
    name,
    facilityName,
    location,
    date: new Date(),
    auditor,
    status: 'draft',
    rooms: selectedRooms.map(roomName => ({
      id: crypto.randomUUID(),
      name: roomName,
      description: '',
      evidenceCount: 0,
      status: 'pending',
      mediaFiles: [],
    })),
    checklist: UPTIME_TIA_CHECKLIST.map(item => ({
      ...item,
      status: 'not-checked',
      notes: '',
      evidence: [],
    })),
  };
  audits = [...audits, audit];
  notify();
  return audit;
}

export function getAudits(): Audit[] {
  return audits;
}

export function getAudit(id: string): Audit | undefined {
  return audits.find(a => a.id === id);
}

export function updateChecklistItem(auditId: string, itemId: string, updates: Partial<ChecklistItem>) {
  audits = audits.map(a => {
    if (a.id !== auditId) return a;
    return {
      ...a,
      checklist: a.checklist.map(item =>
        item.id === itemId ? { ...item, ...updates } : item
      ),
    };
  });
  notify();
}

export function addMediaToRoom(auditId: string, roomId: string, file: MediaFile) {
  audits = audits.map(a => {
    if (a.id !== auditId) return a;
    return {
      ...a,
      rooms: a.rooms.map(r => {
        if (r.id !== roomId) return r;
        return {
          ...r,
          mediaFiles: [...r.mediaFiles, file],
          evidenceCount: r.evidenceCount + 1,
          status: 'in-progress' as const,
        };
      }),
    };
  });
  notify();
}

export function updateAuditStatus(auditId: string, status: Audit['status']) {
  audits = audits.map(a => a.id === auditId ? { ...a, status } : a);
  notify();
}

export function subscribeToAudits(listener: () => void) {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter(l => l !== listener);
  };
}

// Add some demo data
function initDemoData() {
  if (audits.length > 0) return;
  const demo = createAudit(
    'Q1 2026 Annual Audit',
    'Equinix DC-5',
    'Ashburn, VA',
    'John Mitchell',
    ['Server Room / White Space', 'Power Distribution Room', 'UPS Room', 'Generator Room', 'Cooling / CRAC / CRAH Room']
  );
  demo.status = 'in-progress';
  // Mark a few items
  demo.checklist[0].status = 'compliant';
  demo.checklist[1].status = 'compliant';
  demo.checklist[2].status = 'non-compliant';
  demo.checklist[2].notes = 'Generator fuel supply only covers 48 hours, below 72-hour requirement.';
  demo.checklist[5].status = 'compliant';
  demo.rooms[0].status = 'completed';
  demo.rooms[0].evidenceCount = 4;
  demo.rooms[1].status = 'in-progress';
  demo.rooms[1].evidenceCount = 2;
  audits = [demo];
}

initDemoData();
