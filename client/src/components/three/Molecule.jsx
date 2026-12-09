import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, OrbitControls, Sphere } from '@react-three/drei';
import * as THREE from 'three';

const webglAvailable = () => {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
  } catch { return false; }
};

function StaticMolecule({ height }) {
  return <div style={{ height }} className="flex w-full items-center justify-center">
    <svg viewBox="0 0 300 280" className="h-full max-h-[420px]" role="img" aria-label="Molecule">
      {[[150,140,150],[215,100,95],[95,180,90],[180,215,75]].map(([x,y,r],i)=><circle key={i} cx={x} cy={y} r={r/3} fill={['#047857','#C9A227','#0EA5A4','#C9A227'][i]} opacity=".9" />)}
      <path d="M150 140 L215 100 M150 140 L95 180 M150 140 L180 215" stroke="#9CB9AD" strokeWidth="7" strokeLinecap="round" />
    </svg>
  </div>;
}

const ATOMS = [
  { position: [0, 0, 0], color: '#047857', size: 1.15 },
  { position: [1.9, .5, .3], color: '#C9A227', size: .78 },
  { position: [-1.6, -1, -.4], color: '#0EA5A4', size: .72 },
  { position: [.3, 1.9, -.7], color: '#C9A227', size: .6 },
  { position: [-1.9, 1.2, .6], color: '#047857', size: .55 },
];

function Bond({ from, to }) {
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const mid = a.clone().add(b).multiplyScalar(.5);
  const len = a.distanceTo(b);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return <mesh position={mid} quaternion={q}><cylinderGeometry args={[.08, .08, len, 12]} /><meshStandardMaterial color="#9CB9AD" metalness={.35} roughness={.35} /></mesh>;
}

function Core({ reduced }) {
  const group = useRef();
  useFrame((state, delta) => {
    if (!group.current || reduced) return;
    group.current.rotation.y += delta * .22;
    group.current.rotation.x = Math.sin(state.clock.elapsedTime * .3) * .12;
  });
  return (
    <group ref={group}>
      {ATOMS.slice(1).map((a, i) => <Bond key={i} from={ATOMS[0].position} to={a.position} />)}
      {ATOMS.map((a, i) => (
        <Float key={i} speed={reduced ? 0 : 1.2} floatIntensity={.3}>
          <Sphere args={[a.size, 32, 32]} position={a.position}>
            <meshStandardMaterial color={a.color} roughness={.22} metalness={.28} emissive={a.color} emissiveIntensity={.06} />
          </Sphere>
        </Float>
      ))}
      {!reduced && Array.from({ length: 8 }).map((_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        return <mesh key={i} position={[Math.cos(angle) * 3.4, Math.sin(angle * 1.4) * 1.6, Math.sin(angle) * 3.4]}>
          <sphereGeometry args={[.07, 12, 12]} /><meshBasicMaterial color="#C9A227" />
        </mesh>;
      })}
    </group>
  );
}

class SceneBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <StaticMolecule height={this.props.height} /> : this.props.children; }
}

export default function Molecule3D({ height = 420, interactive = true, reduced = false }) {
  if (!webglAvailable()) return <StaticMolecule height={height} />;
  return (
    <div style={{ height }} className="w-full">
      <SceneBoundary height={height}>
        <Canvas camera={{ position: [0, 0, 8], fov: 45 }} dpr={[1, 1.6]} gl={{ antialias: true, alpha: true }}>
          <ambientLight intensity={.85} />
          <directionalLight position={[4, 6, 5]} intensity={1.4} color="#fff8e7" />
          <pointLight position={[-5, -3, -4]} intensity={.6} color="#0EA5A4" />
          <Suspense fallback={null}><Core reduced={reduced} /></Suspense>
          {interactive && <OrbitControls enableZoom={false} enablePan={false} autoRotate={!reduced} autoRotateSpeed={.8} />}
        </Canvas>
      </SceneBoundary>
    </div>
  );
}

function AtomCore({ shells, reduced }) {
  const ref = useRef();
  useFrame((_, d) => { if (ref.current && !reduced) ref.current.rotation.y += d * .3; });
  const colors = ['#047857', '#C9A227', '#0EA5A4'];
  return <group ref={ref}>
          <Sphere args={[1.1, 32, 32]}><meshStandardMaterial color="#047857" roughness={.25} /></Sphere>
          {shells.map((count, si) => (
            <group key={si} rotation={[si * .6, si * .8, 0]}>
              <mesh><torusGeometry args={[2 + si * 1.25, .02, 8, 96]} /><meshBasicMaterial color="#C9A227" transparent opacity={.7} /></mesh>
              {Array.from({ length: count }).map((_, i) => {
                const a = (i / count) * Math.PI * 2;
                const r = 2 + si * 1.25;
                return <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, 0]}>
                  <sphereGeometry args={[.16, 16, 16]} /><meshStandardMaterial color={colors[si % colors.length]} emissive={colors[si % colors.length]} emissiveIntensity={.2} />
                </mesh>;
              })}
            </group>
          ))}
        </group>;
}

export function Atom3D({ shells = [2, 8], reduced = false }) {
  if (!webglAvailable()) return <StaticMolecule height={380} />;
  return <div style={{ height: 380 }} className="w-full">
    <SceneBoundary height={380}>
      <Canvas camera={{ position: [0, 0, 10], fov: 45 }} dpr={[1, 1.6]}>
        <ambientLight intensity={1} />
        <directionalLight position={[3, 5, 4]} intensity={1.2} />
        <AtomCore shells={shells} reduced={reduced} />
        <OrbitControls enableZoom={false} enablePan={false} />
      </Canvas>
    </SceneBoundary>
  </div>;
}
