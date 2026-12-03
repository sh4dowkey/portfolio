"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  sceneMotionRefs,
  useSceneStore,
  type ActiveNavSection,
  type HeaderSurface,
} from "@/store/useSceneStore";

gsap.registerPlugin(ScrollTrigger);

let activeLenis: Lenis | null = null;
let programmaticScrollActive = false;

const LenisContext = createContext<Lenis | null>(null);

export function useLenis(): Lenis | null {
  return useContext(LenisContext);
}

/** Pure linear easing for constant-velocity navbar scroll */
export function linearEasing(t: number): number {
  return t;
}

/**
 * Compute constant-velocity duration:
 * - Desktop (>= 768px): ~600px/sec, clamped 2.4s..5.0s
 * - Mobile (< 768px): ~1450px/sec, clamped 1.1s..2.2s
 */
export function getGlideDuration(
  target: string | number | HTMLElement,
  offset = 0
): number {
  if (typeof window === "undefined") return 2.4;
  let targetY = 0;
  if (typeof target === "number") {
    targetY = target + offset;
  } else {
    const el =
      typeof target === "string" ? document.querySelector(target) : target;
    if (el) {
      targetY = el.getBoundingClientRect().top + window.scrollY + offset;
    }
  }
  const dist = Math.abs(targetY - window.scrollY);
  if (window.innerWidth < 768) {
    return Math.min(2.2, Math.max(1.1, dist / 1450));
  }
  return Math.min(5.0, Math.max(2.4, dist / 600));
}

export const SMOOTH_SCROLL_OPTIONS = {
  duration: 2.4,
  easing: linearEasing,
  lock: false,
};

export function scrollToTarget(
  target: string | number | HTMLElement,
  offset = 0
) {
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReduced) {
    if (typeof target === "number") {
      window.scrollTo({ top: target + offset, behavior: "auto" });
      return;
    }
    const el =
      typeof target === "string" ? document.querySelector(target) : target;
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top, behavior: "auto" });
    }
    return;
  }

  const instance =
    activeLenis ??
    (typeof window !== "undefined"
      ? (window as unknown as { __lenis?: Lenis }).__lenis ?? null
      : null);

  if (instance) {
    programmaticScrollActive = true;
    instance.start();
    instance.scrollTo(target, {
      offset,
      duration: getGlideDuration(target, offset),
      easing: linearEasing,
      lock: false,
      onComplete: () => {
        programmaticScrollActive = false;
      },
    });
    return;
  }
  if (typeof target === "number") {
    window.scrollTo({ top: target + offset, behavior: "smooth" });
    return;
  }
  const el =
    typeof target === "string" ? document.querySelector(target) : target;
  if (el) {
    const top = el.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: "smooth" });
  }
}

export function syncHeaderSurfaceFromDOM() {
  const workEl = document.getElementById("work");
  const recordEl = document.getElementById("record");
  const contactEl = document.getElementById("contact");
  const recordSurfaceEl =
    document.getElementById("record-surface") ?? recordEl;

  let next: HeaderSurface =
    useSceneStore.getState().polarity === "dark" ? "obsidian" : "bone";

  if (recordSurfaceEl && recordSurfaceEl.getBoundingClientRect().top <= 80) {
    next = "stone";
  } else if (workEl && workEl.getBoundingClientRect().top <= 80) {
    next = "obsidian";
  }

  if (useSceneStore.getState().headerSurface !== next) {
    useSceneStore.getState().setHeaderSurface(next);
  }

  const midY = window.innerHeight * 0.45;
  let nextSection: ActiveNavSection = "home";
  if (
    contactEl &&
    (contactEl.getBoundingClientRect().top <= window.innerHeight * 0.65 ||
      window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 24)
  ) {
    nextSection = "contact";
  } else if (recordEl && recordEl.getBoundingClientRect().top <= midY) {
    nextSection = "record";
  } else if (workEl && workEl.getBoundingClientRect().top <= midY) {
    nextSection = "work";
  }

  if (useSceneStore.getState().activeNavSection !== nextSection) {
    useSceneStore.getState().setActiveNavSection(nextSection);
  }
}

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);

  useEffect(() => {
    const updateNativeScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      sceneMotionRefs.scrollProgress = Math.min(
        Math.max(window.scrollY / maxScroll, 0),
        1
      );
      sceneMotionRefs.scrollVelocity = 0;
      syncHeaderSurfaceFromDOM();
    };

    const measureSections = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const plungeEl = document.getElementById("plunge");
      const workEl = document.getElementById("work");
      const recordEl = document.getElementById("record");

      if (plungeEl && workEl && recordEl) {
        const sy = window.scrollY;
        const plungeTop = plungeEl.getBoundingClientRect().top + sy;
        const workTop = workEl.getBoundingClientRect().top + sy;
        const recordTop = recordEl.getBoundingClientRect().top + sy;

        sceneMotionRefs.sectionBounds = {
          plungeStart: Math.min(plungeTop / maxScroll, 0.45),
          plungeEnd: Math.min(workTop / maxScroll, 0.78),
          workStart: Math.min(workTop / maxScroll, 0.8),
          recordStart: Math.min(recordTop / maxScroll, 0.96),
        };
      }
      syncHeaderSurfaceFromDOM();
    };

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const handleResize = () => {
      measureSections();
      ScrollTrigger.refresh();
    };

    measureSections();
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("scroll", updateNativeScroll, { passive: true });

    if (prefersReducedMotion) {
      updateNativeScroll();
      const unsubReduced = useSceneStore.subscribe((state, prev) => {
        if (state.preloaderDone && !prev.preloaderDone) {
          requestAnimationFrame(() => {
            measureSections();
            ScrollTrigger.refresh();
          });
        }
      });
      return () => {
        unsubReduced();
        window.removeEventListener("resize", handleResize);
        window.removeEventListener("scroll", updateNativeScroll);
      };
    }

    const lenis = new Lenis({
      lerp: 0.042,
      smoothWheel: true,
      wheelMultiplier: 0.52,
      touchMultiplier: 0.9,
    });
    activeLenis = lenis;
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    const initRaf = requestAnimationFrame(() => {
      setLenisInstance(lenis);
    });

    if (!useSceneStore.getState().preloaderDone) {
      lenis.stop();
    }

    lenis.on("scroll", (e: { progress?: number; velocity?: number }) => {
      if (typeof e.progress === "number" && !Number.isNaN(e.progress)) {
        sceneMotionRefs.scrollProgress = Math.min(Math.max(e.progress, 0), 1);
      } else {
        updateNativeScroll();
      }
      sceneMotionRefs.scrollVelocity = e.velocity ?? 0;
      syncHeaderSurfaceFromDOM();
      ScrollTrigger.update();
    });

    // Immediately cancel any active programmatic navbar scroll on user wheel or touch input
    const cancelProgrammaticScroll = () => {
      if (!programmaticScrollActive) return;
      programmaticScrollActive = false;
      lenis.scrollTo(lenis.scroll, { immediate: true });
    };
    window.addEventListener("wheel", cancelProgrammaticScroll, {
      passive: true,
    });
    window.addEventListener("touchstart", cancelProgrammaticScroll, {
      passive: true,
    });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    updateNativeScroll();

    const unsubPreloader = useSceneStore.subscribe((state, prev) => {
      if (state.preloaderDone && !prev.preloaderDone) {
        lenis.start();
        lenis.resize();
        requestAnimationFrame(() => {
          measureSections();
          ScrollTrigger.refresh();
        });
      }
    });

    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      const el = document.querySelector(hash);
      if (el) {
        e.preventDefault();
        scrollToTarget(el as HTMLElement, hash === "#home" ? 0 : -24);
      }
    };

    document.addEventListener("click", handleAnchorClick);

    const ro = new ResizeObserver(() => {
      lenis.resize();
      measureSections();
      ScrollTrigger.refresh();
    });
    ro.observe(document.body);

    return () => {
      cancelAnimationFrame(initRaf);
      unsubPreloader();
      ro.disconnect();
      document.removeEventListener("click", handleAnchorClick);
      window.removeEventListener("wheel", cancelProgrammaticScroll);
      window.removeEventListener("touchstart", cancelProgrammaticScroll);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", updateNativeScroll);
      gsap.ticker.remove(tick);
      activeLenis = null;
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
      setLenisInstance(null);
      lenis.destroy();
    };
  }, []);

  return (
    <LenisContext.Provider value={lenisInstance}>
      {children}
    </LenisContext.Provider>
  );
}
