"use client";

import { useEffect, useState } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { OpticalInstrument } from "./OpticalInstrument";
import { sceneMotionRefs, useSceneStore } from "@/store/useSceneStore";

export function SceneCanvas() {
  const [isMobile, setIsMobile] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const setQualityTier = useSceneStore((s) => s.setQualityTier);
  const setReducedMotion = useSceneStore((s) => s.setReducedMotion);
  const qualityTier = useSceneStore((s) => s.qualityTier);

  useEffect(() => {
    const checkViewport = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setQualityTier("medium");
      }
    };
    checkViewport();

    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mqMotion.matches);
    const onMotionChange = (e: MediaQueryListEvent) =>
      setReducedMotion(e.matches);
    mqMotion.addEventListener("change", onMotionChange);

    const onVisibility = () => {
      setIsVisible(!document.hidden);
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("resize", checkViewport);

    const onPointerMove = (e: PointerEvent) => {
      sceneMotionRefs.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      sceneMotionRefs.pointerY = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      mqMotion.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", checkViewport);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [setQualityTier, setReducedMotion]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-10"
      aria-hidden="true"
    >
      <Canvas
        shadows
        frameloop={isVisible ? "always" : "never"}
        dpr={qualityTier === "high" ? [1, 1.75] : [1, 1.25]}
        camera={{ fov: 38, near: 0.1, far: 200, position: [0, 0.28, 6.5] }}
        gl={{
          alpha: false,
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        onCreated={({ gl }) => {
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
          requestAnimationFrame(() => {
            useSceneStore.getState().setSceneReady(true);
          });
        }}
      >
        <PerformanceMonitor
          onDecline={() => setQualityTier("medium")}
          onIncline={() => {
            if (window.innerWidth >= 768) setQualityTier("high");
          }}
        />

        <Environment resolution={256} frames={1}>
          <Lightformer
            form="rect"
            intensity={3.2}
            color="#fffdf8"
            scale={[10, 4, 1]}
            position={[0, 5, 3]}
            rotation={[Math.PI / 2.4, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#dce7f7"
            scale={[6, 8, 1]}
            position={[-6, 1.5, -2]}
            rotation={[0, Math.PI / 2, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.9}
            color="#f6ebe0"
            scale={[5, 6, 1]}
            position={[6, -1, 2]}
            rotation={[0, -Math.PI / 2, 0]}
          />
          <Lightformer
            form="ring"
            intensity={1.5}
            color="#ffffff"
            scale={4}
            position={[0, -4, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          />
        </Environment>

        <OpticalInstrument isMobile={isMobile} />
      </Canvas>
    </div>
  );
}
