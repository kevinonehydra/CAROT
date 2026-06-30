import { LucideIcon } from 'lucide-react';
import { AnimatedNumber } from './AnimatedNumber';

interface StatsCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  variant?: 'default' | 'primary' | 'success' | 'destructive';
}

export function StatsCard({ label, value, icon: Icon, variant = 'default' }: StatsCardProps) {
  const variantStyles = {
    default: 'border-border',
    primary: 'border-primary/30 glow-primary',
    success: 'border-success/30',
    destructive: 'border-destructive/30',
  };

  const iconStyles = {
    default: 'text-muted-foreground',
    primary: 'text-primary',
    success: 'text-success',
    destructive: 'text-destructive',
  };

  return (
    <div className={`bg-card border ${variantStyles[variant]} rounded-lg p-4`}>
      <div className="flex items-center justify-between mb-2">
        <Icon className={`w-4 h-4 ${iconStyles[variant]}`} />
        <AnimatedNumber
          value={value}
          className="font-mono text-2xl font-bold text-foreground"
        />
      </div>
      <p className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase">{label}</p>
    </div>
  );
}

