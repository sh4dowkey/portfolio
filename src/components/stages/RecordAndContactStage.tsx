"use client";

import { useEffect, useRef, useState } from "react";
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
import { sceneMotionRefs, useSceneStore } from "@/store/useSceneStore";

gsap.registerPlugin(ScrollTrigger);

export function RecordAndContactStage() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const spineBarRef = useRef<HTMLDivElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useSceneStore((s) => s.reducedMotion);
  const setResumeOpen = useSceneStore((s) => s.setResumeOpen);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async (mailtoHref: string) => {
    const email = mailtoHref.replace(/^mailto:/i, "");
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // ignore clipboard failures in restricted contexts
    }
  };

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".record-mask-line",
        { yPercent: 105 },
        {
          yPercent: 0,
          duration: 0.85,
          stagger: 0.08,
          ease: "power4.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 90%",
            once: true,
          },
        }
      );

      gsap.fromTo(
        ".record-reveal",
        { y: 26, opacity: 0, rotateX: 10, transformPerspective: 1000 },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          duration: 0.78,
          stagger: 0.075,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 88%",
            once: true,
          },
        }
      );

      gsap.fromTo(
        ".record-hairline",
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.85,
          stagger: 0.06,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 86%",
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
              start: "top 78%",
              end: "bottom 65%",
              scrub: true,
            },
          }
        );
      }

      if (watermarkRef.current) {
        gsap.fromTo(
          watermarkRef.current,
          { y: -36 },
          {
            y: 44,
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

  const handleRowPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  const setContactHover = (active: boolean) => {
    sceneMotionRefs.contactHover = active;
  };

  return (
    <div ref={sectionRef} className="pointer-events-auto relative z-20">
      {/* Open spatial transition runway so WebGL background & 3D rings unfold visibly */}
      <div className="h-36 w-full" aria-hidden="true" />

      <div
        id="record-surface"
        className="relative min-h-[155vh] overflow-hidden bg-transparent px-5 pt-24 pb-24 text-[#111111] sm:px-8 lg:px-12 lg:pt-32"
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
            <div className="rounded-sm bg-[#ECEAE3]/80 p-4 sm:p-6 lg:col-span-6">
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
                  onPointerEnter={() => setContactHover(true)}
                  onPointerLeave={() => setContactHover(false)}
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
                    onPointerMove={handleRowPointerMove}
                    className="record-reveal group relative -ml-3 overflow-hidden rounded-sm p-3 transition-colors"
                  >
                    {/* Cursor-tracking spotlight sheen */}
                    <span
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      style={{
                        background:
                          "radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), rgba(217, 78, 40, 0.08), transparent 70%)",
                      }}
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

            <div className="space-y-12 rounded-sm bg-[#ECEAE3]/80 p-4 sm:p-6 lg:col-span-6">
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
                      onPointerMove={handleRowPointerMove}
                      className="record-reveal group relative overflow-hidden px-2 py-3 text-sm"
                    >
                      <span
                        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                        style={{
                          background:
                            "radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(217, 78, 40, 0.08), transparent 70%)",
                        }}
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
                      <span
                        className="record-hairline pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left bg-black/10"
                        aria-hidden="true"
                      />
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
                      onPointerMove={handleRowPointerMove}
                      className="record-reveal group relative overflow-hidden px-2 py-3"
                    >
                      <span
                        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                        style={{
                          background:
                            "radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(217, 78, 40, 0.08), transparent 70%)",
                        }}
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
                      <span
                        className="record-hairline pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left bg-black/10"
                        aria-hidden="true"
                      />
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
          className="relative z-10 mx-auto mt-36 max-w-[1360px] rounded-sm border-t border-black/15 bg-[#ECEAE3]/82 px-4 pt-14 pb-8 sm:px-6"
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
                const isEmail = link.href.startsWith("mailto:");
                return (
                  <li
                    key={link.label}
                    onPointerMove={handleRowPointerMove}
                    onPointerEnter={() => setContactHover(true)}
                    onPointerLeave={() => setContactHover(false)}
                    className="record-reveal group relative pb-3.5"
                  >
                    <div className="flex w-full items-baseline justify-between gap-3 py-0.5">
                      <span className="font-mono text-xs uppercase tracking-[0.1em] text-[#4A4D55]">
                        {link.label}
                      </span>
                      <div className="flex items-baseline gap-2.5">
                        <MagneticLink
                          href={link.href}
                          external={external}
                          className="text-base hover:text-[#D94E28] sm:text-lg"
                        >
                          <span
                            className="font-medium tracking-[-0.01em] text-[#111111] transition-colors group-hover:text-[#D94E28]"
                            style={{ fontFamily: "var(--font-display)" }}
                          >
                            {link.text} ↗
                          </span>
                        </MagneticLink>
                        {isEmail && (
                          <button
                            type="button"
                            onClick={() => handleCopyEmail(link.href)}
                            aria-label="Copy email address"
                            className="border border-black/15 px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] uppercase text-[#4A4D55] transition-colors hover:border-[#D94E28] hover:text-[#D94E28]"
                          >
                            {copiedEmail ? "Copied" : "Copy"}
                          </button>
                        )}
                      </div>
                    </div>
                    <span
                      className="record-hairline pointer-events-none absolute inset-x-0 -bottom-px h-px origin-left bg-black/15"
                      aria-hidden="true"
                    />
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
              onPointerEnter={() => setContactHover(true)}
              onPointerLeave={() => setContactHover(false)}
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
