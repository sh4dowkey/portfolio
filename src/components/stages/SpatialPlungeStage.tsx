"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type CaseStudySlug } from "@/data/portfolio";
import { sceneMotionRefs, useSceneStore } from "@/store/useSceneStore";
import { scrollToTarget } from "@/components/layout/SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

const PLUNGE_ITEMS: {
  slug: CaseStudySlug;
  title: string;
  caption: string;
  align: string;
  rightAligned?: boolean;
}[] = [
  {
    slug: "threat-intel-platform",
    title: "Threat Intelligence Platform",
    caption: "ML flow triage · IOC enrichment · FastAPI",
    align: "md:ml-[6%] md:max-w-[46ch]",
  },
  {
    slug: "pwndbg-3160",
    title: "Pwndbg PR #3160",
    caption: "Upstream cymbol subcommand refactor · merged",
    align: "md:ml-auto md:mr-[8%] md:text-right md:max-w-[40ch]",
    rightAligned: true,
  },
  {
    slug: "crawlx",
    title: "CrawlX",
    caption: "Concurrent Go web crawler · 10-worker channel pipeline",
    align: "md:ml-[16%] md:max-w-[44ch]",
  },
  {
    slug: "ad-attack-defense-lab",
    title: "AD Attack-Defense Lab",
    caption: "Active Directory purple-team topology · partial build",
    align: "md:ml-auto md:mr-[12%] md:text-right md:max-w-[42ch]",
    rightAligned: true,
  },
  {
    slug: "securesuite",
    title: "SecureSuite",
    caption: "AES-256 + PBKDF2 cryptography & LSB steganography",
    align: "md:ml-[10%] md:max-w-[42ch]",
  },
];

export function SpatialPlungeStage() {
  const containerRef = useRef<HTMLElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const setActiveStudySlug = useSceneStore((s) => s.setActiveStudySlug);
  const reducedMotion = useSceneStore((s) => s.reducedMotion);

  useEffect(() => {
    if (reducedMotion || !containerRef.current) return;

    let skewTick: (() => void) | null = null;

    const ctx = gsap.context(() => {
      // Gentle Lenis scroll-velocity skew (clamped +/- 1.5deg)
      if (stackRef.current) {
        const skewTo = gsap.quickTo(stackRef.current, "skewY", {
          duration: 0.5,
          ease: "power3.out",
        });
        skewTick = () => {
          const clamped = gsap.utils.clamp(
            -1.5,
            1.5,
            sceneMotionRefs.scrollVelocity * 0.065
          );
          skewTo(clamped);
        };
        gsap.ticker.add(skewTick);
      }

      const nodes = gsap.utils.toArray<HTMLElement>(".plunge-node");
      nodes.forEach((node) => {
        const dividerEl = node.querySelector<HTMLElement>(".plunge-divider");
        const clipEl = node.querySelector<HTMLElement>(".plunge-clip");
        const indexEl = node.querySelector<HTMLElement>(".plunge-index");
        const titleEl = node.querySelector<HTMLElement>(".plunge-title-reveal");
        const metaEl = node.querySelector<HTMLElement>(".plunge-meta");

        if (dividerEl) {
          gsap.fromTo(
            dividerEl,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.72,
              ease: "power3.out",
              scrollTrigger: {
                trigger: node,
                start: "top 97%",
                once: true,
              },
            }
          );
        }

        if (clipEl) {
          gsap.fromTo(
            clipEl,
            { clipPath: "inset(0% 0% 100% 0%)", opacity: 0.3 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              opacity: 1,
              duration: 0.72,
              ease: "power4.out",
              scrollTrigger: {
                trigger: node,
                start: "top 97%",
                once: true,
              },
            }
          );
        }

        if (titleEl) {
          gsap.fromTo(
            titleEl,
            { yPercent: 105 },
            {
              yPercent: 0,
              duration: 0.74,
              ease: "power4.out",
              scrollTrigger: {
                trigger: node,
                start: "top 97%",
                once: true,
              },
            }
          );
        }

        // Differential scroll-linked parallax between oversized index, title, and metadata
        if (indexEl) {
          gsap.fromTo(
            indexEl,
            { y: 26 },
            {
              y: -26,
              ease: "none",
              scrollTrigger: {
                trigger: node,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        }

        if (metaEl) {
          gsap.fromTo(
            metaEl,
            { y: 18 },
            {
              y: -14,
              ease: "none",
              scrollTrigger: {
                trigger: node,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        }
      });

      if (barRef.current) {
        gsap.to(barRef.current, {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: containerRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }, containerRef);

    return () => {
      if (skewTick) gsap.ticker.remove(skewTick);
      ctx.revert();
    };
  }, [reducedMotion]);

  const handleSelectProject = (slug: CaseStudySlug) => {
    setActiveStudySlug(slug);
    scrollToTarget("#work", 0);
  };

  const handleCtaPointerMove = (e: React.PointerEvent<HTMLSpanElement>) => {
    if (reducedMotion || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width * 0.5)) * 0.22;
    const dy = (e.clientY - (rect.top + rect.height * 0.5)) * 0.28;
    e.currentTarget.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(
      2
    )}px, 0)`;
  };

  const handleCtaPointerLeave = (e: React.PointerEvent<HTMLSpanElement>) => {
    e.currentTarget.style.transform = "translate3d(0px, 0px, 0px)";
  };

  return (
    <section
      id="plunge"
      ref={containerRef}
      aria-label="Spatial project overview"
      className="pointer-events-none relative z-20 px-5 py-24 sm:px-8 md:py-36 lg:px-12"
    >
      {/* Left vertical plunge progress hairline */}
      <div
        className="fixed top-28 bottom-28 left-4 hidden w-px bg-white/10 lg:block"
        aria-hidden="true"
      >
        <div
          ref={barRef}
          className="h-full w-full origin-top scale-y-0 bg-[#F4F2EE]"
        />
      </div>

      <div
        ref={stackRef}
        className="mx-auto flex max-w-[1320px] flex-col gap-28 will-change-transform sm:gap-36 md:gap-48"
      >
        {PLUNGE_ITEMS.map((item, idx) => (
          <div key={item.slug} className={`plunge-node ${item.align}`}>
            {/* Left-to-right drawing hairline divider */}
            <div
              className={`plunge-divider mb-5 h-px w-24 origin-left bg-[#D94E28]/70 sm:w-32 ${
                item.rightAligned ? "md:ml-auto" : ""
              }`}
              aria-hidden="true"
            />

            <button
              type="button"
              onClick={() => handleSelectProject(item.slug)}
              className="pointer-events-auto group text-left md:text-inherit"
            >
              <span
                className="plunge-index inline-block font-mono text-base tracking-[0.14em] tabular-nums sm:text-xl"
                style={{ color: "var(--plunge-muted)" }}
              >
                0{idx + 1}
              </span>

              <div className="plunge-clip mt-2 overflow-hidden py-1">
                <h2
                  className="plunge-title-reveal text-3xl font-semibold tracking-[-0.03em] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5 group-hover:text-[#D94E28] sm:text-5xl lg:text-[3.4rem]"
                  style={{
                    fontFamily: "var(--font-display)",
                    lineHeight: 1.04,
                    color: "var(--plunge-ink)",
                  }}
                >
                  {item.title}
                </h2>
              </div>

              <div className="plunge-meta mt-2.5">
                <p
                  className="text-sm sm:text-base"
                  style={{ color: "var(--plunge-muted)" }}
                >
                  {item.caption}
                </p>
                <span
                  onPointerMove={handleCtaPointerMove}
                  onPointerLeave={handleCtaPointerLeave}
                  className="relative mt-3 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] uppercase transition-transform duration-200 ease-out"
                  style={{ color: "var(--plunge-ink)" }}
                >
                  <span>Explore case study</span>
                  <span
                    className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1 group-hover:translate-y-0.5 group-hover:text-[#D94E28]"
                    aria-hidden="true"
                  >
                    ↓
                  </span>
                  <span
                    className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-50 bg-[#D94E28] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
