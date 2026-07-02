import { useRef, useMemo, useState, Suspense } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Html, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { CONTINENTS, CONTINENT_COORDS, type Continent } from '@/lib/dc-marketplace';

const DAY_TEXTURE = 'https://unpkg.com/three-globe@2.31.0/example/img/earth-blue-marble.jpg';
const BUMP_TEXTURE = 'https://unpkg.com/three-globe@2.31.0/example/img/earth-topology.png';
const SPEC_TEXTURE = 'https://unpkg.com/three-globe@2.31.0/example/img/earth-water.png';

const RADIUS = 2;

export interface ContinentLeader {
  company_name: string;
  provider_type: string;
  country: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  specialist_category?: string | null;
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
  selected,
  setSelected,
}: {
  autoRotate: boolean;
  leaders: Partial<Record<Continent, ContinentLeader>>;
  selected: Continent | null;
  setSelected: (c: Continent | null) => void;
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
      {/* faint graticule overlay */}
      <mesh>
        <sphereGeometry args={[RADIUS + 0.004, 48, 24]} />
        <meshBasicMaterial color="#5fb6ff" wireframe transparent opacity={0.05} />
      </mesh>
      {CONTINENTS.map((c) => (
        <ContinentMarker
          key={c}
          continent={c}
          leader={leaders[c]}
          open={selected === c}
          onToggle={() => setSelected(selected === c ? null : c)}
        />
      ))}
    </group>
  );
}

const TYPE_LABEL: Record<string, string> = {
  turnkey: 'Turnkey builder',
  specialist: 'Specialist supplier',
  operator: 'Operator',
  shipping: 'Shipping / logistics',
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
  const pos = useMemo(() => latLngToVec3(lat, lng, RADIUS + 0.01), [lat, lng]);
  const pulse = useRef<THREE.Mesh>(null);
  const dot = useRef<THREE.Mesh>(null);

  // Orient the flat pulse ring so it lies tangent to the sphere surface.
  const quaternion = useMemo(() => {
    const normal = pos.clone().normalize();
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
    return q;
  }, [pos]);

  const hasLeader = !!leader;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (pulse.current) {
      const cycle = (t * 0.8) % 1;
      const mat = pulse.current.material as THREE.MeshBasicMaterial;
      pulse.current.scale.setScalar(0.6 + cycle * 2.2);
      mat.opacity = hasLeader ? (1 - cycle) * (open ? 0.55 : 0.32) : 0;
    }
    if (dot.current) {
      const s = open ? 1.35 : 1 + Math.sin(t * 3) * 0.1;
      dot.current.scale.setScalar(s);
    }
  });

  const dotColor = open ? '#e0f2fe' : hasLeader ? '#38bdf8' : '#3b4a60';

  return (
    <group position={pos}>
      {/* expanding pulse ring on the surface */}
      <mesh ref={pulse} quaternion={quaternion}>
        <ringGeometry args={[0.05, 0.075, 32]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>

      {/* glow halo */}
      <mesh>
        <sphereGeometry args={[0.075, 20, 20]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={hasLeader ? (open ? 0.35 : 0.2) : 0.05}
        />
      </mesh>

      {/* core dot */}
      <mesh
        ref={dot}
        onClick={(e) => { e.stopPropagation(); onToggle(); }}
        onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <sphereGeometry args={[0.04, 20, 20]} />
        <meshBasicMaterial color={dotColor} toneMapped={false} />
      </mesh>

      {open && (
        <Html distanceFactor={7} center occlude={false} zIndexRange={[200, 0]}>
          <div className="pointer-events-none w-52 -translate-y-4 select-none rounded-xl border border-primary/40 bg-background/90 px-3 py-2.5 text-left shadow-[0_8px_40px_-8px_hsl(var(--primary)/0.55)] backdrop-blur-xl animate-scale-in">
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
                {leader.specialist_category && (
                  <p className="text-[9px] font-mono text-primary">{leader.specialist_category}</p>
                )}
                {leader.address && (
                  <p className="mt-1 text-[9px] leading-snug text-muted-foreground">{leader.address}</p>
                )}
                {leader.phone && <p className="text-[9px] font-mono text-foreground/90">☎ {leader.phone}</p>}
                {leader.email && <p className="truncate text-[9px] font-mono text-primary">✉ {leader.email}</p>}
              </>
            ) : (
              <p className="mt-0.5 text-[9px] text-muted-foreground">No match in this continent</p>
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

export default function DataCenterGlobe({
  autoRotate = true,
  leaders = {},
}: {
  autoRotate?: boolean;
  leaders?: Partial<Record<Continent, ContinentLeader>>;
}) {
  const [selected, setSelected] = useState<Continent | null>(null);

  return (
    <div className="relative h-[460px] w-full overflow-hidden rounded-xl border border-border bg-[radial-gradient(circle_at_50%_40%,#0a1426_0%,#05080f_55%,#020308_100%)]">
      <Canvas
        camera={{ position: [0, 0, 5.5], fov: 45 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        onPointerMissed={() => setSelected(null)}
      >
        <ambientLight intensity={0.45} />
        <hemisphereLight args={['#bcd9ff', '#0a1020', 0.5]} />
        <directionalLight position={[5, 3, 5]} intensity={2.1} color="#fff6e8" />
        <directionalLight position={[-6, -2, -4]} intensity={0.5} color="#3b6fff" />
        <pointLight position={[0, 0, 6]} intensity={0.4} color="#9ecbff" />
        <Stars radius={80} depth={50} count={3500} factor={4} fade speed={0.3} />
        <Suspense fallback={<Fallback />}>
          <Atmosphere />
          <EarthMesh
            autoRotate={autoRotate}
            leaders={leaders}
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

      {/* soft vignette + glow framing */}
      <div className="pointer-events-none absolute inset-0 rounded-xl shadow-[inset_0_0_90px_30px_rgba(2,5,12,0.85)]" />
      <div className="pointer-events-none absolute left-3 top-3 rounded-md border border-primary/20 bg-background/40 px-2.5 py-1 font-mono text-[9px] uppercase tracking-widest text-primary/80 backdrop-blur-sm">
        Global partner network
      </div>
    </div>
  );
}
