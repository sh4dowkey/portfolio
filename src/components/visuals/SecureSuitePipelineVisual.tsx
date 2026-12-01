"use client";

import { useState, useRef } from "react";
import { useSchematicReveal } from "./useSchematicReveal";
import { useSceneStore } from "@/store/useSceneStore";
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

export function SecureSuitePipelineVisual() {
  const rootRef = useRef<HTMLDivElement>(null);
  useSchematicReveal(rootRef);
  const [activeStage, setActiveStage] =
    useState<(typeof SECURESUITE_STAGES)[number]["id"]>("lsb");
  const [showLsb, setShowLsb] = useState(true);
  const reducedMotion = useSceneStore((s) => s.reducedMotion);
  const current =
    SECURESUITE_STAGES.find((s) => s.id === activeStage) ??
    SECURESUITE_STAGES[3];

  return (
    <div ref={rootRef} className="bg-[#101012] p-5 sm:p-7">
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

