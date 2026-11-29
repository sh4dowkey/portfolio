"use client";

import { useEffect } from "react";
import { MinimalNav } from "@/components/layout/MinimalNav";
import { MagneticLink } from "@/components/ui/MagneticLink";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log unexpected runtime errors without exposing internal traces in UI
    console.error(error);
  }, [error]);

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#0A0A0B] text-[#F4F2EE]">
      <div
        className="pointer-events-none fixed inset-5 z-[1] border border-white/[0.06] sm:inset-8"
        aria-hidden="true"
      />
      <MinimalNav forceDark />

      <main
        id="main-content"
        className="relative z-10 mx-auto flex w-full max-w-[960px] flex-1 flex-col items-center justify-center px-6 py-24 text-center"
      >
        <p className="font-mono text-xs tracking-[0.22em] uppercase text-[#C85A32]">
          500 {"//"} RUNTIME INTERRUPTION
        </p>

        <div className="mt-6 h-px w-24 animate-pulse bg-[#C85A32]/70" aria-hidden="true" />

        <h1
          className="mt-6 text-4xl font-bold tracking-[-0.04em] sm:text-6xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Interrupted.
        </h1>

        <p className="mt-4 max-w-[44ch] text-sm leading-relaxed text-[#9BA0AA] sm:text-base">
          An unexpected runtime interruption occurred while rendering this view.
          You can retry the operation or return to the main index.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => reset()}
            className="group relative border border-white/15 bg-[#121316] px-6 py-3 font-mono text-xs tracking-[0.16em] uppercase text-[#F4F2EE] transition-colors hover:border-[#C85A32] hover:text-[#C85A32]"
          >
            RETRY
            <span
              className="pointer-events-none absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-[#C85A32] transition-transform duration-300 group-hover:scale-x-100"
              aria-hidden="true"
            />
          </button>

          <MagneticLink
            href="/"
            className="px-4 py-3 font-mono text-xs tracking-[0.16em] uppercase text-[#9BA0AA] transition-colors hover:text-[#F4F2EE]"
          >
            RETURN TO INDEX →
          </MagneticLink>
        </div>
      </main>
    </div>
  );
}
