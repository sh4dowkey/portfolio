"use client";

import { useEffect, useRef, useState } from "react";
import { useSchematicReveal } from "./useSchematicReveal";
import gsap from "gsap";
import { useSceneStore } from "@/store/useSceneStore";
/* -------------------------------------------------------------------------- */
/* 01. THREAT INTELLIGENCE PLATFORM (TIP) — IMPLEMENTED PIPELINE + ROADMAP   */
/* -------------------------------------------------------------------------- */
const TIP_STAGES = [
  {
    id: "ingest",
    step: "01",
    label: "FastAPI Ingest",
    sub: "/api/alerts/analyze",
    detail:
      "Validates FlowFeatures & optional IOC IPs via Pydantic, persists alert metadata in async PostgreSQL (SQLAlchemy + asyncpg), and dispatches ML + enrichment checks.",
    snippet: `POST /api/alerts/analyze -> AnalyzeRequest { features, source_ip, destination_ip }`,
  },
  {
    id: "ml",
    step: "02",
    label: "IF + XGBoost",
    sub: "25 SHAP features",
    detail:
      "Runs Isolation Forest anomaly scoring alongside a multi-class XGBoost classifier trained on top-25 SHAP-selected CICIDS2017 inputs.",
    snippet: `MLInference -> anomaly_score (IsolationForest) + attack_class (XGBoost)`,
  },
  {
    id: "enrich",
    step: "03",
    label: "VT / AbuseIPDB",
    sub: "Redis rate limit",
    detail:
      "Enriches external IPs against VirusTotal and AbuseIPDB behind a Redis sorted-set sliding rate limiter to prevent API quota exhaustion.",
    snippet: `Redis ZSET Rate Limiter -> concurrent VT + AbuseIPDB reputation lookup`,
  },
  {
    id: "llm",
    step: "04",
    label: "Groq + MITRE",
    sub: "24h Redis cache",
    detail:
      "Generates analyst triage guidance and MITRE ATT&CK tactic/technique mapping via Groq LLM, cached by alert fingerprint for 24 hours in Redis.",
    snippet: `MITREBrief -> tactic_id · technique_id · explanation (Redis TTL 86400s)`,
  },
] as const;

const TIP_ROADMAP_EXTENSIONS = [
  { name: "WebSocket Live Stream", tag: "REAL-TIME FEED" },
  { name: "PCAP Upload", tag: "PACKET INGEST" },
  { name: "YAML Rules", tag: "CUSTOM SIGNATURES" },
  { name: "JWT Auth", tag: "MULTI-TENANT RBAC" },
] as const;

export function ThreatPipelineVisual() {
  const rootRef = useRef<HTMLDivElement>(null);
  useSchematicReveal(rootRef);
  const [activeStage, setActiveStage] =
    useState<(typeof TIP_STAGES)[number]["id"]>("ingest");
  const detailRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useSceneStore((s) => s.reducedMotion);
  const current =
    TIP_STAGES.find((s) => s.id === activeStage) ?? TIP_STAGES[0];

  useEffect(() => {
    if (reducedMotion || !detailRef.current) return;
    gsap.fromTo(
      detailRef.current,
      { opacity: 0, y: 6 },
      { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }
    );
  }, [activeStage, reducedMotion]);

  return (
    <div ref={rootRef} className="bg-[#101012] p-5 sm:p-7">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.16em] uppercase text-[#9BA0AA]">
        <span>IMPLEMENTED INGEST &amp; ENRICHMENT PIPELINE</span>
        <span className="text-[#D94E28]">INTERACTIVE STAGE INSPECTOR</span>
      </div>

      {/* Desktop 4-Node Grid with crisp horizontal SVG pulse connectors */}
      <div className="relative">
        <div
          className="pointer-events-none absolute inset-x-[12%] top-1/2 hidden -translate-y-1/2 lg:block"
          aria-hidden="true"
        >
          <svg viewBox="0 0 600 12" className="h-3 w-full overflow-visible">
            <path
              id="tip-horizontal-bus"
              d="M 0 6 L 600 6"
              fill="none"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1"
            />
            {!reducedMotion && (
              <>
                <circle r="2.5" fill="#D94E28">
                  <animateMotion dur="3.2s" repeatCount="indefinite">
                    <mpath href="#tip-horizontal-bus" />
                  </animateMotion>
                </circle>
                <circle r="2" fill="#F4F2EE" fillOpacity="0.75">
                  <animateMotion dur="3.2s" begin="1.6s" repeatCount="indefinite">
                    <mpath href="#tip-horizontal-bus" />
                  </animateMotion>
                </circle>
              </>
            )}
          </svg>
        </div>

        <div className="relative z-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TIP_STAGES.map((node) => {
            const isSel = node.id === activeStage;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => setActiveStage(node.id)}
                aria-pressed={isSel}
                className={`schematic-node border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 ${
                  isSel
                    ? "border-[#D94E28] bg-[#181619] shadow-[0_0_20px_rgba(217,78,40,0.14)]"
                    : "border-white/[0.11] bg-[#141416] hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase">
                  <span className={isSel ? "text-[#D94E28]" : "text-[#9BA0AA]"}>
                    STAGE {node.step}
                  </span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isSel ? "bg-[#D94E28]" : "bg-white/25"
                    }`}
                  />
                </div>
                <div className="mt-2 text-sm font-semibold text-[#F4F2EE]">
                  {node.label}
                </div>
                <div
                  className={`mt-1 font-mono text-[11px] ${
                    isSel ? "text-[#D94E28]" : "text-[#9BA0AA]"
                  }`}
                >
                  {node.sub}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage Technical Detail Panel */}
      <div
        ref={detailRef}
        className="mt-4 border border-white/[0.08] bg-[#141416] p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-mono text-xs font-medium text-[#F4F2EE]">
            {current.step} · {current.label}
          </span>
          <span className="font-mono text-[11px] text-[#D94E28]">
            {current.sub}
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#C7CBD4] sm:text-sm">
          {current.detail}
        </p>
        <pre className="mt-3 overflow-x-auto border-t border-white/[0.06] pt-2.5 font-mono text-[11px] text-[#9BA0AA]">
          {current.snippet}
        </pre>
      </div>

      {/* Clean full-width dashed Roadmap sub-panel */}
      <div className="mt-4 border border-dashed border-white/[0.14] bg-[#101012] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#9BA0AA]">
            ROADMAP // PLANNED EXTENSIONS (NOT YET BUILT)
          </span>
          <span className="font-mono text-[10px] tracking-[0.1em] uppercase text-[#9BA0AA]/70">
            FUTURE SCOPE
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {TIP_ROADMAP_EXTENSIONS.map((ext) => (
            <div
              key={ext.name}
              className="border border-dashed border-white/[0.12] bg-[#141416]/55 px-3 py-2.5"
            >
              <div className="font-mono text-[9px] tracking-[0.14em] uppercase text-[#9BA0AA]/70">
                {ext.tag}
              </div>
              <div className="mt-1 font-mono text-xs text-[#C7CBD4]">
                {ext.name}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

