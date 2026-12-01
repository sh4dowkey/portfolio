"use client";

import { useEffect, useRef, useState } from "react";
import { useSchematicReveal } from "./useSchematicReveal";
import gsap from "gsap";
import { useSceneStore } from "@/store/useSceneStore";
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

export function PwndbgSubcommandVisual() {
  const rootRef = useRef<HTMLDivElement>(null);
  useSchematicReveal(rootRef);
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
    <div ref={rootRef} className="bg-[#101012] p-5 sm:p-7">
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

