"use client";

import dynamic from "next/dynamic";
import { Preloader } from "@/components/layout/Preloader";
import { MinimalNav } from "@/components/layout/MinimalNav";
import { OpeningStage } from "@/components/stages/OpeningStage";
import { SpatialPlungeStage } from "@/components/stages/SpatialPlungeStage";
import { CaseStudyStage } from "@/components/stages/CaseStudyStage";
import { RecordAndContactStage } from "@/components/stages/RecordAndContactStage";

const SceneCanvas = dynamic(
  () => import("@/components/canvas/SceneCanvas").then((m) => m.SceneCanvas),
  { ssr: false }
);

export function ExperienceShell() {
  return (
    <>
      <Preloader />
      <SceneCanvas />
      <MinimalNav />
      <main id="main-content" className="relative z-20 pointer-events-none">
        <OpeningStage />
        <SpatialPlungeStage />
        <CaseStudyStage />
        <RecordAndContactStage />
      </main>
    </>
  );
}
