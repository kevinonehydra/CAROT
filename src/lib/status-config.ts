import { ChecklistItem } from '@/types/audit';
import { Shield, ShieldCheck, ShieldX, ShieldQuestion, Minus } from 'lucide-react';

interface StatusConfig {
  label: string;
  icon: typeof Shield;
  className: string;
  bgClassName: string;
}

export const STATUS_CONFIG: Record<ChecklistItem['status'], StatusConfig> = {
  'not-checked': {
    label: 'Not Checked',
    icon: ShieldQuestion,
    className: 'text-muted-foreground',
    bgClassName: 'bg-muted',
  },
  'compliant': {
    label: 'Compliant',
    icon: ShieldCheck,
    className: 'text-success',
    bgClassName: 'bg-success/10',
  },
  'non-compliant': {
    label: 'Non-Compliant',
    icon: ShieldX,
    className: 'text-destructive',
    bgClassName: 'bg-destructive/10',
  },
  'partial': {
    label: 'Partial',
    icon: Shield,
    className: 'text-warning',
    bgClassName: 'bg-warning/10',
  },
  'na': {
    label: 'N/A',
    icon: Minus,
    className: 'text-muted-foreground',
    bgClassName: 'bg-muted',
  },
};
