# Portfolio

Interactive 3D engineering and security portfolio built with Next.js App Router, React Three Fiber / Three.js, GSAP, Lenis, and Zustand.

## Architecture

- **Next.js App Router (`src/app/`)**: Static/SSG primary experience (`/`), individual case study routes (`/work/[slug]`), custom error/loading boundaries (`not-found.tsx`, `error.tsx`, `global-error.tsx`, `loading.tsx`), and metadata endpoints (`sitemap.ts`, `robots.ts`, `manifest.ts`, `opengraph-image.tsx`).
- **3D WebGL Stage (`src/components/canvas/`)**:
  - `SceneCanvas.tsx` manages the fixed `<Canvas>`, environment lightformers, `IntersectionObserver` / tab-visibility `frameloop` pausing, `dpr` capping (`[1, 1.5]`), and `prefers-reduced-motion` detection.
  - `OpticalInstrument.tsx` composes the cantilevered crystal-glass, obsidian, and brushed titanium instrument alongside modular builders (`instrumentGeometry.ts`, `instrumentMaterials.ts`, `useInstrumentMotion.ts`).
- **Scroll Choreography & UI Stages (`src/components/stages/`, `src/components/layout/`)**:
  - `SmoothScrollProvider.tsx` runs a unified Lenis + GSAP `ScrollTrigger` ticker loop (falling back to native scrolling under `prefers-reduced-motion: reduce)`).
  - `Preloader.tsx` plays the `LOADING` outline fill on first session entry (`sessionStorage`-gated) with an immediate keyboard-accessible Skip control.
  - `ProjectVisuals.tsx` dynamically lazy-loads per-project interactive schematics (`ThreatPipelineVisual`, `PwndbgSubcommandVisual`, `CrawlxConcurrencyVisual`, `AdTopologyVisual`, `SecureSuitePipelineVisual`, `CliCrawlerPipelineVisual`).
  - `ResumeModal.tsx` lazy-loads `pdfjs-dist` (`public/pdf.worker.min.mjs`) only when opened on desktop, with a native PDF open/download fallback on mobile (`< 768px`).
- **Scene State (`src/store/useSceneStore.ts`)**: Zustand store for UI state (`preloaderDone`, `activeStudySlug`, `activeNavSection`, `headerSurface`, `resumeOpen`, `qualityTier`, `reducedMotion`) paired with non-reactive `sceneMotionRefs` read directly inside `useFrame`.

## Directory Layout

```text
public/
  evidence/           Optimized .webp commit, CLI, and lab verification assets
  pdf.worker.min.mjs  PDF.js worker (lazy-loaded by ResumeModal on desktop)
  resume.pdf          Static resume PDF
src/
  app/                App Router pages, metadata routes, and global styles
  components/
    canvas/           Three.js scene, geometry/material builders, motion hooks
    layout/           Preloader, MinimalNav, SmoothScrollProvider, ResumeModal
    stages/           OpeningStage, SpatialPlungeStage, CaseStudyStage, RecordAndContactStage
    ui/               MagneticLink
    visuals/          Code-split per-project interactive schematics
  data/               Portfolio case studies, experience, credentials, and links
  store/              Zustand store and frame-loop motion refs
```

## Local Development

```bash
npm install
npm run dev
```

## Production Verification

```bash
npm run lint
npm run build
npm run start
```
