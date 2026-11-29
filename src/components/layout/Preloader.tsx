"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useSceneStore } from "@/store/useSceneStore";

const MIN_INTRO_MS = 1100;
const SAFETY_TIMEOUT_MS = 16000;
const RING_RADIUS = 56;
const RING_CIRCUMFERENCE = Number((2 * Math.PI * RING_RADIUS).toFixed(3));

export function Preloader() {
  const preloaderDone = useSceneStore((s) => s.preloaderDone);
  const reducedMotion = useSceneStore((s) => s.reducedMotion);
  const setFontsReady = useSceneStore((s) => s.setFontsReady);
  const setPreloaderDone = useSceneStore((s) => s.setPreloaderDone);

  const [slowNote, setSlowNote] = useState<string>("");

  const overlayRef = useRef<HTMLDivElement>(null);
  const ringSvgRef = useRef<SVGSVGElement>(null);
  const progressCircleRef = useRef<SVGCircleElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const slowTierRef = useRef<0 | 1 | 2>(0);

  useEffect(() => {
    if (typeof document === "undefined") return;
    let active = true;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) setFontsReady(true);
      });
    } else {
      requestAnimationFrame(() => {
        if (active) setFontsReady(true);
      });
    }
    return () => {
      active = false;
    };
  }, [setFontsReady]);

  useEffect(() => {
    if (preloaderDone) return;

    const mqReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion || mqReduced) {
      const raf = requestAnimationFrame(() => {
        setPreloaderDone(true);
      });
      return () => cancelAnimationFrame(raf);
    }

    let rafId = 0;
    const startedAt = performance.now();
    let lastTime = startedAt;
    let finishTriggered = false;
    let completeStartedAt: number | null = null;
    let progressAtComplete = 0;
    let shownProgress = 0;
    let orbitDeg = -90;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = now - startedAt;

      const nextSlowTier: 0 | 1 | 2 =
        elapsed < 3000 ? 0 : elapsed < 6000 ? 1 : 2;
      if (nextSlowTier !== slowTierRef.current) {
        slowTierRef.current = nextSlowTier;
        setSlowNote(
          nextSlowTier === 1
            ? "Loading assets..."
            : nextSlowTier === 2
              ? "Optimizing for slower connection..."
              : ""
        );
      }

      const { fontsReady, sceneReady } = useSceneStore.getState();
      const assetsReady = fontsReady && sceneReady;
      const readyToComplete =
        (assetsReady && elapsed >= MIN_INTRO_MS) ||
        elapsed >= SAFETY_TIMEOUT_MS;

      let targetProgress: number;
      if (!readyToComplete) {
        if (assetsReady) {
          const t = Math.min(elapsed / MIN_INTRO_MS, 1);
          // Smooth cubic ease-out pacing on fast load
          const eased = 1 - Math.pow(1 - t, 3);
          targetProgress = eased * 95;
        } else {
          // Smooth asymptotic progress for slow connections
          targetProgress = 91 * (1 - Math.exp(-elapsed / 3200));
        }
      } else {
        if (completeStartedAt === null) {
          completeStartedAt = now;
          progressAtComplete = shownProgress;
        }
        const finishT = Math.min((now - completeStartedAt) / 280, 1);
        const easedFinish = 1 - Math.pow(1 - finishT, 3);
        targetProgress =
          progressAtComplete + (100 - progressAtComplete) * easedFinish;
      }

      shownProgress += (targetProgress - shownProgress) * Math.min(1, dt * 13);
      if (completeStartedAt !== null && now - completeStartedAt >= 260) {
        shownProgress = 100;
      }

      const clamped = Math.max(0, Math.min(100, shownProgress));
      const dashOffset = RING_CIRCUMFERENCE * (1 - clamped / 100);

      if (progressCircleRef.current) {
        progressCircleRef.current.style.strokeDashoffset =
          dashOffset.toFixed(2);
      }

      // Subtle continuous orbital rotation so slow loads never look frozen
      orbitDeg = (orbitDeg + dt * (readyToComplete ? 18 : 28)) % 360;
      if (ringSvgRef.current) {
        ringSvgRef.current.style.transform = `rotate(${orbitDeg.toFixed(2)}deg)`;
      }

      if (pctRef.current) {
        pctRef.current.textContent = `${Math.round(clamped)}%`;
      }

      if (clamped >= 99.8 && !finishTriggered) {
        finishTriggered = true;
        if (overlayRef.current) {
          gsap.to(overlayRef.current, {
            yPercent: -100,
            duration: 0.78,
            ease: "power4.inOut",
            delay: 0.08,
            onComplete: () => {
              setPreloaderDone(true);
            },
          });
        } else {
          setPreloaderDone(true);
        }
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [preloaderDone, reducedMotion, setPreloaderDone]);

  if (preloaderDone) {
    return null;
  }

  return (
    <div
      ref={overlayRef}
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0D0D0F] px-6 text-[#F4F2EE]"
    >
      <div className="flex flex-col items-center">
        <div className="relative flex h-32 w-32 items-center justify-center sm:h-36 sm:w-36">
          <svg
            ref={ringSvgRef}
            viewBox="0 0 132 132"
            className="h-full w-full will-change-transform"
            style={{ transform: "rotate(-90deg)" }}
            aria-hidden="true"
          >
            {/* Subtle orbital track */}
            <circle
              cx="66"
              cy="66"
              r={RING_RADIUS}
              fill="none"
              stroke="rgba(244,242,238,0.12)"
              strokeWidth="1.5"
            />
            {/* Smooth circular progress stroke */}
            <circle
              ref={progressCircleRef}
              cx="66"
              cy="66"
              r={RING_RADIUS}
              fill="none"
              stroke="#F4F2EE"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={RING_CIRCUMFERENCE}
            />
          </svg>

          <span
            ref={pctRef}
            className="absolute font-mono text-sm tracking-[0.06em] tabular-nums text-[#F4F2EE]"
          >
            0%
          </span>
        </div>

        <p
          className={`mt-5 min-h-[1.25rem] text-center text-xs tracking-[0.03em] text-[#9BA0AA] transition-opacity duration-300 ${
            slowNote ? "opacity-100" : "opacity-0"
          }`}
        >
          {slowNote || "Loading assets..."}
        </p>
      </div>
    </div>
  );
}
