import { create } from "zustand";

export type QualityTier = "high" | "medium";
export type HeaderSurface = "bone" | "obsidian" | "stone";
export type ActiveNavSection = "home" | "work" | "record" | "contact";

interface SceneState {
  activeStudySlug: string;
  activeNavSection: ActiveNavSection;
  polarity: "light" | "dark";
  headerSurface: HeaderSurface;
  qualityTier: QualityTier;
  reducedMotion: boolean;
  fontsReady: boolean;
  sceneReady: boolean;
  introRevealed: boolean;
  preloaderDone: boolean;
  resumeOpen: boolean;
  setActiveStudySlug: (slug: string) => void;
  setActiveNavSection: (section: ActiveNavSection) => void;
  setPolarity: (polarity: "light" | "dark") => void;
  setHeaderSurface: (surface: HeaderSurface) => void;
  setQualityTier: (tier: QualityTier) => void;
  setReducedMotion: (reduced: boolean) => void;
  setFontsReady: (ready: boolean) => void;
  setSceneReady: (ready: boolean) => void;
  setIntroRevealed: (revealed: boolean) => void;
  setPreloaderDone: (done: boolean) => void;
  setResumeOpen: (open: boolean) => void;
}

export const useSceneStore = create<SceneState>((set) => ({
  activeStudySlug: "threat-intel-platform",
  activeNavSection: "home",
  polarity: "light",
  headerSurface: "bone",
  qualityTier: "high",
  reducedMotion: false,
  fontsReady: false,
  sceneReady: false,
  introRevealed: false,
  preloaderDone: false,
  resumeOpen: false,
  setActiveStudySlug: (activeStudySlug) => set({ activeStudySlug }),
  setActiveNavSection: (activeNavSection) => set({ activeNavSection }),
  setPolarity: (polarity) => set({ polarity }),
  setHeaderSurface: (headerSurface) => set({ headerSurface }),
  setQualityTier: (qualityTier) => set({ qualityTier }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setFontsReady: (fontsReady) => set({ fontsReady }),
  setSceneReady: (sceneReady) => set({ sceneReady }),
  setIntroRevealed: (introRevealed) => set({ introRevealed }),
  setPreloaderDone: (preloaderDone) => set({ preloaderDone }),
  setResumeOpen: (resumeOpen) => set({ resumeOpen }),
}));

/**
 * Mutable animation refs read directly inside R3F useFrame
 * so 60-120fps scroll, pointer, and mechanical pulse values never trigger React re-renders.
 */
export const sceneMotionRefs = {
  scrollProgress: 0,
  scrollVelocity: 0,
  pointerX: 0,
  pointerY: 0,
  dragOrbitX: 0,
  dragOrbitY: 0,
  isDragging: false,
  pulseImpulse: 0,
  contactHover: false,
  /** Scroll progress bounds (0..1) of key sections measured dynamically on layout/resize */
  sectionBounds: {
    plungeStart: 0.16,
    plungeEnd: 0.56,
    workStart: 0.56,
    recordStart: 0.82,
  },
  /** Screen-safe X bias target (-1 left, 0 center, +1 right) driven by active plunge item */
  plungeAvoidBiasX: 1,
  /** 0 when in hero/plunge, smoothly approaches 1 inside Case Studies & Record */
  parkFactor: 0,
};
