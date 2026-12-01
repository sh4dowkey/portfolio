"use client";

import dynamic from "next/dynamic";
import { type CaseStudySlug } from "@/data/portfolio";
import { useSceneStore } from "@/store/useSceneStore";

function VisualSkeleton() {
  return (
    <div
      className="flex min-h-[360px] items-center justify-center bg-[#101012] p-6 font-mono text-[10px] tracking-[0.16em] uppercase text-[#9BA0AA]"
      aria-busy="true"
    >
      LOADING SCHEMATIC...
    </div>
  );
}

const ThreatPipelineVisual = dynamic(
  () =>
    import("./ThreatPipelineVisual").then((m) => m.ThreatPipelineVisual),
  { ssr: false, loading: () => <VisualSkeleton /> }
);

const PwndbgSubcommandVisual = dynamic(
  () =>
    import("./PwndbgSubcommandVisual").then((m) => m.PwndbgSubcommandVisual),
  { ssr: false, loading: () => <VisualSkeleton /> }
);

const CrawlxConcurrencyVisual = dynamic(
  () =>
    import("./CrawlxConcurrencyVisual").then((m) => m.CrawlxConcurrencyVisual),
  { ssr: false, loading: () => <VisualSkeleton /> }
);

const AdTopologyVisual = dynamic(
  () => import("./AdTopologyVisual").then((m) => m.AdTopologyVisual),
  { ssr: false, loading: () => <VisualSkeleton /> }
);

const SecureSuitePipelineVisual = dynamic(
  () =>
    import("./SecureSuitePipelineVisual").then(
      (m) => m.SecureSuitePipelineVisual
    ),
  { ssr: false, loading: () => <VisualSkeleton /> }
);

const CliCrawlerPipelineVisual = dynamic(
  () =>
    import("./CliCrawlerPipelineVisual").then(
      (m) => m.CliCrawlerPipelineVisual
    ),
  { ssr: false, loading: () => <VisualSkeleton /> }
);

/* -------------------------------------------------------------------------- */
/* UNIFIED PROJECT SCHEMATIC STAGE WITH RADIAL SPOTLIGHT                      */
/* -------------------------------------------------------------------------- */
export function ProjectVisualStage({ slug }: { slug: CaseStudySlug }) {
  const reducedMotion = useSceneStore((s) => s.reducedMotion);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty("--spot-x", `${x.toFixed(1)}px`);
    e.currentTarget.style.setProperty("--spot-y", `${y.toFixed(1)}px`);
    e.currentTarget.style.setProperty("--spot-opacity", "1");
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--spot-opacity", "0");
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative min-h-[360px] overflow-hidden border border-white/[0.08] bg-[#101012] transition-colors duration-300 hover:border-white/20"
    >
      {/* Subtle radial cursor-spotlight hover illumination */}
      <div
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
        style={{
          opacity: "var(--spot-opacity, 0)",
          background:
            "radial-gradient(360px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(244, 242, 238, 0.07), rgba(217, 78, 40, 0.06) 42%, transparent 72%)",
        }}
        aria-hidden="true"
      />
      <div className="relative z-10">
        {slug === "threat-intel-platform" && <ThreatPipelineVisual />}
        {slug === "pwndbg-3160" && <PwndbgSubcommandVisual />}
        {slug === "crawlx" && <CrawlxConcurrencyVisual />}
        {slug === "ad-attack-defense-lab" && <AdTopologyVisual />}
        {slug === "securesuite" && <SecureSuitePipelineVisual />}
        {slug === "cli-web-crawler" && <CliCrawlerPipelineVisual />}
      </div>
    </div>
  );
}
