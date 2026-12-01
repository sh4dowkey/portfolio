"use client";

import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { OpticalInstrument } from "./OpticalInstrument";
import { sceneMotionRefs, useSceneStore } from "@/store/useSceneStore";

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; onError: () => void; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: {
    fallback: ReactNode;
    onError: () => void;
    children: ReactNode;
  }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function StaticCanvasFallback() {
  const polarity = useSceneStore((s) => s.polarity);
  return (
    <div
      className={`pointer-events-none fixed inset-0 z-10 transition-colors duration-500 ${
        polarity === "dark" ? "bg-[#09090B]" : "bg-[#F2F0EB]"
      }`}
      aria-hidden="true"
    />
  );
}

export function SceneCanvas() {
  const [isMobile, setIsMobile] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isInView, setIsInView] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const glCleanupRef = useRef<(() => void) | null>(null);

  const setQualityTier = useSceneStore((s) => s.setQualityTier);
  const setReducedMotion = useSceneStore((s) => s.setReducedMotion);
  const qualityTier = useSceneStore((s) => s.qualityTier);
  const reducedMotion = useSceneStore((s) => s.reducedMotion);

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
      if (mqMotion.matches) return;
      sceneMotionRefs.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      sceneMotionRefs.pointerY = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let observer: IntersectionObserver | null = null;
    if (containerRef.current && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        ([entry]) => {
          setIsInView(entry.isIntersecting);
        },
        { threshold: 0.01 }
      );
      observer.observe(containerRef.current);
    }

    return () => {
      glCleanupRef.current?.();
      observer?.disconnect();
      mqMotion.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", checkViewport);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [setQualityTier, setReducedMotion]);

  if (webglFailed || contextLost) {
    return <StaticCanvasFallback />;
  }

  const frameloopMode =
    !isVisible || !isInView ? "never" : reducedMotion ? "demand" : "always";

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-10"
      aria-hidden="true"
    >
      <WebGLErrorBoundary
        fallback={<StaticCanvasFallback />}
        onError={() => {
          setWebglFailed(true);
          useSceneStore.getState().setSceneReady(true);
        }}
      >
        <Canvas
          shadows
          frameloop={frameloopMode}
          dpr={qualityTier === "high" ? [1, 1.5] : [1, 1.2]}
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
            const canvasEl = gl.domElement;
            const onLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
              useSceneStore.getState().setSceneReady(true);
            };
            const onRestored = () => {
              setContextLost(false);
            };
            canvasEl.addEventListener("webglcontextlost", onLost);
            canvasEl.addEventListener("webglcontextrestored", onRestored);
            glCleanupRef.current = () => {
              canvasEl.removeEventListener("webglcontextlost", onLost);
              canvasEl.removeEventListener("webglcontextrestored", onRestored);
            };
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
      </WebGLErrorBoundary>
    </div>
  );
}
