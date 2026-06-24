import { useRef, useMemo, Suspense } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Html, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { CONTINENTS, CONTINENT_COORDS, type Continent } from '@/lib/dc-marketplace';

const EARTH_TEXTURE = 'https://unpkg.com/three-globe@2.31.0/example/img/earth-blue-marble.jpg';
const BUMP_TEXTURE = 'https://unpkg.com/three-globe@2.31.0/example/img/earth-topology.png';

const RADIUS = 2;

function latLngToVec3(lat: number, lng: number, r: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -(r * Math.sin(phi) * Math.cos(theta)),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta),
  );
}

function EarthMesh({ autoRotate }: { autoRotate: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  const [map, bump] = useLoader(THREE.TextureLoader, [EARTH_TEXTURE, BUMP_TEXTURE]);

  useFrame((_, delta) => {
    if (autoRotate && ref.current) ref.current.rotation.y += delta * 0.06;
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[RADIUS, 64, 64]} />
      <meshStandardMaterial map={map} bumpMap={bump} bumpScale={0.05} metalness={0.1} roughness={0.85} />
      {CONTINENTS.map((c) => (
        <ContinentMarker key={c} continent={c} />
      ))}
    </mesh>
  );
}

function ContinentMarker({ continent }: { continent: Continent }) {
  const { lat, lng } = CONTINENT_COORDS[continent];
  const pos = useMemo(() => latLngToVec3(lat, lng, RADIUS + 0.02), [lat, lng]);

  return (
    <group position={pos}>
      <mesh>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>
      <Html distanceFactor={8} center occlude>
        <div className="pointer-events-none select-none whitespace-nowrap rounded-full border border-primary/40 bg-background/85 px-2 py-0.5 text-[10px] font-mono font-semibold text-primary backdrop-blur-sm">
          {continent}
        </div>
      </Html>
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

export default function DataCenterGlobe({ autoRotate = true }: { autoRotate?: boolean }) {
  return (
    <div className="h-[420px] w-full overflow-hidden rounded-lg border border-border bg-[#05070d]">
      <Canvas camera={{ position: [0, 0, 5.5], fov: 45 }} dpr={[1, 2]}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[5, 3, 5]} intensity={1.1} />
        <Stars radius={50} depth={30} count={1500} factor={3} fade speed={0.5} />
        <Suspense fallback={<Fallback />}>
          <Atmosphere />
          <EarthMesh autoRotate={autoRotate} />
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
