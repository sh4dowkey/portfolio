"use client";

import { useEffect, useRef, useState } from "react";
import { useSchematicReveal } from "./useSchematicReveal";
import gsap from "gsap";
import { useSceneStore } from "@/store/useSceneStore";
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

export function CrawlxConcurrencyVisual() {
  const rootRef = useRef<HTMLDivElement>(null);
  useSchematicReveal(rootRef);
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
    <div ref={rootRef} className="bg-[#101012] p-5 sm:p-7">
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

