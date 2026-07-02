import { useMemo, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Edges, Html } from '@react-three/drei';
import * as THREE from 'three';
import { getContainer, cargoVolume, containerVolume, type CargoLine } from '@/lib/dc-marketplace';

interface PackedBox {
  key: string;
  pos: [number, number, number];
  size: [number, number, number];
  color: string;
}

// Greedy shelf-packing of cargo units inside the container's usable envelope.
// Fills along length (x), wraps across width (z), then stacks up (y). This is a
// transparent visual aid, not a certified load plan.
function packBoxes(container: ReturnType<typeof getContainer>, cargo: CargoLine[]): PackedBox[] {
  const { length: L, width: W, height: H } = container;
  const gap = 0.02;
  const palette = ['#0ea5a4', '#38bdf8', '#818cf8', '#f59e0b', '#f472b6', '#34d399', '#f87171', '#a78bfa'];
  const boxes: PackedBox[] = [];

  let cursorX = 0;
  let cursorZ = 0;
  let cursorY = 0;
  let rowDepth = 0; // max width used in current z-row before wrapping
  let layerHeight = 0; // max height in current layer

  cargo.forEach((line, ci) => {
    const color = palette[ci % palette.length];
    const bl = Math.min(line.lengthM || 0.4, L);
    const bw = Math.min(line.widthM || 0.4, W);
    const bh = Math.min(line.heightM || 0.4, H);
    const count = Math.max(1, Math.round(line.qty || 1));

    for (let n = 0; n < count && cursorY + bh <= H + 0.001; n++) {
      // wrap along width
      if (cursorX + bl > L + 0.001) {
        cursorX = 0;
        cursorZ += rowDepth + gap;
        rowDepth = 0;
      }
      // wrap to next vertical layer
      if (cursorZ + bw > W + 0.001) {
        cursorZ = 0;
        cursorX = 0;
        cursorY += layerHeight + gap;
        layerHeight = 0;
        rowDepth = 0;
      }
      if (cursorY + bh > H + 0.001) break;

      boxes.push({
        key: `${ci}-${n}`,
        // centre coordinates; container is centred at origin
        pos: [
          -L / 2 + cursorX + bl / 2,
          -H / 2 + cursorY + bh / 2,
          -W / 2 + cursorZ + bw / 2,
        ],
        size: [bl, bh, bw],
        color,
      });

      cursorX += bl + gap;
      rowDepth = Math.max(rowDepth, bw);
      layerHeight = Math.max(layerHeight, bh);
    }
  });

  return boxes;
}

function Scene({ containerValue, cargo }: { containerValue: string; cargo: CargoLine[] }) {
  const container = getContainer(containerValue);
  const boxes = useMemo(() => packBoxes(container, cargo), [container, cargo]);
  const { length: L, width: W, height: H } = container;

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[6, 10, 6]} intensity={1.1} />
      <directionalLight position={[-6, 4, -6]} intensity={0.5} />

      {/* Transparent container shell */}
      <mesh>
        <boxGeometry args={[L, H, W]} />
        <meshStandardMaterial color="#0ea5a4" transparent opacity={0.06} depthWrite={false} />
        <Edges color="#0ea5a4" />
      </mesh>

      {/* Floor plane for depth cue */}
      <mesh position={[0, -H / 2 - 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[L, W]} />
        <meshStandardMaterial color="#1e293b" transparent opacity={0.25} side={THREE.DoubleSide} />
      </mesh>

      {/* Packed cargo */}
      {boxes.map((b) => (
        <mesh key={b.key} position={b.pos}>
          <boxGeometry args={b.size} />
          <meshStandardMaterial color={b.color} transparent opacity={0.85} />
          <Edges color="#0f172a" />
        </mesh>
      ))}

      {boxes.length === 0 && (
        <Html center>
          <div className="text-[11px] font-mono text-muted-foreground whitespace-nowrap">Add cargo to fill the container</div>
        </Html>
      )}

      <OrbitControls enablePan={false} autoRotate={boxes.length === 0} autoRotateSpeed={0.8} minDistance={8} maxDistance={30} />
    </>
  );
}

export default function ContainerVisualizer({ containerValue, cargo }: { containerValue: string; cargo: CargoLine[] }) {
  const container = getContainer(containerValue);
  const used = cargo.reduce((s, c) => s + cargoVolume(c), 0);
  const cap = containerVolume(containerValue);
  const fill = cap > 0 ? Math.min(100, (used / cap) * 100) : 0;
  const usedWeight = cargo.reduce((s, c) => s + c.weightKg * c.qty, 0);
  const overweight = usedWeight > container.maxPayloadKg;

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="h-[320px] bg-gradient-to-b from-slate-900 to-slate-800">
        <Canvas camera={{ position: [12, 9, 14], fov: 40 }} dpr={[1, 2]}>
          <Suspense fallback={null}>
            <Scene containerValue={containerValue} cargo={cargo} />
          </Suspense>
        </Canvas>
      </div>
      <div className="p-3 space-y-2 border-t border-border">
        <div className="flex items-center justify-between text-[11px] font-mono">
          <span className="text-muted-foreground">{container.label}</span>
          <span className={overweight ? 'text-destructive font-bold' : 'text-foreground'}>
            {usedWeight.toLocaleString()} / {container.maxPayloadKg.toLocaleString()} kg
          </span>
        </div>
        <div className="h-2 rounded-full bg-muted overflow-hidden">
          <div
            className={`h-full transition-all ${fill > 95 ? 'bg-destructive' : 'bg-primary'}`}
            style={{ width: `${fill}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] font-mono">
          <span className="text-muted-foreground">Volume fill</span>
          <span className="text-foreground font-bold">{fill.toFixed(0)}% · {used.toFixed(1)} / {cap} m³</span>
        </div>
        {overweight && <p className="text-[10px] text-destructive font-mono">⚠ Payload exceeds container limit — split the load.</p>}
      </div>
    </div>
  );
}
