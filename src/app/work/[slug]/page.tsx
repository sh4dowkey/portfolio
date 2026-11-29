import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CASE_STUDIES } from "@/data/portfolio";
import { MinimalNav } from "@/components/layout/MinimalNav";
import { ProjectVisualStage } from "@/components/visuals/ProjectVisuals";
import { CaseStudyDetailClient } from "@/components/stages/CaseStudyDetailClient";
import { MagneticLink } from "@/components/ui/MagneticLink";

export function generateStaticParams() {
  return CASE_STUDIES.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = CASE_STUDIES.find((c) => c.slug === slug);
  if (!study) return { title: "Case Study" };
  return {
    title: study.title,
    description: study.summary,
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const idx = CASE_STUDIES.findIndex((c) => c.slug === slug);
  if (idx === -1) notFound();

  const study = CASE_STUDIES[idx];
  const nextStudy = CASE_STUDIES[(idx + 1) % CASE_STUDIES.length];

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F3EF]">
      <MinimalNav forceDark />

      <main
        id="main-content"
        className="mx-auto max-w-[1280px] px-5 pt-28 pb-24 sm:px-8 lg:px-12"
      >
        <CaseStudyDetailClient>
          <MagneticLink
            href="/#work"
            className="font-mono text-xs tracking-[0.14em] uppercase text-[#9BA0AA] transition-colors hover:text-[#F4F3EF]"
          >
            ← BACK TO INDEX / {study.index}
          </MagneticLink>

          <header className="mt-8 grid grid-cols-1 gap-8 border-b border-white/10 pb-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="overflow-hidden py-1">
                <h1
                  className="cs-mask-line text-4xl font-semibold tracking-[-0.03em] sm:text-5xl lg:text-6xl"
                  style={{ fontFamily: "var(--font-display)", lineHeight: 1.0 }}
                >
                  {study.title}
                </h1>
              </div>
              <p className="cs-fade mt-4 font-mono text-xs text-[#9BA0AA]">
                {study.stack}
              </p>
            </div>
            <div className="cs-fade flex flex-col justify-between gap-6 lg:col-span-5">
              <p className="text-base leading-relaxed text-[#D8DCE3]">
                {study.summary}
              </p>
              <div className="flex flex-wrap gap-6 font-mono text-xs">
                <MagneticLink
                  href={study.repoUrl}
                  external
                  className="text-[#F4F3EF] underline decoration-[#D94E28] underline-offset-4 hover:text-[#D94E28]"
                >
                  Source Repository ↗
                </MagneticLink>
                {study.liveUrl && (
                  <MagneticLink
                    href={study.liveUrl}
                    external
                    className="text-[#9BA0AA] underline underline-offset-4 hover:text-[#F4F3EF]"
                  >
                    Live Deployment ↗
                  </MagneticLink>
                )}
              </div>
            </div>
          </header>

          <section
            aria-label="Interactive architectural composition"
            className="cs-fade mt-12"
          >
            <ProjectVisualStage slug={study.slug} />
          </section>

          <section className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="cs-fade space-y-6 lg:col-span-6">
              <h2
                className="text-2xl font-medium"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Architecture &amp; Engineering Decisions
              </h2>
              <p className="text-sm leading-relaxed text-[#C7CBD4] sm:text-base">
                {study.engineeringNarrative}
              </p>
              <ul className="space-y-3 text-sm leading-relaxed text-[#9BA0AA]">
                {study.decisionsAndChallenges.map((point) => (
                  <li key={point} className="flex gap-3">
                    <span className="font-mono text-[#D94E28]" aria-hidden="true">
                      —
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <div className="space-y-3 border-t border-white/10 pt-5 text-sm">
                <p>
                  <span className="font-mono text-xs uppercase text-[#F4F3EF]">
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

            <div className="cs-fade space-y-6 lg:col-span-6">
              <h2
                className="text-2xl font-medium"
                style={{ fontFamily: "var(--font-display)" }}
              >
                System Flow &amp; Code Excerpt
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {study.architectureNodes.map((node, i) => (
                  <div
                    key={node.label}
                    className="cs-spotlight group relative overflow-hidden border border-white/[0.06] bg-[#101115] p-4"
                  >
                    <span
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      style={{
                        background:
                          "radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), rgba(200, 90, 50, 0.12), transparent 70%)",
                      }}
                      aria-hidden="true"
                    />
                    <div className="relative z-10">
                      <div className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#9BA0AA]">
                        0{i + 1}
                      </div>
                      <div className="mt-1 text-sm font-medium text-[#F4F3EF]">
                        {node.label}
                      </div>
                      <div className="mt-1 font-mono text-xs text-[#9BA0AA]">
                        {node.detail}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cs-spotlight group relative overflow-hidden border border-white/[0.06] bg-[#101115] p-5">
                <span
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{
                    background:
                      "radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), rgba(200, 90, 50, 0.1), transparent 70%)",
                  }}
                  aria-hidden="true"
                />
                <div className="relative z-10">
                  <div className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#9BA0AA]">
                    {study.codeExcerptTitle}
                  </div>
                  <pre className="mt-3 overflow-x-auto font-mono text-xs leading-relaxed text-[#E8ECF2]">
                    {study.codeExcerpt}
                  </pre>
                </div>
              </div>
            </div>
          </section>

          {study.rawProofs.length > 0 && (
            <section
              aria-label="Verified technical proofs"
              className="cs-fade mt-14 border-t border-white/10 pt-10"
            >
              <h2
                className="mb-6 text-xl font-medium"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Verified Commit &amp; Terminal Proofs
              </h2>
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {study.rawProofs.map((proof) => (
                  <figure
                    key={proof.src}
                    className="cs-spotlight group relative overflow-hidden border border-white/[0.06] bg-[#101115]"
                  >
                    <img
                      src={proof.src}
                      alt={proof.alt}
                      className="max-h-[400px] w-full bg-[#09090B] object-contain"
                    />
                    <figcaption className="px-4 py-3 font-mono text-xs text-[#9BA0AA]">
                      {proof.label}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          <footer className="mt-20 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8">
            <Link
              href={`/work/${nextStudy.slug}`}
              className="group inline-flex items-center gap-2 font-mono text-xs tracking-[0.12em] uppercase text-[#9BA0AA] transition-colors hover:text-[#F4F3EF]"
            >
              <span>
                NEXT CASE STUDY → {nextStudy.index} {nextStudy.title}
              </span>
            </Link>
            <span className="font-mono text-xs text-[#9BA0AA]">
              {study.index} / 0{CASE_STUDIES.length}
            </span>
          </footer>
        </CaseStudyDetailClient>
      </main>
    </div>
  );
}
