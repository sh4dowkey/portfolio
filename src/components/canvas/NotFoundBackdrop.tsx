"use client";

import { useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";

function OrbitalArtifact({
  pointerRef,
}: {
  pointerRef: React.RefObject<{ x: number; y: number }>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const px = pointerRef.current?.x ?? 0;
    const py = pointerRef.current?.y ?? 0;

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        px * 0.35 + t * 0.08,
        1 - Math.exp(-4 * dt)
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -py * 0.25 + Math.sin(t * 0.4) * 0.08,
        1 - Math.exp(-4 * dt)
      );
    }
    if (ringARef.current) {
      ringARef.current.rotation.z = t * 0.18;
      ringARef.current.rotation.x = 0.65 + Math.sin(t * 0.3) * 0.15;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z = -t * 0.14;
      ringBRef.current.rotation.y = 0.8 + Math.cos(t * 0.25) * 0.15;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.22;
      coreRef.current.rotation.x = t * 0.14;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh ref={coreRef}>
        <octahedronGeometry args={[1.15, 0]} />
        <meshBasicMaterial
          color="#F4F2EE"
          wireframe
          transparent
          opacity={0.14}
        />
      </mesh>
      <mesh ref={ringARef}>
        <torusGeometry args={[2.0, 0.008, 12, 96]} />
        <meshBasicMaterial color="#C85A32" transparent opacity={0.45} />
      </mesh>
      <mesh ref={ringBRef}>
        <torusGeometry args={[2.55, 0.006, 12, 112]} />
        <meshBasicMaterial color="#F4F2EE" transparent opacity={0.18} />
      </mesh>
    </group>
  );
}

export function NotFoundBackdrop({
  pointerRef,
}: {
  pointerRef: React.RefObject<{ x: number; y: number }>;
}) {
  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ fov: 40, position: [0, 0, 6.4] }}
        gl={{ alpha: true, antialias: true }}
      >
        <OrbitalArtifact pointerRef={pointerRef} />
      </Canvas>
    </div>
  );
}
