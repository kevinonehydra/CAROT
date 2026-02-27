import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface RadarBlip {
  id: string;
  label: string;
  angle: number;
  distance: number; // 0-1, distance from center
  status: 'ok' | 'warning' | 'critical';
}

const DC_ZONES: RadarBlip[] = [
  { id: 'power', label: 'Power', angle: 30, distance: 0.6, status: 'ok' },
  { id: 'cooling', label: 'Cooling', angle: 85, distance: 0.75, status: 'ok' },
  { id: 'fire', label: 'Fire Suppression', angle: 140, distance: 0.5, status: 'warning' },
  { id: 'security', label: 'Physical Security', angle: 200, distance: 0.65, status: 'ok' },
  { id: 'network', label: 'Network Infra', angle: 260, distance: 0.8, status: 'ok' },
  { id: 'structural', label: 'Structural', angle: 320, distance: 0.55, status: 'ok' },
];

function polarToCartesian(angleDeg: number, distance: number, radius: number) {
  const rad = (angleDeg - 90) * (Math.PI / 180);
  return {
    x: radius + distance * radius * Math.cos(rad),
    y: radius + distance * radius * Math.sin(rad),
  };
}

function BlipDot({ blip, radius }: { blip: RadarBlip; radius: number }) {
  const pos = polarToCartesian(blip.angle, blip.distance, radius);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    // Pulse randomly to simulate radar detection
    const interval = setInterval(() => {
      setLit(true);
      setTimeout(() => setLit(false), 1200);
    }, 3000 + Math.random() * 4000);
    return () => clearInterval(interval);
  }, []);

  const statusColor = {
    ok: 'hsl(var(--primary))',
    warning: 'hsl(var(--warning))',
    critical: 'hsl(var(--destructive))',
  }[blip.status];

  return (
    <g>
      {/* Pulse ring */}
      {lit && (
        <motion.circle
          cx={pos.x}
          cy={pos.y}
          r={4}
          fill="none"
          stroke={statusColor}
          strokeWidth={1}
          initial={{ r: 4, opacity: 0.8 }}
          animate={{ r: 18, opacity: 0 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
      )}
      {/* Core dot */}
      <circle
        cx={pos.x}
        cy={pos.y}
        r={lit ? 4 : 2.5}
        fill={statusColor}
        opacity={lit ? 1 : 0.5}
        style={{ transition: 'all 0.3s ease' }}
      />
      {/* Label */}
      <text
        x={pos.x}
        y={pos.y - 10}
        textAnchor="middle"
        fill="hsl(var(--muted-foreground))"
        fontSize="7"
        fontFamily="var(--font-mono)"
        opacity={lit ? 1 : 0.4}
        style={{ transition: 'opacity 0.3s ease' }}
      >
        {blip.label}
      </text>
    </g>
  );
}

export function RadarHero() {
  const size = 280;
  const center = size / 2;
  const rings = [0.25, 0.5, 0.75, 1];

  return (
    <div className="relative flex items-center justify-center py-12 md:py-16">
      {/* Ambient glow behind radar */}
      <div
        className="absolute w-[320px] h-[320px] rounded-full opacity-20 blur-3xl"
        style={{ background: 'radial-gradient(circle, hsl(var(--primary) / 0.3), transparent 70%)' }}
      />

      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="relative z-10"
      >
        {/* Grid rings */}
        {rings.map((r, i) => (
          <circle
            key={i}
            cx={center}
            cy={center}
            r={center * r}
            fill="none"
            stroke="hsl(var(--border))"
            strokeWidth={0.5}
            opacity={0.5}
          />
        ))}

        {/* Cross hairs */}
        <line x1={center} y1={0} x2={center} y2={size} stroke="hsl(var(--border))" strokeWidth={0.5} opacity={0.3} />
        <line x1={0} y1={center} x2={size} y2={center} stroke="hsl(var(--border))" strokeWidth={0.5} opacity={0.3} />

        {/* Sweep line */}
        <motion.line
          x1={center}
          y1={center}
          x2={center}
          y2={0}
          stroke="hsl(var(--primary))"
          strokeWidth={1}
          opacity={0.6}
          style={{ transformOrigin: `${center}px ${center}px` }}
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
        />

        {/* Sweep gradient cone */}
        <defs>
          <linearGradient id="sweepGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.12" />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
          </linearGradient>
        </defs>
        <motion.path
          d={`M ${center} ${center} L ${center} 0 A ${center} ${center} 0 0 1 ${center + center * Math.sin(Math.PI / 6)} ${center - center * Math.cos(Math.PI / 6)} Z`}
          fill="url(#sweepGrad)"
          style={{ transformOrigin: `${center}px ${center}px` }}
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
        />

        {/* Center dot */}
        <circle cx={center} cy={center} r={3} fill="hsl(var(--primary))" opacity={0.8} />
        <circle cx={center} cy={center} r={1.5} fill="hsl(var(--primary-foreground))" />

        {/* Blips */}
        {DC_ZONES.map((blip) => (
          <BlipDot key={blip.id} blip={blip} radius={center} />
        ))}
      </svg>

      {/* Labels around radar */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
        <p className="text-[9px] font-mono text-muted-foreground tracking-[0.3em] uppercase text-center">
          Active Monitoring
        </p>
      </div>
    </div>
  );
}
