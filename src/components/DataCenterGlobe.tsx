import { useRef, useMemo, useState, Suspense } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Html, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { CONTINENTS, CONTINENT_COORDS, type Continent } from '@/lib/dc-marketplace';
import { Sun, Moon } from 'lucide-react';

const DAY_TEXTURE = 'https://unpkg.com/three-globe@2.31.0/example/img/earth-blue-marble.jpg';
const NIGHT_TEXTURE = 'https://unpkg.com/three-globe@2.31.0/example/img/earth-night.jpg';
const BUMP_TEXTURE = 'https://unpkg.com/three-globe@2.31.0/example/img/earth-topology.png';
const SPEC_TEXTURE = 'https://unpkg.com/three-globe@2.31.0/example/img/earth-water.png';

const RADIUS = 2;

type Mode = 'day' | 'night';

export interface ContinentLeader {
  company_name: string;
  provider_type: string;
  country: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  score: number;
}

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
  leaders,
  mode,
  selected,
  setSelected,
}: {
  autoRotate: boolean;
  leaders: Partial<Record<Continent, ContinentLeader>>;
  mode: Mode;
  selected: Continent | null;
  setSelected: (c: Continent | null) => void;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const [day, night, bump, spec] = useLoader(THREE.TextureLoader, [
    DAY_TEXTURE,
    NIGHT_TEXTURE,
    BUMP_TEXTURE,
    SPEC_TEXTURE,
  ]);

  useFrame((_, delta) => {
    if (autoRotate && !selected && ref.current) ref.current.rotation.y += delta * 0.05;
  });

  const isNight = mode === 'night';

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[RADIUS, 96, 96]} />
      <meshStandardMaterial
        map={isNight ? night : day}
        bumpMap={bump}
        bumpScale={0.06}
        metalnessMap={spec}
        metalness={isNight ? 0.2 : 0.35}
        roughness={isNight ? 0.95 : 0.7}
        emissiveMap={isNight ? night : undefined}
        emissive={isNight ? new THREE.Color('#ffd27f') : new THREE.Color('#000000')}
        emissiveIntensity={isNight ? 1.1 : 0}
      />
      {CONTINENTS.map((c) => (
        <ContinentMarker
          key={c}
          continent={c}
          leader={leaders[c]}
          open={selected === c}
          onToggle={() => setSelected(selected === c ? null : c)}
        />
      ))}
    </mesh>
  );
}

const TYPE_LABEL: Record<string, string> = {
  turnkey: 'Turnkey builder',
  specialist: 'Specialist',
  operator: 'Operator',
};

function ContinentMarker({
  continent,
  leader,
  open,
  onToggle,
}: {
  continent: Continent;
  leader?: ContinentLeader;
  open: boolean;
  onToggle: () => void;
}) {
  const { lat, lng } = CONTINENT_COORDS[continent];
  const pos = useMemo(() => latLngToVec3(lat, lng, RADIUS + 0.02), [lat, lng]);
  const ring = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (ring.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.12;
      ring.current.scale.setScalar(open ? 1.3 : s);
    }
  });

  return (
    <group position={pos}>
      <mesh
        onClick={(e) => { e.stopPropagation(); onToggle(); }}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <sphereGeometry args={[open ? 0.06 : 0.045, 16, 16]} />
        <meshBasicMaterial color={open ? '#bae6fd' : '#38bdf8'} />
      </mesh>
      <mesh ref={ring}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={open ? 0.3 : 0.18} />
      </mesh>
      {open && (
        <Html distanceFactor={7} center occlude={false} zIndexRange={[200, 0]}>
          <div className="pointer-events-none w-52 -translate-y-3 select-none rounded-lg border border-primary/50 bg-background/95 px-3 py-2.5 text-left shadow-2xl backdrop-blur-md animate-scale-in">
            <p className="text-[10px] font-mono font-bold tracking-wide text-primary">{continent}</p>
            {leader ? (
              <>
                <p className="mt-0.5 text-[11px] font-semibold leading-tight text-foreground">
                  #1 {leader.company_name}
                </p>
                <p className="text-[9px] font-mono uppercase text-muted-foreground">
                  {TYPE_LABEL[leader.provider_type] ?? leader.provider_type}
                  {leader.country ? ` · ${leader.country}` : ''}
                </p>
                {leader.address && (
                  <p className="mt-1 text-[9px] leading-snug text-muted-foreground">{leader.address}</p>
                )}
                {leader.phone && <p className="text-[9px] font-mono text-foreground/90">☎ {leader.phone}</p>}
                {leader.email && <p className="truncate text-[9px] font-mono text-primary">✉ {leader.email}</p>}
              </>
            ) : (
              <p className="mt-0.5 text-[9px] text-muted-foreground">No ranked provider yet</p>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}

function Atmosphere({ mode }: { mode: Mode }) {
  const color = mode === 'night' ? '#1d4ed8' : '#3b9eff';
  return (
    <>
      <mesh>
        <sphereGeometry args={[RADIUS * 1.06, 64, 64]} />
        <meshBasicMaterial color={color} transparent opacity={0.12} side={THREE.BackSide} />
      </mesh>
      <mesh>
        <sphereGeometry args={[RADIUS * 1.18, 64, 64]} />
        <meshBasicMaterial color={color} transparent opacity={0.05} side={THREE.BackSide} />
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

export default function DataCenterGlobe({
  autoRotate = true,
  leaders = {},
}: {
  autoRotate?: boolean;
  leaders?: Partial<Record<Continent, ContinentLeader>>;
}) {
  const [mode, setMode] = useState<Mode>('day');
  const [selected, setSelected] = useState<Continent | null>(null);
  const isNight = mode === 'night';

  return (
    <div className="relative h-[460px] w-full overflow-hidden rounded-xl border border-border bg-gradient-to-b from-[#020409] to-[#080d18]">
      {/* Day / Night toggle */}
      <button
        type="button"
        onClick={() => setMode(isNight ? 'day' : 'night')}
        className="absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-border bg-background/80 px-3 py-1.5 text-[10px] font-mono font-semibold text-foreground shadow-lg backdrop-blur-md transition-colors hover:bg-background"
      >
        {isNight ? <Moon className="h-3.5 w-3.5 text-sky-300" /> : <Sun className="h-3.5 w-3.5 text-amber-400" />}
        {isNight ? 'Night' : 'Day'}
      </button>

      <Canvas
        camera={{ position: [0, 0, 5.5], fov: 45 }}
        dpr={[1, 2]}
        onPointerMissed={() => setSelected(null)}
      >
        <ambientLight intensity={isNight ? 0.25 : 0.85} />
        <directionalLight position={[5, 3, 5]} intensity={isNight ? 0.6 : 1.3} color={isNight ? '#9fc7ff' : '#ffffff'} />
        <Stars radius={60} depth={40} count={2200} factor={3.5} fade speed={0.4} />
        <Suspense fallback={<Fallback />}>
          <Atmosphere mode={mode} />
          <EarthMesh
            autoRotate={autoRotate}
            leaders={leaders}
            mode={mode}
            selected={selected}
            setSelected={setSelected}
          />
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
    </div>
  );
}
