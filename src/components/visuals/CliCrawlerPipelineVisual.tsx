"use client";

import { useState, useRef } from "react";
import { useSchematicReveal } from "./useSchematicReveal";
import { useSceneStore } from "@/store/useSceneStore";
/* -------------------------------------------------------------------------- */
/* 06. CLI WEB CRAWLER — 4-STAGE PYTHON CRAWL & MULTI-FORMAT EXPORT PIPELINE  */
/* -------------------------------------------------------------------------- */
const CLI_CRAWLER_STAGES = [
  {
    id: "robots",
    step: "01",
    label: "robots.txt Parser",
    sub: "Disallow / Crawl-Delay",
    detail:
      "Fetches and evaluates target robots.txt rules before queueing links so automated discovery respects Disallow paths and crawl pacing.",
  },
  {
    id: "limiter",
    step: "02",
    label: "Depth & Page Limiter",
    sub: "Scope Guardrails",
    detail:
      "Enforces configurable recursion depth and max total page budgets across normalized URLs to guarantee bounded execution.",
  },
  {
    id: "matcher",
    step: "03",
    label: "Keyword Matcher",
    sub: "Content Filtering",
    detail:
      "Parses HTML text and page titles, filtering matching documents and recording matched keyword positions alongside link metadata.",
  },
  {
    id: "export",
    step: "04",
    label: "TXT / JSON / CSV / Sitemap",
    sub: "Structured Serializers",
    detail:
      "Exports discovered link graphs and keyword matches into clean plain TXT, structured JSON, tabular CSV, or standard XML Sitemap output.",
  },
] as const;

export function CliCrawlerPipelineVisual() {
  const rootRef = useRef<HTMLDivElement>(null);
  useSchematicReveal(rootRef);
  const [activeStage, setActiveStage] =
    useState<(typeof CLI_CRAWLER_STAGES)[number]["id"]>("robots");
  const reducedMotion = useSceneStore((s) => s.reducedMotion);
  const current =
    CLI_CRAWLER_STAGES.find((s) => s.id === activeStage) ??
    CLI_CRAWLER_STAGES[0];

  return (
    <div ref={rootRef} className="bg-[#101012] p-5 sm:p-7">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.16em] uppercase text-[#9BA0AA]">
        <span>CLI WEB CRAWLER // ROBOTS.TXT &amp; EXPORT PIPELINE</span>
        <span className="text-[#D94E28]">4-STAGE WORKFLOW</span>
      </div>

      <div className="relative">
        <div
          className="pointer-events-none absolute inset-x-[12%] top-1/2 hidden -translate-y-1/2 lg:block"
          aria-hidden="true"
        >
          <svg viewBox="0 0 600 12" className="h-3 w-full">
            <path
              id="clicrawler-bus"
              d="M 0 6 L 600 6"
              fill="none"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1"
            />
            {!reducedMotion && (
              <circle r="2.4" fill="#D94E28">
                <animateMotion dur="3.1s" repeatCount="indefinite">
                  <mpath href="#clicrawler-bus" />
                </animateMotion>
              </circle>
            )}
          </svg>
        </div>

        <div className="relative z-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CLI_CRAWLER_STAGES.map((stage) => {
            const active = stage.id === activeStage;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveStage(stage.id)}
                aria-pressed={active}
                className={`schematic-node border p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 ${
                  active
                    ? "border-[#D94E28] bg-[#181619]"
                    : "border-white/[0.11] bg-[#141416] hover:border-white/25"
                }`}
              >
                <div className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#9BA0AA]">
                  STAGE {stage.step}
                </div>
                <div className="mt-1.5 text-sm font-semibold text-[#F4F2EE]">
                  {stage.label}
                </div>
                <div
                  className={`mt-1 font-mono text-[11px] ${
                    active ? "text-[#D94E28]" : "text-[#9BA0AA]"
                  }`}
                >
                  {stage.sub}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 border border-white/[0.08] bg-[#141416] p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-xs">
          <span className="font-semibold text-[#F4F2EE]">
            {current.step} · {current.label}
          </span>
          <span className="text-[#D94E28]">{current.sub}</span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-[#C7CBD4]">
          {current.detail}
        </p>
      </div>
    </div>
  );
}

