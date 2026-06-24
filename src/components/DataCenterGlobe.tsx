import { useRef, useMemo, useState, Suspense } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Html, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { CONTINENTS, CONTINENT_COORDS, type Continent } from '@/lib/dc-marketplace';

const EARTH_TEXTURE = 'https://unpkg.com/three-globe@2.31.0/example/img/earth-blue-marble.jpg';
const BUMP_TEXTURE = 'https://unpkg.com/three-globe@2.31.0/example/img/earth-topology.png';

const RADIUS = 2;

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

function EarthMesh({ autoRotate, leaders }: { autoRotate: boolean; leaders: Partial<Record<Continent, ContinentLeader>> }) {
  const ref = useRef<THREE.Mesh>(null);
  const [map, bump] = useLoader(THREE.TextureLoader, [EARTH_TEXTURE, BUMP_TEXTURE]);
  const [selected, setSelected] = useState<Continent | null>(null);

  useFrame((_, delta) => {
    if (autoRotate && !selected && ref.current) ref.current.rotation.y += delta * 0.06;
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[RADIUS, 64, 64]} />
      <meshStandardMaterial map={map} bumpMap={bump} bumpScale={0.05} metalness={0.1} roughness={0.85} />
      {CONTINENTS.map((c) => (
        <ContinentMarker
          key={c}
          continent={c}
          leader={leaders[c]}
          open={selected === c}
          onToggle={() => setSelected((prev) => (prev === c ? null : c))}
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

  return (
    <group position={pos}>
      <mesh
        onClick={(e) => { e.stopPropagation(); onToggle(); }}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <sphereGeometry args={[open ? 0.06 : 0.045, 16, 16]} />
        <meshBasicMaterial color={open ? '#7dd3fc' : '#38bdf8'} />
      </mesh>
      {/* subtle pulse ring so dots read as clickable */}
      <mesh>
        <sphereGeometry args={[0.075, 16, 16]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.18} />
      </mesh>
      {open && (
        <Html distanceFactor={7} center occlude={false} zIndexRange={[200, 0]}>
          <div className="pointer-events-none w-52 -translate-y-3 select-none rounded-md border border-primary/50 bg-background/95 px-3 py-2.5 text-left shadow-xl backdrop-blur-md">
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


function Atmosphere() {
  return (
    <mesh>
      <sphereGeometry args={[RADIUS * 1.08, 64, 64]} />
      <meshBasicMaterial color="#1e90ff" transparent opacity={0.08} side={THREE.BackSide} />
    </mesh>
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
  return (
    <div className="h-[460px] w-full overflow-hidden rounded-lg border border-border bg-[#05070d]">
      <Canvas camera={{ position: [0, 0, 5.5], fov: 45 }} dpr={[1, 2]}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[5, 3, 5]} intensity={1.1} />
        <Stars radius={50} depth={30} count={1500} factor={3} fade speed={0.5} />
        <Suspense fallback={<Fallback />}>
          <Atmosphere />
          <EarthMesh autoRotate={autoRotate} leaders={leaders} />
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
