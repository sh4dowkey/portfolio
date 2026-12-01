"use client";

import { useEffect, useMemo } from "react";
import { useSceneStore } from "@/store/useSceneStore";
import {
  KEY_COUNT,
  createInstrumentGeometries,
  createParticleGeometry,
  createWordmarkTexture,
  drawWordmarkCanvas,
} from "./instrumentGeometry";
import { createInstrumentMaterials } from "./instrumentMaterials";
import { useInstrumentMotion } from "./useInstrumentMotion";

export function OpticalInstrument({ isMobile }: { isMobile: boolean }) {
  const qualityTier = useSceneStore((s) => s.qualityTier);

  const {
    assemblyRef,
    wingUpperRef,
    wingMidRef,
    wingLowerRef,
    spineRef,
    keyRefs,
    keyLightRef,
    rimLightRef,
    warmAccentLightRef,
    wordmarkMeshRef,
    bgColorRef,
    fogRef,
    wordmarkMatRef,
    shadowMatRef,
    orbitGroupRef,
    ring1Ref,
    ring2Ref,
    ring3Ref,
    facetRefs,
    particlesRef,
    particlesMatRef,
  } = useInstrumentMotion(isMobile);

  const wordmarkTexture = useMemo(() => createWordmarkTexture(), []);

  useEffect(() => {
    let active = true;
    document.fonts?.ready.then(() => {
      if (!active) return;
      const canvas = wordmarkTexture.image as HTMLCanvasElement | undefined;
      if (!canvas) return;
      drawWordmarkCanvas(canvas);
      wordmarkTexture.needsUpdate = true;
    });
    return () => {
      active = false;
    };
  }, [wordmarkTexture]);

  const geometries = useMemo(() => createInstrumentGeometries(), []);
  const particleGeo = useMemo(() => createParticleGeometry(90), []);
  const materials = useMemo(
    () => createInstrumentMaterials(qualityTier),
    [qualityTier]
  );

  useEffect(() => {
    return () => {
      wordmarkTexture.dispose();
      particleGeo.dispose();
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [geometries, particleGeo, wordmarkTexture]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  return (
    <>
      <color ref={bgColorRef} attach="background" args={["#F2F0EB"]} />
      <fog ref={fogRef} attach="fog" args={["#F2F0EB", 8.5, 22]} />
      <ambientLight intensity={0.45} />
      <directionalLight
        ref={keyLightRef}
        position={[4.5, 6.2, 5.5]}
        intensity={2.65}
        castShadow
        shadow-mapSize-width={isMobile ? 512 : 1024}
        shadow-mapSize-height={isMobile ? 512 : 1024}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0004}
      />

      <pointLight
        ref={rimLightRef}
        position={[-4.5, 2.2, -3.5]}
        intensity={2}
        distance={16}
        color="#d7e3f5"
      />
      <pointLight
        ref={warmAccentLightRef}
        position={[3.8, -1.8, 2.6]}
        intensity={2.4}
        distance={14}
        color="#f2d3ba"
      />

      {/* Refracted editorial PORTFOLIO plane inside WebGL studio */}
      <mesh
        ref={wordmarkMeshRef}
        geometry={geometries.wordmarkPlane}
        position={[0, -0.05, -1.25]}
      >
        <meshBasicMaterial
          ref={wordmarkMatRef}
          map={wordmarkTexture}
          transparent
          opacity={0.96}
          depthWrite={false}
        />
      </mesh>

      {/* Cantilevered Crystal-Glass, Obsidian & Brushed Titanium Instrument */}
      <group ref={assemblyRef} frustumCulled={false}>
        <group ref={spineRef} frustumCulled={false}>
          <mesh
            geometry={geometries.ribMain}
            material={materials.obsidian}
            rotation={[0.18, -0.22, 0.34]}
            castShadow
            receiveShadow
            frustumCulled={false}
            renderOrder={1}
          />
          <mesh
            geometry={geometries.ribCross}
            material={materials.titanium}
            position={[0.1, -0.05, 0.08]}
            rotation={[-0.3, 0.45, -0.18]}
            castShadow
            receiveShadow
            frustumCulled={false}
            renderOrder={1}
          />
          <mesh
            geometry={geometries.collarRing}
            material={materials.titanium}
            position={[-0.12, 0.05, -0.04]}
            rotation={[0.42, 0.24, 0]}
            castShadow
            frustumCulled={false}
            renderOrder={1}
          />
          <mesh
            geometry={geometries.pinCylinder}
            material={materials.titanium}
            position={[0.48, 0.12, 0.05]}
            rotation={[Math.PI * 0.44, 0, -0.32]}
            castShadow
            frustumCulled={false}
            renderOrder={1}
          />
          <mesh
            geometry={geometries.pinCylinder}
            material={materials.obsidian}
            position={[-0.45, -0.14, 0.14]}
            rotation={[Math.PI * 0.48, 0.25, 0.18]}
            castShadow
            frustumCulled={false}
            renderOrder={1}
          />

          {Array.from({ length: KEY_COUNT }).map((_, i) => (
            <mesh
              key={i}
              ref={(el) => {
                keyRefs.current[i] = el;
              }}
              geometry={geometries.keyBlock}
              material={i % 2 === 0 ? materials.titanium : materials.obsidian}
              castShadow
              frustumCulled={false}
              renderOrder={1}
            />
          ))}
        </group>

        <group ref={wingUpperRef} frustumCulled={false}>
          <mesh
            geometry={geometries.finLarge}
            material={materials.glass}
            castShadow
            frustumCulled={false}
            renderOrder={2}
          />
          <mesh
            geometry={geometries.ribCross}
            material={materials.obsidian}
            position={[-0.35, -0.28, -0.08]}
            scale={[0.82, 0.52, 0.45]}
            castShadow
            frustumCulled={false}
            renderOrder={1}
          />
        </group>

        <group ref={wingMidRef} frustumCulled={false}>
          <mesh
            geometry={geometries.finMid}
            material={materials.glass}
            castShadow
            frustumCulled={false}
            renderOrder={2}
          />
          <mesh
            geometry={geometries.ribCross}
            material={materials.titanium}
            position={[0.15, 0.18, -0.09]}
            scale={[0.7, 0.45, 0.42]}
            castShadow
            frustumCulled={false}
            renderOrder={1}
          />
        </group>

        <group ref={wingLowerRef} frustumCulled={false}>
          <mesh
            geometry={geometries.finSmall}
            material={materials.glass}
            castShadow
            frustumCulled={false}
            renderOrder={2}
          />
        </group>
      </group>

      {/* Concentric Glass/Metal Orbital Rings & Crystal Facets (Record -> Closing Monument) */}
      <group ref={orbitGroupRef} scale={0.0001} frustumCulled={false}>
        <mesh
          ref={ring1Ref}
          geometry={geometries.orbitRing1}
          material={materials.titanium}
          frustumCulled={false}
          renderOrder={3}
        />
        <mesh
          ref={ring2Ref}
          geometry={geometries.orbitRing2}
          material={materials.glass}
          frustumCulled={false}
          renderOrder={3}
        />
        <mesh
          ref={ring3Ref}
          geometry={geometries.orbitRing3}
          material={materials.terracotta}
          frustumCulled={false}
          renderOrder={3}
        />
      </group>

      {Array.from({ length: 5 }).map((_, i) => (
        <mesh
          key={`facet-${i}`}
          ref={(el) => {
            facetRefs.current[i] = el;
          }}
          geometry={geometries.crystalFacet}
          material={materials.glass}
          scale={0.0001}
          frustumCulled={false}
          renderOrder={2}
        />
      ))}

      <points ref={particlesRef} geometry={particleGeo} frustumCulled={false}>
        <pointsMaterial
          ref={particlesMatRef}
          color="#111111"
          size={0.036}
          transparent
          opacity={0}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -1.68, 0]}
        receiveShadow
      >
        <planeGeometry args={[28, 28]} />
        <shadowMaterial
          ref={shadowMatRef}
          color="#1a1814"
          opacity={0.14}
        />
      </mesh>
    </>
  );
}
