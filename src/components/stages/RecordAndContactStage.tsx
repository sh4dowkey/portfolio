"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CERTIFICATIONS,
  CONTACT_LINKS,
  EXPERIENCE_RECORDS,
  WRITING_NOTES,
} from "@/data/portfolio";
import { MagneticLink } from "@/components/ui/MagneticLink";
import { scrollToTarget } from "@/components/layout/SmoothScrollProvider";
import { useSceneStore } from "@/store/useSceneStore";

gsap.registerPlugin(ScrollTrigger);

export function RecordAndContactStage() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const spineBarRef = useRef<HTMLDivElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useSceneStore((s) => s.reducedMotion);
  const setResumeOpen = useSceneStore((s) => s.setResumeOpen);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".record-mask-line",
        { yPercent: 105 },
        {
          yPercent: 0,
          duration: 0.8,
          stagger: 0.08,
          ease: "power4.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 92%",
            once: true,
          },
        }
      );

      gsap.fromTo(
        ".record-reveal",
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.07,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 90%",
            once: true,
          },
        }
      );

      if (spineBarRef.current) {
        gsap.fromTo(
          spineBarRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: "#record",
              start: "top 80%",
              end: "bottom 68%",
              scrub: true,
            },
          }
        );
      }

      if (watermarkRef.current) {
        gsap.fromTo(
          watermarkRef.current,
          { y: -32 },
          {
            y: 36,
            ease: "none",
            scrollTrigger: {
              trigger: "#record",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div ref={sectionRef} className="pointer-events-auto relative z-20">
      {/* Smooth gradient transition from dark case studies into solid #ECEAE3 warm gallery stone */}
      <div
        className="h-28 w-full bg-gradient-to-b from-[#09090B] to-[#ECEAE3]"
        aria-hidden="true"
      />

      <div
        id="record-surface"
        className="relative overflow-hidden bg-[#ECEAE3] px-5 pt-20 pb-16 text-[#111111] sm:px-8 lg:px-12 lg:pt-24"
      >
        <section
          id="record"
          aria-label="Experience, certifications, and writing"
          className="relative mx-auto max-w-[1360px] scroll-mt-20"
        >
          {/* Subtle background parallax index watermark */}
          <div
            ref={watermarkRef}
            className="pointer-events-none absolute -top-6 right-0 hidden select-none text-right lg:block"
            aria-hidden="true"
          >
            <span
              className="block text-[7.5rem] leading-none font-bold tracking-[-0.04em] text-[#111111]/[0.045]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              RECORD
            </span>
          </div>

          <div className="relative z-10 grid grid-cols-1 gap-16 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div className="overflow-hidden py-1">
                  <h2
                    className="record-mask-line text-3xl font-semibold tracking-[-0.03em] sm:text-4xl"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Operational Record
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setResumeOpen(true)}
                  className="group relative font-mono text-xs tracking-[0.12em] uppercase text-[#111111] transition-colors hover:text-[#D94E28]"
                >
                  Open Resume ↗
                  <span
                    className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-50 bg-[#D94E28] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
                    aria-hidden="true"
                  />
                </button>
              </div>

              {/* Vertical scroll-scrubbed spine timeline */}
              <div className="relative mt-8 space-y-6 pl-6">
                <div
                  className="absolute top-2 bottom-2 left-0 w-px bg-black/10"
                  aria-hidden="true"
                >
                  <div
                    ref={spineBarRef}
                    className="h-full w-full origin-top scale-y-0 bg-[#D94E28]"
                  />
                </div>

                {EXPERIENCE_RECORDS.map((exp) => (
                  <div
                    key={exp.organization}
                    className="record-reveal group relative overflow-hidden rounded-sm p-3 -ml-3 transition-colors"
                  >
                    {/* Sliding hover highlight */}
                    <span
                      className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-black/[0.035] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
                      aria-hidden="true"
                    />
                    <span
                      className="absolute top-5 -left-[15px] h-1.5 w-1.5 rounded-full bg-[#111111] ring-4 ring-[#ECEAE3]"
                      aria-hidden="true"
                    />
                    <div className="relative z-10 space-y-1.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-lg font-medium text-[#111111]">
                          {exp.role}
                        </h3>
                        <span className="font-mono text-xs text-[#4A4D55]">
                          {exp.period}
                        </span>
                      </div>
                      <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#D94E28]">
                        {exp.organization}
                      </p>
                      <p className="pt-1 text-sm leading-relaxed text-[#383A42]">
                        {exp.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-12 lg:col-span-6">
              <div>
                <div className="overflow-hidden py-1">
                  <h2
                    className="record-mask-line text-2xl font-semibold tracking-[-0.02em]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Credentials
                  </h2>
                </div>
                <ul className="mt-5 space-y-1">
                  {CERTIFICATIONS.map((cert) => (
                    <li
                      key={cert.title}
                      className="record-reveal group relative overflow-hidden border-b border-black/10 px-2 py-2.5 text-sm"
                    >
                      <span
                        className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-black/[0.04] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
                        aria-hidden="true"
                      />
                      <div className="relative z-10 flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-medium text-[#111111]">
                          {cert.title}
                        </span>
                        <span className="font-mono text-xs text-[#4A4D55]">
                          {cert.issuer}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="overflow-hidden py-1">
                  <h2
                    className="record-mask-line text-2xl font-semibold tracking-[-0.02em]"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Notes &amp; Writing
                  </h2>
                </div>
                <ul className="mt-5 space-y-1">
                  {WRITING_NOTES.map((note) => (
                    <li
                      key={note.url}
                      className="record-reveal group relative overflow-hidden border-b border-black/10 px-2 py-2.5"
                    >
                      <span
                        className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-black/[0.04] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
                        aria-hidden="true"
                      />
                      <MagneticLink
                        href={note.url}
                        external
                        className="relative z-10 flex w-full flex-wrap items-baseline justify-between gap-2 text-sm font-medium text-[#111111] hover:text-[#D94E28]"
                      >
                        <span>{note.title} ↗</span>
                        <span className="font-mono text-xs text-[#4A4D55]">
                          {note.venue}
                        </span>
                      </MagneticLink>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <footer
          id="contact"
          aria-label="Contact links"
          className="relative z-10 mx-auto mt-24 max-w-[1360px] border-t border-black/15 pt-12 pb-6"
        >
          <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="overflow-hidden py-1">
                <h2
                  className="record-mask-line text-3xl font-semibold tracking-[-0.03em] sm:text-4xl"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Correspondence
                </h2>
              </div>
              <p className="record-reveal mt-3 max-w-[42ch] text-sm leading-relaxed text-[#383A42]">
                Every project linked on this site connects directly to public
                source repositories and verified engineering documentation.
              </p>
            </div>

            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6">
              {CONTACT_LINKS.map((link) => {
                const external = link.href.startsWith("http");
                return (
                  <li
                    key={link.label}
                    className="record-reveal group relative border-b border-black/15 pb-3.5"
                  >
                    <MagneticLink
                      href={link.href}
                      external={external}
                      className="flex w-full items-baseline justify-between gap-3 py-0.5 text-base hover:text-[#D94E28] sm:text-lg"
                    >
                      <span className="font-mono text-xs uppercase tracking-[0.1em] text-[#4A4D55]">
                        {link.label}
                      </span>
                      <span
                        className="font-medium tracking-[-0.01em] text-[#111111] transition-colors group-hover:text-[#D94E28]"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {link.text} ↗
                      </span>
                    </MagneticLink>
                    <span
                      className="pointer-events-none absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-[#D94E28] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
                      aria-hidden="true"
                    />
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 font-mono text-[11px] tracking-[0.12em] uppercase text-[#4A4D55]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span>PORTFOLIO</span>
              <span className="hidden opacity-50 sm:inline">/</span>
              <span>VERIFIED SOURCE &amp; ARCHITECTURE</span>
            </div>

            <button
              type="button"
              onClick={() => scrollToTarget(0, 0)}
              className="group relative inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] uppercase text-[#111111] transition-colors hover:text-[#D94E28]"
            >
              <span>Back to Top</span>
              <span
                className="inline-block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5"
                aria-hidden="true"
              >
                ↑
              </span>
              <span
                className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#D94E28] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
                aria-hidden="true"
              />
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
