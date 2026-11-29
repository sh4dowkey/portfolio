"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { type CaseStudySlug } from "@/data/portfolio";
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

function ThreatPipelineVisual() {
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
    <div className="bg-[#101012] p-5 sm:p-7">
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

/* -------------------------------------------------------------------------- */
/* 02. PWNDBG PR #3160 — COMMAND DISPATCHER ARCHITECTURE DIAGRAM              */
/* -------------------------------------------------------------------------- */
const PWNDBG_ROUTES = [
  {
    id: "add",
    sub: "cymbol add",
    legacy: "cymbol -a <name>",
    signature: "cymbol add <name> [--force]",
    pathY: 36,
    rationale:
      "Separates structure creation from flag permutations and adds explicit --force protection before overwriting an existing loaded C type.",
  },
  {
    id: "remove",
    sub: "cymbol remove",
    legacy: "cymbol -r <name>",
    signature: "cymbol remove <name>",
    pathY: 90,
    rationale:
      "Explicit subcommand verb removes conflicting delete/view boolean option guards inside the top-level parser.",
  },
  {
    id: "load",
    sub: "cymbol load",
    legacy: "cymbol -l <name> / -f <path>",
    signature: "cymbol load <name>  |  cymbol file <path> [--name NAME] [--force]",
    pathY: 144,
    rationale:
      "Routes external header loading cleanly through dedicated argparse handlers with optional --name aliasing.",
  },
  {
    id: "info",
    sub: "cymbol info",
    legacy: "cymbol -s <name> / --show-all",
    signature: "cymbol show <name>  |  cymbol show-all",
    pathY: 198,
    rationale:
      "Splits inspection output cleanly away from mutation options and keeps generated docs/commands/misc/cymbol.md deterministic.",
  },
] as const;

function PwndbgSubcommandVisual() {
  const [selectedId, setSelectedId] =
    useState<(typeof PWNDBG_ROUTES)[number]["id"]>("add");
  const detailRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useSceneStore((s) => s.reducedMotion);
  const current =
    PWNDBG_ROUTES.find((r) => r.id === selectedId) ?? PWNDBG_ROUTES[0];

  useEffect(() => {
    if (reducedMotion || !detailRef.current) return;
    gsap.fromTo(
      detailRef.current,
      { opacity: 0, y: 6 },
      { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }
    );
  }, [selectedId, reducedMotion]);

  return (
    <div className="bg-[#101012] p-5 sm:p-7">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.16em] uppercase">
        <span className="text-[#9BA0AA]">
          COMMAND ARCHITECTURE REFACTOR (PR #3160 · MERGED JULY 2025)
        </span>
        <span className="text-[#D94E28]">CLICK SUBCOMMAND TO TRACE ROUTE</span>
      </div>

      {/* Desktop 3-Stage Command Architecture Schematic */}
      <div className="relative hidden lg:block">
        <svg
          viewBox="0 0 760 232"
          className="h-auto w-full"
          role="img"
          aria-label="Pwndbg cymbol command architecture refactoring diagram"
        >
          {/* Left node: Legacy flat flags */}
          <rect
            x="8"
            y="62"
            width="180"
            height="108"
            fill="#141416"
            stroke="rgba(255,255,255,0.12)"
            strokeDasharray="4 4"
          />
          <text
            x="22"
            y="88"
            fill="#9BA0AA"
            fontSize="9"
            fontFamily="monospace"
          >
            LEGACY OPTIONS (PRE-7d92563)
          </text>
          <text
            x="22"
            y="112"
            fill="#F4F2EE"
            fontSize="12"
            fontWeight="600"
            fontFamily="Inter, sans-serif"
          >
            cymbol flat flags
          </text>
          <text
            x="22"
            y="134"
            fill="#9BA0AA"
            fontSize="10"
            fontFamily="monospace"
          >
            -a · -r · -l · -s
          </text>
          <text
            x="22"
            y="150"
            fill="#9BA0AA"
            fontSize="10"
            fontFamily="monospace"
          >
            -e · -f · --show-all
          </text>

          {/* Left-to-router bridge */}
          <path
            id="pwndbg-in-bridge"
            d="M 188 116 L 266 116"
            fill="none"
            stroke="#D94E28"
            strokeOpacity="0.65"
            strokeWidth="1.5"
          />
          {!reducedMotion && (
            <circle r="2.5" fill="#D94E28">
              <animateMotion dur="1.8s" repeatCount="indefinite">
                <mpath href="#pwndbg-in-bridge" />
              </animateMotion>
            </circle>
          )}

          {/* Middle node: Dispatcher / Subcommand Router */}
          <rect
            x="266"
            y="68"
            width="196"
            height="96"
            fill="#141416"
            stroke="rgba(255,255,255,0.22)"
          />
          <text
            x="282"
            y="94"
            fill="#D94E28"
            fontSize="9"
            fontFamily="monospace"
          >
            PWNDGB // CYMBOL.PY
          </text>
          <text
            x="282"
            y="118"
            fill="#F4F2EE"
            fontSize="12"
            fontWeight="600"
            fontFamily="Inter, sans-serif"
          >
            CommandDispatcher
          </text>
          <text
            x="282"
            y="138"
            fill="#9BA0AA"
            fontSize="10"
            fontFamily="monospace"
          >
            Subcommand Router
          </text>

          {/* Animated fan-out routes + clickable subcommand cards */}
          {PWNDBG_ROUTES.map((route) => {
            const active = route.id === selectedId;
            const pathId = `pwndbg-route-${route.id}`;
            const d = `M 462 116 C 500 116, 510 ${route.pathY}, 554 ${route.pathY}`;
            return (
              <g
                key={route.id}
                onClick={() => setSelectedId(route.id)}
                className="cursor-pointer"
              >
                <path
                  id={pathId}
                  d={d}
                  fill="none"
                  stroke={active ? "#D94E28" : "rgba(255,255,255,0.12)"}
                  strokeWidth={active ? "1.75" : "1"}
                />
                {active && !reducedMotion && (
                  <circle r="2.6" fill="#F4F2EE">
                    <animateMotion dur="1.4s" repeatCount="indefinite">
                      <mpath href={`#${pathId}`} />
                    </animateMotion>
                  </circle>
                )}
                <rect
                  x="554"
                  y={route.pathY - 22}
                  width="198"
                  height="44"
                  fill={active ? "#181619" : "#141416"}
                  stroke={active ? "#D94E28" : "rgba(255,255,255,0.12)"}
                  strokeWidth={active ? "1.4" : "1"}
                />
                <text
                  x="568"
                  y={route.pathY - 3}
                  fill="#F4F2EE"
                  fontSize="12"
                  fontWeight="600"
                  fontFamily="monospace"
                >
                  {route.sub}
                </text>
                <text
                  x="568"
                  y={route.pathY + 13}
                  fill={active ? "#D94E28" : "#9BA0AA"}
                  fontSize="9.5"
                  fontFamily="monospace"
                >
                  replaces {route.legacy}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Mobile / Tablet interactive subcommand buttons */}
      <div className="grid grid-cols-2 gap-2.5 lg:hidden">
        {PWNDBG_ROUTES.map((route) => {
          const active = route.id === selectedId;
          return (
            <button
              key={route.id}
              type="button"
              onClick={() => setSelectedId(route.id)}
              aria-pressed={active}
              className={`schematic-node border p-3 text-left transition-colors ${
                active
                  ? "border-[#D94E28] bg-[#181619]"
                  : "border-white/[0.11] bg-[#141416]"
              }`}
            >
              <div className="font-mono text-xs font-semibold text-[#F4F2EE]">
                {route.sub}
              </div>
              <div className="mt-1 font-mono text-[10px] text-[#9BA0AA]">
                {route.legacy}
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Signature & Rationale Readout */}
      <div
        ref={detailRef}
        className="mt-4 grid grid-cols-1 gap-4 border border-white/[0.08] bg-[#141416] p-4 lg:grid-cols-12"
      >
        <div className="lg:col-span-6">
          <div className="font-mono text-[10px] uppercase text-[#9BA0AA]">
            REFACTORED COMMAND SIGNATURE
          </div>
          <div className="mt-1.5 font-mono text-xs text-[#9BA0AA] line-through">
            {current.legacy}
          </div>
          <div className="mt-1 font-mono text-xs font-medium text-[#D94E28] sm:text-sm">
            {current.signature}
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="font-mono text-[10px] uppercase text-[#9BA0AA]">
            REFACTORING RATIONALE
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#C7CBD4] sm:text-sm">
            {current.rationale}
          </p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 03. CRAWLX — GO WORKER-POOL PIPELINE SCHEMATIC                             */
/* -------------------------------------------------------------------------- */
const CRAWLX_STAGES = [
  {
    id: "seed",
    step: "01",
    label: "Seed URLs",
    sub: "Target CLI Entry",
    detail:
      "Ingests root target URL, recursion depth bound (-d), verbosity flag (-v), and explicit IP opt-in (--allow-ip) into the crawl coordinator.",
  },
  {
    id: "validate",
    step: "02",
    label: "URL & IP Validator",
    sub: "Pre-Flight Gate",
    detail:
      "Runs validateURL() to verify HTTP/HTTPS scheme, enforce same-domain scoping, and block raw IP targets unless --allow-ip is passed.",
  },
  {
    id: "pool",
    step: "03",
    label: "Worker Pool + Limiter",
    sub: "10 Lanes · 100ms Bucket",
    detail:
      "Buffered chan CrawlTask (size 100) feeds 10 concurrent goroutine lanes throttled by golang.org/x/time rate limiter, 20s timeouts, and 3 retry passes.",
  },
  {
    id: "report",
    step: "04",
    label: "Error Reporter",
    sub: "Structured Output",
    detail:
      "Aggregates thread-safe sync.RWMutex visit maps, outputs live discovered links, and groups failures by 4xx, 5xx, and network errors.",
  },
] as const;

function CrawlxConcurrencyVisual() {
  const [activeStageId, setActiveStageId] =
    useState<(typeof CRAWLX_STAGES)[number]["id"]>("pool");
  const [allowIp, setAllowIp] = useState(false);
  const [depth, setDepth] = useState(2);
  const detailRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useSceneStore((s) => s.reducedMotion);
  const currentStage =
    CRAWLX_STAGES.find((s) => s.id === activeStageId) ?? CRAWLX_STAGES[2];

  useEffect(() => {
    if (reducedMotion || !detailRef.current) return;
    gsap.fromTo(
      detailRef.current,
      { opacity: 0, y: 6 },
      { opacity: 1, y: 0, duration: 0.28, ease: "power2.out" }
    );
  }, [activeStageId, reducedMotion]);

  return (
    <div className="bg-[#101012] p-5 sm:p-7">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#9BA0AA]">
          GO WORKER-POOL PIPELINE (INTERNAL/CRAWL/CRAWLER.GO)
        </span>
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => setAllowIp((v) => !v)}
            aria-pressed={allowIp}
            className={`border px-2.5 py-1 transition-colors ${
              allowIp
                ? "border-[#D94E28] bg-[#D94E28] text-white"
                : "border-white/[0.12] bg-[#141416] text-[#9BA0AA] hover:border-white/30"
            }`}
          >
            --allow-ip: {allowIp ? "true" : "false"}
          </button>
          <div className="flex items-center gap-1 border border-white/[0.12] bg-[#141416] px-2.5 py-1 text-[#F4F2EE]">
            <span>--depth:</span>
            {[1, 2, 3].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDepth(d)}
                className={`px-1 transition-colors ${
                  depth === d
                    ? "font-semibold text-[#D94E28]"
                    : "text-[#9BA0AA] hover:text-[#F4F2EE]"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4 Stage Clickable Cards */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {CRAWLX_STAGES.map((stage) => {
          const active = stage.id === activeStageId;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => setActiveStageId(stage.id)}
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

      {/* Parallel Worker-Pool Animated SVG Channels */}
      <div className="mt-4 border border-white/[0.08] bg-[#141416] p-4">
        <svg
          viewBox="0 0 760 184"
          className="w-full"
          role="img"
          aria-label="CrawlX concurrent worker-pool lanes and rate limiter diagram"
        >
          <rect
            x="10"
            y="42"
            width="148"
            height="100"
            fill="#101012"
            stroke="rgba(255,255,255,0.14)"
          />
          <text
            x="22"
            y="68"
            fill="#F4F2EE"
            fontSize="11"
            fontWeight="600"
            fontFamily="Inter, sans-serif"
          >
            Validator Gate
          </text>
          <text x="22" y="90" fill="#9BA0AA" fontSize="10" fontFamily="monospace">
            IP hosts: {allowIp ? "Allowed" : "Blocked"}
          </text>
          <text x="22" y="108" fill="#9BA0AA" fontSize="10" fontFamily="monospace">
            Max depth: {depth}
          </text>
          <text x="22" y="126" fill="#D94E28" fontSize="9.5" fontFamily="monospace">
            chan CrawlTask [100]
          </text>

          <path
            id="crawlx-seed-bus"
            d="M 158 92 L 214 92"
            fill="none"
            stroke="#D94E28"
            strokeWidth="1.4"
          />
          {!reducedMotion && (
            <circle r="2.5" fill="#F4F2EE">
              <animateMotion dur="1.3s" repeatCount="indefinite">
                <mpath href="#crawlx-seed-bus" />
              </animateMotion>
            </circle>
          )}

          {/* Token-Bucket Rate Limiter Box */}
          <rect
            x="214"
            y="50"
            width="134"
            height="84"
            fill="#101012"
            stroke="#D94E28"
            strokeOpacity="0.6"
          />
          <text
            x="226"
            y="78"
            fill="#F4F2EE"
            fontSize="11"
            fontWeight="600"
            fontFamily="Inter, sans-serif"
          >
            Token Limiter
          </text>
          <text x="226" y="98" fill="#9BA0AA" fontSize="9.5" fontFamily="monospace">
            golang.org/x/time
          </text>
          <text x="226" y="116" fill="#D94E28" fontSize="9.5" fontFamily="monospace">
            100ms + 3 retries
          </text>

          {/* 8 Parallel Animated Worker Lanes */}
          {Array.from({ length: 8 }).map((_, i) => {
            const y = 16 + i * 21;
            const loadW = 46 + ((i * 29 + depth * 21) % 88);
            const laneId = `crawlx-lane-${i}`;
            const outId = `crawlx-out-${i}`;
            return (
              <g key={i}>
                <path
                  id={laneId}
                  d={`M 348 92 L 408 ${y + 6}`}
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="1"
                />
                {!reducedMotion && (
                  <circle r="2" fill={i % 2 === 0 ? "#D94E28" : "#F4F2EE"}>
                    <animateMotion
                      dur={`${1.35 + (i % 4) * 0.28}s`}
                      begin={`${i * 0.16}s`}
                      repeatCount="indefinite"
                    >
                      <mpath href={`#${laneId}`} />
                    </animateMotion>
                  </circle>
                )}
                <rect x="408" y={y} width="144" height="12" fill="#101012" />
                <rect
                  x="408"
                  y={y}
                  width={loadW}
                  height="12"
                  fill={i % 2 === 0 ? "#D94E28" : "#4A4E59"}
                  opacity="0.88"
                />
                <path
                  id={outId}
                  d={`M 552 ${y + 6} L 606 92`}
                  fill="none"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="1"
                />
              </g>
            );
          })}

          <rect
            x="606"
            y="42"
            width="144"
            height="100"
            fill="#101012"
            stroke="rgba(255,255,255,0.14)"
          />
          <text
            x="620"
            y="72"
            fill="#F4F2EE"
            fontSize="11"
            fontWeight="600"
            fontFamily="Inter, sans-serif"
          >
            Error Reporter
          </text>
          <text x="620" y="94" fill="#9BA0AA" fontSize="9.5" fontFamily="monospace">
            sync.RWMutex map
          </text>
          <text x="620" y="112" fill="#9BA0AA" fontSize="9.5" fontFamily="monospace">
            4xx · 5xx · Net Err
          </text>
          <text x="620" y="128" fill="#D94E28" fontSize="9.5" fontFamily="monospace">
            Structured Output
          </text>
        </svg>
      </div>

      {/* Selected Stage Inspection */}
      <div
        ref={detailRef}
        className="mt-3 border border-white/[0.08] bg-[#141416] px-4 py-3"
      >
        <div className="font-mono text-xs text-[#F4F2EE]">
          <span className="text-[#D94E28]">STAGE {currentStage.step}{" // "}</span>
          {currentStage.label}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-[#C7CBD4]">
          {currentStage.detail}
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 04. AD ATTACK-DEFENSE LAB ("PROJECT CERBERUS") — 6-VM TOPOLOGY             */
/* -------------------------------------------------------------------------- */
const CERBERUS_VMS = [
  {
    id: "dc01",
    name: "DC01",
    ip: "192.168.56.10",
    role: "Domain Controller & DNS",
    built: true,
    telemetryNote:
      "Ships Event IDs 4769 (TGS Kerberoast) & 4624/4625 logons via Sysmon + Winlogbeat to SIEM01.",
    attackNote:
      "Exposes Kerberoastable SPNs (svc_mssql, svc_webapp) and triggers honey-account svc_admin_backup.",
    summary:
      "Domain Controller for cerberus.local (built & verified AD DS/DNS baseline); holds SPNs svc_mssql & svc_webapp plus honey-account svc_admin_backup.",
  },
  {
    id: "ca01",
    name: "CA01",
    ip: "192.168.56.11",
    role: "Enterprise CA + ESC1 Honeypot",
    built: false,
    telemetryNote:
      "Certiception + TameMyCerts emit Event ID 4886 alerts when CERBERUS_WebServer_ESC1 is requested.",
    attackNote:
      "Detects AD CS ESC1 certificate template abuse when KALI enumerates vulnerable enrollment rights.",
    summary:
      "Planned/in-progress Enterprise Certificate Authority configured with Certiception & TameMyCerts ESC1 honeypot template CERBERUS_WebServer_ESC1.",
  },
  {
    id: "srv01",
    name: "SRV01",
    ip: "192.168.56.20",
    role: "Member Server + SACL Decoy",
    built: false,
    telemetryNote:
      "Monitors Confidential_Salaries_2024.xlsx via SACL auditing, generating Event ID 4663 on read/access.",
    attackNote:
      "Target for PsExec lateral movement from WS01 and decoy SMB share enumeration.",
    summary:
      "Planned/in-progress Windows member server hosting monitored SMB SACL decoy file Confidential_Salaries_2024.xlsx.",
  },
  {
    id: "ws01",
    name: "WS01",
    ip: "192.168.56.101",
    role: "Domain-Joined Workstation",
    built: true,
    telemetryNote:
      "Forwards Sysmon process creation, network connections, and Event ID 4624 logon records to SIEM01.",
    attackNote:
      "Initial victim foothold host targeted for credential harvesting and PsExec pivoting.",
    summary:
      "Built & verified Windows 10 domain-joined client baseline inside cerberus.local.",
  },
  {
    id: "siem01",
    name: "SIEM01",
    ip: "192.168.56.50",
    role: "Ubuntu Elastic Stack / Kibana",
    built: false,
    telemetryNote:
      "Ingests Winlogbeat + Sysmon streams (4886, 4769, 4625, 4663, 4624) and evaluates Sigma rules.",
    attackNote:
      "Correlates noisy BloodHound, Kerberoasting, PsExec, and ESC1 abuse signatures in real time.",
    summary:
      "Planned/in-progress Ubuntu Elastic Stack + Kibana collector running Sigma detection rules across Windows event telemetry.",
  },
  {
    id: "kali",
    name: "KALI",
    ip: "Attacker VM (.56.x)",
    role: "Red-Team Simulation Runner",
    built: false,
    telemetryNote:
      "No agent telemetry installed; activity is surfaced solely through target host logs & SIEM rules.",
    attackNote:
      "Executes BloodHound Recon -> Kerberoasting -> PsExec Lateral Movement -> AD CS ESC1 Honeypot Trigger.",
    summary:
      "Planned attacker workstation executing scripted AD attack emulation steps against cerberus.local.",
  },
] as const;

const TELEMETRY_EVENTS = [
  "Event 4886 · AD CS Request",
  "Event 4769 · Kerberos TGS",
  "Event 4625 · Failed Logon",
  "Event 4663 · SACL Decoy Hit",
  "Event 4624 · Lateral Logon",
] as const;

const KILL_CHAIN_STEPS = [
  "01 BloodHound Recon",
  "02 Kerberoasting SPNs",
  "03 PsExec Lateral Move",
  "04 AD CS ESC1 Trap",
] as const;

function AdTopologyVisual() {
  const [mode, setMode] = useState<"defense" | "attack">("defense");
  const [selectedId, setSelectedId] =
    useState<(typeof CERBERUS_VMS)[number]["id"]>("dc01");
  const detailRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useSceneStore((s) => s.reducedMotion);
  const current =
    CERBERUS_VMS.find((n) => n.id === selectedId) ?? CERBERUS_VMS[0];

  useEffect(() => {
    if (reducedMotion || !detailRef.current) return;
    gsap.fromTo(
      detailRef.current,
      { opacity: 0, y: 6 },
      { opacity: 1, y: 0, duration: 0.28, ease: "power2.out" }
    );
  }, [selectedId, mode, reducedMotion]);

  return (
    <div className="bg-[#101012] p-5 sm:p-7">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#9BA0AA]">
            PROJECT CERBERUS // CERBERUS.LOCAL (192.168.56.0/24)
          </div>
          <div className="mt-1 font-mono text-[10px] uppercase text-[#9BA0AA]/75">
            SOLID BORDER = BUILT BASELINE · DASHED BORDER = PLANNED / IN-PROGRESS
          </div>
        </div>

        {/* Interactive Mode Toggle */}
        <div
          role="group"
          aria-label="Topology visualization mode"
          className="inline-flex border border-white/[0.12] bg-[#141416] p-0.5 font-mono text-[10px]"
        >
          <button
            type="button"
            onClick={() => setMode("defense")}
            aria-pressed={mode === "defense"}
            className={`px-3 py-1.5 tracking-[0.08em] uppercase transition-colors ${
              mode === "defense"
                ? "bg-[#4F7DF0] text-white"
                : "text-[#9BA0AA] hover:text-[#F4F2EE]"
            }`}
          >
            DEFENSE &amp; TELEMETRY FLOW
          </button>
          <button
            type="button"
            onClick={() => setMode("attack")}
            aria-pressed={mode === "attack"}
            className={`px-3 py-1.5 tracking-[0.08em] uppercase transition-colors ${
              mode === "attack"
                ? "bg-[#D94E28] text-white"
                : "text-[#9BA0AA] hover:text-[#F4F2EE]"
            }`}
          >
            EMULATED KILL CHAIN
          </button>
        </div>
      </div>

      {/* Animated SVG Flow Bus for Active Mode */}
      <div className="mb-4 border border-white/[0.08] bg-[#141416] px-4 py-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase">
          <span
            className={mode === "defense" ? "text-[#4F7DF0]" : "text-[#D94E28]"}
          >
            {mode === "defense"
              ? "SYSMON + WINLOGBEAT -> SIEM01 + SIGMA DETECTION TRIGGERS"
              : "KALI RED-TEAM EXECUTION PATH ACROSS CERBERUS.LOCAL"}
          </span>
          <span className="text-[#9BA0AA]">
            {mode === "defense" ? "BLUE TEAM PIPELINE" : "RED TEAM SEQUENCE"}
          </span>
        </div>

        <svg viewBox="0 0 720 14" className="mb-2.5 h-3.5 w-full" aria-hidden="true">
          <path
            id="cerberus-mode-bus"
            d="M 8 7 L 712 7"
            fill="none"
            stroke={mode === "defense" ? "#4F7DF0" : "#D94E28"}
            strokeOpacity="0.4"
            strokeWidth="1.2"
          />
          {!reducedMotion && (
            <circle
              r="2.8"
              fill={mode === "defense" ? "#4F7DF0" : "#D94E28"}
            >
              <animateMotion dur="2.8s" repeatCount="indefinite">
                <mpath href="#cerberus-mode-bus" />
              </animateMotion>
            </circle>
          )}
        </svg>

        <div className="flex flex-wrap gap-2">
          {(mode === "defense" ? TELEMETRY_EVENTS : KILL_CHAIN_STEPS).map(
            (chip) => (
              <span
                key={chip}
                className={`border px-2.5 py-1 font-mono text-[10px] ${
                  mode === "defense"
                    ? "border-[#4F7DF0]/35 bg-[#101012] text-[#C7CBD4]"
                    : "border-[#D94E28]/40 bg-[#101012] text-[#F4F2EE]"
                }`}
              >
                {chip}
              </span>
            )
          )}
        </div>
      </div>

      {/* 6-VM Topology Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CERBERUS_VMS.map((vm) => {
          const active = vm.id === selectedId;
          const accentColor =
            mode === "defense" ? "border-[#4F7DF0]" : "border-[#D94E28]";
          return (
            <button
              key={vm.id}
              type="button"
              onClick={() => setSelectedId(vm.id)}
              aria-pressed={active}
              className={`schematic-node p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 ${
                vm.built
                  ? active
                    ? `border-2 ${accentColor} bg-[#181619]`
                    : "border border-white/25 bg-[#141416] hover:border-white/45"
                  : active
                    ? `border-2 border-dashed ${accentColor} bg-[#181619]`
                    : "border border-dashed border-white/[0.15] bg-[#141416]/75 hover:border-white/30"
              }`}
            >
              <div className="flex items-center justify-between font-mono text-[9.5px] tracking-[0.12em] uppercase">
                <span className={vm.built ? "text-[#4F7DF0]" : "text-[#9BA0AA]"}>
                  {vm.built ? "BUILT" : "PLANNED / IN-PROGRESS"}
                </span>
                <span className="text-[#9BA0AA]">{vm.ip}</span>
              </div>
              <div className="mt-2 text-sm font-semibold text-[#F4F2EE]">
                {vm.name}
              </div>
              <div className="mt-1 font-mono text-[11px] text-[#9BA0AA]">
                {vm.role}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected VM Inspector */}
      <div
        ref={detailRef}
        className="mt-4 border border-white/[0.08] bg-[#141416] p-4"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-xs">
          <span className="font-semibold text-[#F4F2EE]">
            {current.name} ({current.ip}) — {current.role}
          </span>
          <span className={current.built ? "text-[#4F7DF0]" : "text-[#D94E28]"}>
            {current.built ? "IMPLEMENTED IN REPO" : "PLANNED / IN-PROGRESS"}
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-[#C7CBD4]">
          {current.summary}
        </p>
        <p className="mt-2 border-t border-white/[0.06] pt-2 font-mono text-[11px] text-[#9BA0AA]">
          <strong className="text-[#F4F2EE]">
            {mode === "defense" ? "Telemetry Rule: " : "Attack Path: "}
          </strong>
          {mode === "defense" ? current.telemetryNote : current.attackNote}
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 05. SECURESUITE — COMPACT 4-STAGE CRYPTO + LSB STEGANOGRAPHY PIPELINE       */
/* -------------------------------------------------------------------------- */
const SECURESUITE_STAGES = [
  {
    id: "input",
    step: "01",
    label: "Plaintext Input",
    sub: "UTF-8 Byte Buffer",
    detail:
      "Accepts arbitrary secret payloads in the modular GUI/core handler, validating UTF-8 encoding and computing byte length markers prior to encryption.",
  },
  {
    id: "kdf",
    step: "02",
    label: "PBKDF2 Key Derivation",
    sub: "100,000 Iterations",
    detail:
      "Stretches user passphrase with a cryptographic salt via SHA-256 PBKDF2 (100,000 iterations) to derive a hardened 256-bit key.",
  },
  {
    id: "aes",
    step: "03",
    label: "AES-256 Encryption",
    sub: "Ciphertext Generation",
    detail:
      "Encrypts payload bytes symmetrically with AES-256 before embedding so hidden pixel bits remain unreadable without the passphrase.",
  },
  {
    id: "lsb",
    step: "04",
    label: "RGB LSB Steganography",
    sub: "Bit-0 Pixel Embed",
    detail:
      "Uses OpenCV pixel manipulation to replace bit 0 (Least Significant Bit) sequentially across lossless image RGB channels.",
  },
] as const;

function SecureSuitePipelineVisual() {
  const [activeStage, setActiveStage] =
    useState<(typeof SECURESUITE_STAGES)[number]["id"]>("lsb");
  const [showLsb, setShowLsb] = useState(true);
  const reducedMotion = useSceneStore((s) => s.reducedMotion);
  const current =
    SECURESUITE_STAGES.find((s) => s.id === activeStage) ??
    SECURESUITE_STAGES[3];

  return (
    <div className="bg-[#101012] p-5 sm:p-7">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#9BA0AA]">
          SECURESUITE // AES-256 + LSB STEGANOGRAPHY PIPELINE
        </span>
        <button
          type="button"
          onClick={() => setShowLsb((v) => !v)}
          aria-pressed={showLsb}
          className="border border-white/[0.12] bg-[#141416] px-2.5 py-1 font-mono text-[10px] uppercase text-[#F4F2EE] transition-colors hover:border-[#D94E28]"
        >
          {showLsb ? "Preview: LSB Bit 0 Active" : "Preview: Full Byte"}
        </button>
      </div>

      {/* Animated connector bus behind 4 stages */}
      <div className="relative">
        <div
          className="pointer-events-none absolute inset-x-[12%] top-1/2 hidden -translate-y-1/2 lg:block"
          aria-hidden="true"
        >
          <svg viewBox="0 0 600 12" className="h-3 w-full">
            <path
              id="securesuite-bus"
              d="M 0 6 L 600 6"
              fill="none"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1"
            />
            {!reducedMotion && (
              <circle r="2.4" fill="#D94E28">
                <animateMotion dur="3s" repeatCount="indefinite">
                  <mpath href="#securesuite-bus" />
                </animateMotion>
              </circle>
            )}
          </svg>
        </div>

        <div className="relative z-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SECURESUITE_STAGES.map((stage) => {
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

      {/* Stage detail + interactive LSB bit plane visualizer */}
      <div className="mt-4 grid grid-cols-1 gap-4 border border-white/[0.08] bg-[#141416] p-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="font-mono text-xs text-[#F4F2EE]">
            <span className="text-[#D94E28]">STAGE {current.step} · </span>
            {current.label}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#C7CBD4]">
            {current.detail}
          </p>
        </div>
        <div className="lg:col-span-5">
          <div className="font-mono text-[10px] uppercase text-[#9BA0AA]">
            PIXEL CHANNEL BYTE [BITS 7 → 0]
          </div>
          <div className="mt-2 flex items-center gap-1 font-mono text-xs">
            {["1", "0", "1", "1", "0", "1", "0"].map((b, idx) => (
              <span
                key={idx}
                className="flex h-7 w-6 items-center justify-center border border-white/[0.08] bg-[#101012] text-[#9BA0AA]"
              >
                {b}
              </span>
            ))}
            <span
              className={`flex h-7 w-6 items-center justify-center border font-bold transition-colors ${
                showLsb
                  ? "border-[#D94E28] bg-[#D94E28] text-white"
                  : "border-white/15 bg-[#101012] text-[#F4F2EE]"
              }`}
              title="LSB bit carrying encrypted payload"
            >
              1
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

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

function CliCrawlerPipelineVisual() {
  const [activeStage, setActiveStage] =
    useState<(typeof CLI_CRAWLER_STAGES)[number]["id"]>("robots");
  const reducedMotion = useSceneStore((s) => s.reducedMotion);
  const current =
    CLI_CRAWLER_STAGES.find((s) => s.id === activeStage) ??
    CLI_CRAWLER_STAGES[0];

  return (
    <div className="bg-[#101012] p-5 sm:p-7">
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

/* -------------------------------------------------------------------------- */
/* UNIFIED PROJECT SCHEMATIC STAGE WITH RADIAL SPOTLIGHT + STAGGER REVEAL     */
/* -------------------------------------------------------------------------- */
export function ProjectVisualStage({ slug }: { slug: CaseStudySlug }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useSceneStore((s) => s.reducedMotion);

  useEffect(() => {
    if (reducedMotion || !wrapRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".schematic-node",
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          stagger: 0.045,
          ease: "power3.out",
        }
      );
    }, wrapRef);
    return () => ctx.revert();
  }, [slug, reducedMotion]);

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
      ref={wrapRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative overflow-hidden border border-white/[0.08] bg-[#101012] transition-colors duration-300 hover:border-white/20"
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
