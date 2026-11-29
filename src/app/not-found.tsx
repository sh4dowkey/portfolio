"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { MinimalNav } from "@/components/layout/MinimalNav";
import { MagneticLink } from "@/components/ui/MagneticLink";

const NotFoundBackdrop = dynamic(
  () =>
    import("@/components/canvas/NotFoundBackdrop").then(
      (m) => m.NotFoundBackdrop
    ),
  { ssr: false }
);

export default function NotFound() {
  const containerRef = useRef<HTMLDivElement>(null);
  const hero404Ref = useRef<HTMLHeadingElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const mqReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (mqReduced || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".nf-mask-line",
        { yPercent: 105 },
        {
          yPercent: 0,
          duration: 0.9,
          stagger: 0.09,
          ease: "power4.out",
        }
      );
      gsap.fromTo(
        ".nf-fade",
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.08,
          delay: 0.18,
          ease: "power3.out",
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    pointerRef.current.x = nx;
    pointerRef.current.y = ny;

    e.currentTarget.style.setProperty("--mx", `${e.clientX}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY}px`);

    if (hero404Ref.current) {
      hero404Ref.current.style.transform = `perspective(900px) rotateX(${(ny * 6).toFixed(2)}deg) rotateY(${(nx * 8).toFixed(2)}deg) translate3d(${(nx * 10).toFixed(1)}px, ${(-ny * 8).toFixed(1)}px, 0)`;
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      className="relative flex min-h-screen flex-col overflow-hidden bg-[#0A0A0B] text-[#F4F2EE]"
    >
      <NotFoundBackdrop pointerRef={pointerRef} />

      {/* Cursor-tracking radial spotlight */}
      <div
        className="pointer-events-none fixed inset-0 z-[1]"
        style={{
          background:
            "radial-gradient(520px circle at var(--mx, 50%) var(--my, 50%), rgba(200, 90, 50, 0.08), transparent 70%)",
        }}
        aria-hidden="true"
      />

      {/* Architectural corner hairlines */}
      <div
        className="pointer-events-none fixed inset-5 z-[2] border border-white/[0.06] sm:inset-8"
        aria-hidden="true"
      >
        <span className="absolute -top-px -left-px h-3 w-3 border-t border-l border-[#C85A32]/70" />
        <span className="absolute -top-px -right-px h-3 w-3 border-t border-r border-[#C85A32]/70" />
        <span className="absolute -bottom-px -left-px h-3 w-3 border-b border-l border-[#C85A32]/70" />
        <span className="absolute -right-px -bottom-px h-3 w-3 border-r border-b border-[#C85A32]/70" />
      </div>

      <MinimalNav forceDark />

      <main
        id="main-content"
        className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-1 flex-col items-center justify-center px-6 py-24 text-center"
      >
        <div className="overflow-hidden py-1">
          <p className="nf-mask-line font-mono text-xs tracking-[0.22em] uppercase text-[#C85A32]">
            404 {"//"} ROUTE UNRESOLVED
          </p>
        </div>

        <div className="mt-4 overflow-hidden">
          <h1
            ref={hero404Ref}
            className="nf-mask-line select-none font-bold tracking-[-0.05em] text-[#F4F2EE] transition-transform duration-200 ease-out will-change-transform"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(6rem, 22vw, 18rem)",
              lineHeight: 0.9,
            }}
          >
            404
          </h1>
        </div>

        <p className="nf-fade mt-6 max-w-[44ch] text-sm leading-relaxed text-[#9BA0AA] sm:text-base">
          The requested coordinate does not exist or has been moved.
        </p>

        <div className="nf-fade mt-10 flex flex-wrap items-center justify-center gap-6">
          <MagneticLink
            href="/"
            className="border border-white/15 bg-[#121316] px-6 py-3 font-mono text-xs tracking-[0.16em] uppercase text-[#F4F2EE] transition-colors hover:border-[#C85A32] hover:text-[#C85A32]"
          >
            RETURN TO INDEX
          </MagneticLink>
          <MagneticLink
            href="/#work"
            className="px-4 py-3 font-mono text-xs tracking-[0.16em] uppercase text-[#9BA0AA] transition-colors hover:text-[#F4F2EE]"
          >
            VIEW SELECTED WORK →
          </MagneticLink>
        </div>
      </main>
    </div>
  );
}
