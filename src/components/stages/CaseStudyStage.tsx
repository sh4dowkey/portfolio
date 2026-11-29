"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CASE_STUDIES, type CaseStudy } from "@/data/portfolio";
import { useSceneStore } from "@/store/useSceneStore";
import { ProjectVisualStage } from "@/components/visuals/ProjectVisuals";
import { MagneticLink } from "@/components/ui/MagneticLink";

gsap.registerPlugin(ScrollTrigger);

export function CaseStudyStage() {
  const activeStudySlug = useSceneStore((s) => s.activeStudySlug);
  const setActiveStudySlug = useSceneStore((s) => s.setActiveStudySlug);
  const reducedMotion = useSceneStore((s) => s.reducedMotion);
  const [rawProofSlug, setRawProofSlug] = useState<string | null>(null);
  const [lightboxSrc, setLightboxSrc] = useState<{
    src: string;
    alt: string;
    label: string;
  } | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const tabNavRef = useRef<HTMLElement>(null);
  const tabPillRef = useRef<HTMLSpanElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const study: CaseStudy =
    CASE_STUDIES.find((c) => c.slug === activeStudySlug) ?? CASE_STUDIES[0];
  const showRawProofs = rawProofSlug === study.slug;

  const currentIdx = CASE_STUDIES.findIndex((c) => c.slug === study.slug);
  const nextStudy = CASE_STUDIES[(currentIdx + 1) % CASE_STUDIES.length];

  // Slide active-tab pill indicator cleanly beneath/behind active study button
  useEffect(() => {
    const syncPill = () => {
      const btn = tabRefs.current[study.slug];
      if (!btn || !tabPillRef.current) return;
      tabPillRef.current.style.opacity = "1";
      tabPillRef.current.style.width = `${btn.offsetWidth}px`;
      tabPillRef.current.style.height = `${btn.offsetHeight}px`;
      tabPillRef.current.style.transform = `translate3d(${btn.offsetLeft}px, ${btn.offsetTop}px, 0)`;
    };

    syncPill();
    window.addEventListener("resize", syncPill);
    return () => window.removeEventListener("resize", syncPill);
  }, [study.slug]);

  const handleSpotlightMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty("--spot-x", `${x.toFixed(1)}px`);
    e.currentTarget.style.setProperty("--spot-y", `${y.toFixed(1)}px`);
    e.currentTarget.style.setProperty("--spot-opacity", "1");
  };

  const handleSpotlightLeave = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--spot-opacity", "0");
  };

  // Smooth cross-fade + staggered node & title reveal on tab swaps
  useEffect(() => {
    if (!contentRef.current) return;
    if (reducedMotion) {
      ScrollTrigger.refresh();
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        contentRef.current,
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.52,
          ease: "power3.out",
          onComplete: () => ScrollTrigger.refresh(),
        }
      );
      gsap.fromTo(
        ".study-title-mask",
        { yPercent: 105 },
        { yPercent: 0, duration: 0.72, ease: "power4.out", delay: 0.04 }
      );
      gsap.fromTo(
        ".study-arch-card",
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.48,
          stagger: 0.055,
          ease: "power3.out",
          delay: 0.08,
        }
      );
    }, contentRef);

    return () => ctx.revert();
  }, [study.slug, showRawProofs, reducedMotion]);

  return (
    <section
      id="work"
      aria-label="Selected technical case studies"
      className="pointer-events-auto relative z-20 text-[#F4F2EE]"
    >
      {/* Smooth gradient bridge into solid matte #09090B reading plane */}
      <div
        className="h-24 w-full bg-gradient-to-b from-transparent to-[#09090B]"
        aria-hidden="true"
      />

      <div className="bg-[#09090B] px-5 pt-4 pb-24 sm:px-8 lg:px-12 lg:pb-32">
        <div className="mx-auto max-w-[1360px]">
          {/* Quiet top horizontal project switcher with sliding pill indicator */}
          <div className="mb-12 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <nav
              ref={tabNavRef}
              aria-label="Project case studies"
              className="relative flex flex-wrap items-center gap-x-2 gap-y-2"
            >
              <span
                ref={tabPillRef}
                className="pointer-events-none absolute top-0 left-0 rounded-sm border border-white/15 bg-[#171920] opacity-0 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                aria-hidden="true"
              />
              {CASE_STUDIES.map((item) => {
                const active = item.slug === study.slug;
                return (
                  <button
                    key={item.slug}
                    ref={(el) => {
                      tabRefs.current[item.slug] = el;
                    }}
                    type="button"
                    onClick={() => setActiveStudySlug(item.slug)}
                    aria-current={active ? "true" : undefined}
                    className={`group relative z-10 px-3 py-1.5 font-mono text-xs tracking-[0.06em] transition-colors ${
                      active
                        ? "text-[#F4F2EE]"
                        : "text-[#9BA0AA] hover:text-[#F4F2EE]"
                    }`}
                  >
                    <span className="mr-1.5 opacity-60">{item.index}</span>
                    {item.title}
                    <span
                      className={`absolute inset-x-3 bottom-0 h-px origin-left bg-[#D94E28] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        active
                          ? "scale-x-100"
                          : "scale-x-0 group-hover:scale-x-100"
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </nav>

            <MagneticLink
              href={`/work/${study.slug}`}
              className="font-mono text-xs tracking-[0.12em] uppercase text-[#9BA0AA] hover:text-[#F4F2EE]"
            >
              Full Case Study ↗
            </MagneticLink>
          </div>

          <div ref={contentRef}>
            {/* Upper Editorial Spread */}
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <div className="overflow-hidden py-1">
                  <h2
                    className="study-title-mask text-4xl font-semibold tracking-[-0.03em] text-[#F4F2EE] sm:text-5xl lg:text-[3.5rem]"
                    style={{
                      fontFamily: "var(--font-display)",
                      lineHeight: 1.02,
                    }}
                  >
                    {study.title}
                  </h2>
                </div>
                <p className="mt-4 font-mono text-xs leading-relaxed text-[#9BA0AA]">
                  {study.stack}
                </p>
                <p className="mt-6 text-base leading-relaxed text-[#D8DCE3]">
                  {study.summary}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-6 font-mono text-xs">
                  <MagneticLink
                    href={study.repoUrl}
                    external
                    className="text-[#F4F2EE] hover:text-[#D94E28]"
                  >
                    Source Repository ↗
                  </MagneticLink>
                  {study.liveUrl && (
                    <MagneticLink
                      href={study.liveUrl}
                      external
                      className="text-[#9BA0AA] hover:text-[#F4F2EE]"
                    >
                      Live Deployment ↗
                    </MagneticLink>
                  )}
                  {study.rawProofs.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setRawProofSlug((prev) =>
                          prev === study.slug ? null : study.slug
                        )
                      }
                      aria-expanded={showRawProofs}
                      className="group relative text-[#9BA0AA] transition-colors hover:text-[#F4F2EE]"
                    >
                      {showRawProofs ? "Hide raw proof" : "Inspect raw proof"}
                      <span
                        className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-50 bg-white/40 transition-transform duration-300 group-hover:scale-x-100"
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>
              </div>

              <div className="lg:col-span-7">
                <ProjectVisualStage slug={study.slug} />

                {showRawProofs && study.rawProofs.length > 0 && (
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {study.rawProofs.map((proof) => (
                      <figure key={proof.src} className="bg-[#101115]">
                        <button
                          type="button"
                          onClick={() => setLightboxSrc(proof)}
                          className="block w-full text-left"
                          aria-label={`Enlarge ${proof.label}`}
                        >
                          <img
                            src={proof.src}
                            alt={proof.alt}
                            className="h-44 w-full bg-[#09090B] object-contain"
                          />
                        </button>
                        <figcaption className="px-3 py-2 font-mono text-[11px] text-[#9BA0AA]">
                          {proof.label}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Lower Two-Column Engineering Breakdown */}
            <div className="mt-14 grid grid-cols-1 gap-12 border-t border-white/10 pt-12 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-6">
                <div>
                  <h3
                    className="text-xl font-medium text-[#F4F2EE]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Pipeline &amp; Engineering Decisions
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#C7CBD4] sm:text-[0.95rem]">
                    {study.engineeringNarrative}
                  </p>
                </div>

                <ul className="space-y-3 text-sm leading-relaxed text-[#9BA0AA]">
                  {study.decisionsAndChallenges.map((point) => (
                    <li key={point} className="flex gap-3">
                      <span
                        className="font-mono text-[#D94E28]"
                        aria-hidden="true"
                      >
                        —
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-2.5 pt-2 text-sm">
                  <p>
                    <span className="font-mono text-xs uppercase text-[#F4F2EE]">
                      Implemented:{" "}
                    </span>
                    <span className="text-[#C7CBD4]">{study.implemented}</span>
                  </p>
                  {study.planned && (
                    <p>
                      <span className="font-mono text-xs uppercase text-[#D94E28]">
                        Planned / Not Built:{" "}
                      </span>
                      <span className="text-[#9BA0AA]">{study.planned}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-6 lg:col-span-6">
                <div>
                  <h3
                    className="text-xl font-medium text-[#F4F2EE]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    System Architecture
                  </h3>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {study.architectureNodes.map((node, i) => (
                      <div
                        key={node.label}
                        onPointerMove={handleSpotlightMove}
                        onPointerLeave={handleSpotlightLeave}
                        className="study-arch-card relative overflow-hidden border border-white/[0.06] bg-[#101115] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/20"
                      >
                        <div
                          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                          style={{
                            opacity: "var(--spot-opacity, 0)",
                            background:
                              "radial-gradient(240px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(217, 78, 40, 0.14), rgba(244, 242, 238, 0.05) 45%, transparent 72%)",
                          }}
                          aria-hidden="true"
                        />
                        <div className="relative z-10">
                          <div className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#9BA0AA]">
                            0{i + 1}
                          </div>
                          <div className="mt-1 text-sm font-medium text-[#F4F2EE]">
                            {node.label}
                          </div>
                          <div className="mt-1 font-mono text-xs text-[#9BA0AA]">
                            {node.detail}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  onPointerMove={handleSpotlightMove}
                  onPointerLeave={handleSpotlightLeave}
                  className="study-arch-card relative overflow-hidden border border-white/[0.06] bg-[#101115] p-4 transition-colors duration-300 hover:border-white/20"
                >
                  <div
                    className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                    style={{
                      opacity: "var(--spot-opacity, 0)",
                      background:
                        "radial-gradient(300px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(244, 242, 238, 0.08), transparent 70%)",
                    }}
                    aria-hidden="true"
                  />
                  <div className="relative z-10">
                    <div className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#9BA0AA]">
                      {study.codeExcerptTitle}
                    </div>
                    <pre className="mt-2.5 overflow-x-auto font-mono text-xs leading-relaxed text-[#D8DCE3]">
                      {study.codeExcerpt}
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quiet next-study navigation */}
          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
            <button
              type="button"
              onClick={() => setActiveStudySlug(nextStudy.slug)}
              className="group relative font-mono text-xs text-[#9BA0AA] transition-colors hover:text-[#F4F2EE]"
            >
              Next Study → {nextStudy.index} {nextStudy.title}
              <span
                className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#D94E28] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
                aria-hidden="true"
              />
            </button>
            <span className="font-mono text-[11px] text-[#9BA0AA]">
              {study.index} / 0{CASE_STUDIES.length}
            </span>
          </div>
        </div>
      </div>

      {lightboxSrc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxSrc.label}
          onClick={() => setLightboxSrc(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#09090B]/95 p-4 sm:p-8"
        >
          <div className="mb-3 flex w-full max-w-5xl items-center justify-between font-mono text-xs text-[#F4F2EE]">
            <span>{lightboxSrc.label}</span>
            <button
              type="button"
              onClick={() => setLightboxSrc(null)}
              className="px-3 py-1 underline underline-offset-4"
            >
              Close
            </button>
          </div>
          <img
            src={lightboxSrc.src}
            alt={lightboxSrc.alt}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[82vh] max-w-5xl object-contain"
          />
        </div>
      )}
    </section>
  );
}
