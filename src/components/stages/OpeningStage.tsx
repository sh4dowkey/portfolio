"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { sceneMotionRefs, useSceneStore } from "@/store/useSceneStore";

const HERO_THESIS_WORDS = [
  "Linux",
  "infrastructure,",
  "security",
  "research,",
  "backend",
  "systems,",
  "and",
  "applied",
  "intelligence.",
];

export function OpeningStage() {
  const preloaderDone = useSceneStore((s) => s.preloaderDone);
  const reducedMotion = useSceneStore((s) => s.reducedMotion);
  const footerRef = useRef<HTMLDivElement>(null);
  const parallaxCopyRef = useRef<HTMLDivElement>(null);
  const parallaxCueRef = useRef<HTMLDivElement>(null);
  const scrollPulseRef = useRef<HTMLSpanElement>(null);
  const hasAnimatedRef = useRef(false);
  const dragStartRef = useRef<{
    x: number;
    y: number;
    orbitX: number;
    orbitY: number;
  } | null>(null);

  useEffect(() => {
    if (!footerRef.current || hasAnimatedRef.current) return;
    if (!reducedMotion && !preloaderDone) {
      gsap.set(".hero-word-reveal, .hero-mask-line", {
        yPercent: 110,
        opacity: 0,
      });
    }
  }, [preloaderDone, reducedMotion]);

  useEffect(() => {
    if (!preloaderDone || hasAnimatedRef.current || !footerRef.current) return;
    hasAnimatedRef.current = true;

    if (reducedMotion) {
      gsap.set(".hero-word-reveal, .hero-mask-line", { yPercent: 0, opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-word-reveal",
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.04,
          ease: "power4.out",
          delay: 0.06,
        }
      );

      gsap.fromTo(
        ".hero-mask-line",
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.12,
          ease: "power4.out",
          delay: 0.14,
        }
      );

      if (scrollPulseRef.current) {
        gsap.fromTo(
          scrollPulseRef.current,
          { yPercent: -100 },
          {
            yPercent: 210,
            duration: 1.9,
            ease: "power2.inOut",
            repeat: -1,
            repeatDelay: 0.35,
          }
        );
      }
    }, footerRef);

    return () => ctx.revert();
  }, [preloaderDone, reducedMotion]);

  useEffect(() => {
    if (!preloaderDone || reducedMotion || !parallaxCopyRef.current) return;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (isTouch) return;

    const xTo = gsap.quickTo(parallaxCopyRef.current, "x", {
      duration: 0.65,
      ease: "power3.out",
    });
    const yTo = gsap.quickTo(parallaxCopyRef.current, "y", {
      duration: 0.65,
      ease: "power3.out",
    });
    const cueXTo = parallaxCueRef.current
      ? gsap.quickTo(parallaxCueRef.current, "x", {
          duration: 0.75,
          ease: "power3.out",
        })
      : null;
    const cueYTo = parallaxCueRef.current
      ? gsap.quickTo(parallaxCueRef.current, "y", {
          duration: 0.75,
          ease: "power3.out",
        })
      : null;

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      xTo(-nx * 9);
      yTo(-ny * 5);
      cueXTo?.(nx * 5);
      cueYTo?.(-ny * 4);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [preloaderDone, reducedMotion]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      orbitX: sceneMotionRefs.dragOrbitX,
      orbitY: sceneMotionRefs.dragOrbitY,
    };
    sceneMotionRefs.isDragging = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx =
      (e.clientX - dragStartRef.current.x) / Math.max(window.innerWidth, 1);
    const dy =
      (e.clientY - dragStartRef.current.y) / Math.max(window.innerHeight, 1);
    sceneMotionRefs.dragOrbitX = dragStartRef.current.orbitX + dx * 2.5;
    sceneMotionRefs.dragOrbitY = Math.max(
      -0.8,
      Math.min(0.8, dragStartRef.current.orbitY + dy * 1.9)
    );
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = Math.abs(e.clientX - dragStartRef.current.x);
    const dy = Math.abs(e.clientY - dragStartRef.current.y);
    if (dx < 6 && dy < 6) {
      sceneMotionRefs.pulseImpulse = 1.0;
    }
    dragStartRef.current = null;
    sceneMotionRefs.isDragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <section
      id="home"
      aria-label="Opening studio"
      className="relative z-20 flex min-h-[100svh] flex-col justify-between px-5 pt-24 pb-8 sm:px-8 lg:px-12 lg:pb-10"
    >
      <h1 className="sr-only">
        PORTFOLIO — Linux infrastructure, security research, backend systems, and applied intelligence
      </h1>

      {/* Interactive 3D orbit & harmonic pulse zone */}
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClick={() => {
          sceneMotionRefs.pulseImpulse = 1.0;
        }}
        role="region"
        aria-label="Interactive 3D glass and obsidian sculpture — drag to orbit or click to pulse"
        className="my-auto h-[58svh] w-full cursor-grab active:cursor-grabbing touch-pan-y"
      />

      <div
        ref={footerRef}
        className="pointer-events-none flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
      >
        <div ref={parallaxCopyRef} className="will-change-transform">
          <p
            className="max-w-[38ch] text-sm leading-relaxed sm:text-[0.95rem]"
            style={{ color: "var(--plunge-ink)" }}
          >
            {HERO_THESIS_WORDS.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className="mr-[0.34em] inline-block overflow-hidden align-bottom"
              >
                <span className="hero-word-reveal inline-block">
                  {word}
                </span>
              </span>
            ))}
          </p>
        </div>

        <div ref={parallaxCueRef} className="flex items-end gap-5 will-change-transform">
          <div className="overflow-hidden">
            <div
              className="hero-mask-line flex items-center gap-6 font-mono text-xs tracking-[0.06em]"
              style={{ color: "var(--plunge-muted)" }}
            >
              <span className="hidden sm:inline">
                Drag to orbit · Click to pulse · Scroll to enter
              </span>
              <a
                href="#plunge"
                className="pointer-events-auto underline decoration-[#D94E28] underline-offset-4 transition-colors hover:text-[#D94E28] sm:hidden"
                style={{ color: "var(--plunge-ink)" }}
              >
                Tap sculpture · Scroll ↓
              </a>
            </div>
          </div>

          {/* Animated vertical scroll-indicator hairline */}
          <div
            className="relative hidden h-10 w-px overflow-hidden sm:block"
            style={{ backgroundColor: "rgba(128, 132, 140, 0.28)" }}
            aria-hidden="true"
          >
            <span
              ref={scrollPulseRef}
              className="absolute inset-x-0 top-0 h-4 w-full bg-[#D94E28]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
