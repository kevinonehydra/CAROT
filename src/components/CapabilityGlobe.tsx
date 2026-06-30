import { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Html, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { CONTINENTS, CONTINENT_COORDS, type Continent } from '@/lib/dc-marketplace';

const DAY_TEXTURE = 'https://unpkg.com/three-globe@2.31.0/example/img/earth-blue-marble.jpg';
const BUMP_TEXTURE = 'https://unpkg.com/three-globe@2.31.0/example/img/earth-topology.png';
const SPEC_TEXTURE = 'https://unpkg.com/three-globe@2.31.0/example/img/earth-water.png';

const RADIUS = 2;

export interface RegionCoverage {
  continent: string;
  coverageScore: number; // 0-100
  providerCount: number;
  topFamily?: string | null;
}

type Level = 'none' | 'thin' | 'moderate' | 'strong';

function levelFor(score: number): Level {
  if (score <= 0) return 'none';
  if (score < 33) return 'thin';
  if (score < 66) return 'moderate';
  return 'strong';
}

const LEVEL_COLOR: Record<Level, string> = {
  none: '#3b4a60',
  thin: '#f59e0b',
  moderate: '#38bdf8',
  strong: '#34d399',
};

function latLngToVec3(lat: number, lng: number, r: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -(r * Math.sin(phi) * Math.cos(theta)),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta),
  );
}

function EarthMesh({
  autoRotate,
  regions,
  selected,
  onSelect,
}: {
  autoRotate: boolean;
  regions: Record<string, RegionCoverage>;
  selected: string | null;
  onSelect: (c: string | null) => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const [day, bump, spec] = useLoader(THREE.TextureLoader, [DAY_TEXTURE, BUMP_TEXTURE, SPEC_TEXTURE]);

  useMemo(() => {
    [day, bump, spec].forEach((t) => {
      t.anisotropy = 8;
      t.colorSpace = THREE.SRGBColorSpace;
    });
    bump.colorSpace = THREE.NoColorSpace;
    spec.colorSpace = THREE.NoColorSpace;
  }, [day, bump, spec]);

  useFrame((_, delta) => {
    if (autoRotate && !selected && ref.current) ref.current.rotation.y += delta * 0.045;
  });

  return (
    <group ref={ref}>
      <mesh>
        <sphereGeometry args={[RADIUS, 128, 128]} />
        <meshStandardMaterial
          map={day}
          bumpMap={bump}
          bumpScale={0.05}
          metalnessMap={spec}
          metalness={0.55}
          roughness={0.62}
          emissive={'#0a1f3a'}
          emissiveIntensity={0.18}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[RADIUS + 0.004, 48, 24]} />
        <meshBasicMaterial color="#5fb6ff" wireframe transparent opacity={0.05} />
      </mesh>
      {CONTINENTS.map((c) => (
        <RegionMarker
          key={c}
          continent={c}
          data={regions[c]}
          open={selected === c}
          onToggle={() => onSelect(selected === c ? null : c)}
        />
      ))}
    </group>
  );
}

function RegionMarker({
  continent,
  data,
  open,
  onToggle,
}: {
  continent: Continent;
  data?: RegionCoverage;
  open: boolean;
  onToggle: () => void;
}) {
  const { lat, lng } = CONTINENT_COORDS[continent];
  const pos = useMemo(() => latLngToVec3(lat, lng, RADIUS + 0.01), [lat, lng]);
  const pulse = useRef<THREE.Mesh>(null);
  const dot = useRef<THREE.Mesh>(null);

  const quaternion = useMemo(() => {
    const normal = pos.clone().normalize();
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
    return q;
  }, [pos]);

  const level = levelFor(data?.coverageScore ?? 0);
  const color = LEVEL_COLOR[level];
  const active = level !== 'none';

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (pulse.current) {
      const cycle = (t * 0.8) % 1;
      const mat = pulse.current.material as THREE.MeshBasicMaterial;
      pulse.current.scale.setScalar(0.6 + cycle * 2.2);
      mat.opacity = active ? (1 - cycle) * (open ? 0.55 : 0.3) : 0;
    }
    if (dot.current) {
      const s = open ? 1.4 : 1 + Math.sin(t * 3) * 0.1;
      dot.current.scale.setScalar(s);
    }
  });

  return (
    <group position={pos}>
      <mesh ref={pulse} quaternion={quaternion}>
        <ringGeometry args={[0.05, 0.075, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.075, 20, 20]} />
        <meshBasicMaterial color={color} transparent opacity={active ? (open ? 0.35 : 0.2) : 0.05} />
      </mesh>
      <mesh
        ref={dot}
        onClick={(e) => { e.stopPropagation(); onToggle(); }}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <sphereGeometry args={[0.04, 20, 20]} />
        <meshBasicMaterial color={open ? '#ffffff' : color} toneMapped={false} />
      </mesh>

      {open && (
        <Html distanceFactor={7} center occlude={false} zIndexRange={[200, 0]}>
          <div className="pointer-events-none w-48 -translate-y-4 select-none rounded-xl border border-primary/40 bg-background/90 px-3 py-2.5 text-left shadow-[0_8px_40px_-8px_hsl(var(--primary)/0.55)] backdrop-blur-xl animate-scale-in">
            <p className="text-[10px] font-mono font-bold tracking-wide text-primary">{continent}</p>
            {data && data.providerCount > 0 ? (
              <>
                <p className="mt-0.5 text-[11px] font-semibold leading-tight text-foreground">
                  {data.coverageScore}% coverage · {level}
                </p>
                <p className="text-[9px] font-mono uppercase text-muted-foreground">
                  {data.providerCount} provider(s)
                </p>
                {data.topFamily && (
                  <p className="text-[9px] font-mono text-primary">Top: {data.topFamily}</p>
                )}
              </>
            ) : (
              <p className="mt-0.5 text-[9px] text-muted-foreground">No registered supply here</p>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}

function Atmosphere() {
  const color = '#3b9eff';
  return (
    <>
      <mesh>
        <sphereGeometry args={[RADIUS * 1.025, 64, 64]} />
        <meshBasicMaterial color={color} transparent opacity={0.14} side={THREE.BackSide} />
      </mesh>
      <mesh>
        <sphereGeometry args={[RADIUS * 1.09, 64, 64]} />
        <meshBasicMaterial color={color} transparent opacity={0.08} side={THREE.BackSide} />
      </mesh>
      <mesh>
        <sphereGeometry args={[RADIUS * 1.22, 64, 64]} />
        <meshBasicMaterial color="#1c5fb0" transparent opacity={0.04} side={THREE.BackSide} />
      </mesh>
    </>
  );
}

function Fallback() {
  return (
    <Html center>
      <div className="font-mono text-xs text-muted-foreground">Loading globe…</div>
    </Html>
  );
}

export default function CapabilityGlobe({
  regions,
  selected,
  onSelect,
  autoRotate = true,
}: {
  regions: RegionCoverage[];
  selected: string | null;
  onSelect: (c: string | null) => void;
  autoRotate?: boolean;
}) {
  const map = useMemo(() => {
    const m: Record<string, RegionCoverage> = {};
    regions.forEach((r) => { m[r.continent] = r; });
    return m;
  }, [regions]);

  return (
    <div className="relative h-[460px] w-full overflow-hidden rounded-xl border border-border bg-[radial-gradient(circle_at_50%_40%,#0a1426_0%,#05080f_55%,#020308_100%)]">
      <Canvas
        camera={{ position: [0, 0, 5.5], fov: 45 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        onPointerMissed={() => onSelect(null)}
      >
        <ambientLight intensity={0.45} />
        <hemisphereLight args={['#bcd9ff', '#0a1020', 0.5]} />
        <directionalLight position={[5, 3, 5]} intensity={2.1} color="#fff6e8" />
        <directionalLight position={[-6, -2, -4]} intensity={0.5} color="#3b6fff" />
        <pointLight position={[0, 0, 6]} intensity={0.4} color="#9ecbff" />
        <Stars radius={80} depth={50} count={3500} factor={4} fade speed={0.3} />
        <Suspense fallback={<Fallback />}>
          <Atmosphere />
          <EarthMesh autoRotate={autoRotate} regions={map} selected={selected} onSelect={onSelect} />
        </Suspense>
        <OrbitControls
          enablePan={false}
          enableZoom
          minDistance={3.2}
          maxDistance={9}
          rotateSpeed={0.5}
          autoRotate={false}
        />
      </Canvas>

      <div className="pointer-events-none absolute inset-0 rounded-xl shadow-[inset_0_0_90px_30px_rgba(2,5,12,0.85)]" />
      <div className="pointer-events-none absolute left-3 top-3 rounded-md border border-primary/20 bg-background/40 px-2.5 py-1 font-mono text-[9px] uppercase tracking-widest text-primary/80 backdrop-blur-sm">
        Capability coverage globe
      </div>
      <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap gap-2 rounded-md border border-border bg-background/40 px-2.5 py-1.5 text-[9px] backdrop-blur-sm">
        {(['strong', 'moderate', 'thin', 'none'] as Level[]).map((l) => (
          <span key={l} className="flex items-center gap-1 text-muted-foreground">
            <span className="h-2 w-2 rounded-full" style={{ background: LEVEL_COLOR[l] }} />
            {l === 'none' ? 'No supply' : l}
          </span>
        ))}
      </div>
    </div>
  );
}
