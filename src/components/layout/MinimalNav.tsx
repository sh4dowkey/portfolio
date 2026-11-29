"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import {
  sceneMotionRefs,
  useSceneStore,
  type ActiveNavSection,
} from "@/store/useSceneStore";
import { MagneticLink } from "@/components/ui/MagneticLink";
import { ResumeModal } from "@/components/layout/ResumeModal";

const DESKTOP_NAV_ITEMS: {
  id: Exclude<ActiveNavSection, "home">;
  label: string;
  hash: string;
}[] = [
  { id: "work", label: "WORK", hash: "#work" },
  { id: "record", label: "RECORD", hash: "#record" },
  { id: "contact", label: "CONTACT", hash: "#contact" },
];

export function MinimalNav({ forceDark = false }: { forceDark?: boolean }) {
  const headerSurface = useSceneStore((s) => s.headerSurface);
  const activeNavSection = useSceneStore((s) => s.activeNavSection);
  const setResumeOpen = useSceneStore((s) => s.setResumeOpen);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isDark = forceDark || (isHome && headerSurface === "obsidian");

  const progressBarRef = useRef<HTMLDivElement>(null);
  const navWrapRef = useRef<HTMLElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<
    Partial<Record<Exclude<ActiveNavSection, "home">, HTMLSpanElement | null>>
  >({});

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  // Smoothly update top-edge scroll progress hairline without React re-renders
  useEffect(() => {
    if (!isHome) return;
    const updateBar = () => {
      if (progressBarRef.current) {
        const p = Math.min(Math.max(sceneMotionRefs.scrollProgress, 0), 1);
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
    };
    gsap.ticker.add(updateBar);
    updateBar();
    return () => {
      gsap.ticker.remove(updateBar);
    };
  }, [isHome]);

  // Update sliding active-section underline indicator cleanly
  useEffect(() => {
    if (!isHome || !indicatorRef.current || !navWrapRef.current) return;

    const syncIndicator = () => {
      if (!indicatorRef.current) return;
      if (activeNavSection === "home") {
        indicatorRef.current.style.opacity = "0";
        return;
      }
      const target = itemRefs.current[activeNavSection];
      if (!target) {
        indicatorRef.current.style.opacity = "0";
        return;
      }
      indicatorRef.current.style.opacity = "1";
      indicatorRef.current.style.width = `${target.offsetWidth}px`;
      indicatorRef.current.style.transform = `translate3d(${target.offsetLeft}px, 0, 0)`;
    };

    syncIndicator();
    window.addEventListener("resize", syncIndicator);
    return () => window.removeEventListener("resize", syncIndicator);
  }, [activeNavSection, isHome]);

  const inkClass = isDark ? "text-[#F4F2EE]" : "text-[#111111]";
  const mutedClass = isDark
    ? "text-[#C8CDD6] hover:text-[#F4F2EE]"
    : "text-[#4A4D55] hover:text-[#111111]";
  const headerScrim = isDark
    ? "bg-[#09090B]/92 backdrop-blur-md border-b border-white/[0.08]"
    : headerSurface === "stone" && isHome
      ? "bg-[#ECEAE3]/92 backdrop-blur-md border-b border-black/[0.06]"
      : "bg-[#F2F0EB]/92 backdrop-blur-md border-b border-black/[0.06]";

  return (
    <>
      <header
        className={`pointer-events-none fixed inset-x-0 top-0 z-40 transition-colors duration-150 ${headerScrim}`}
      >
        {/* Top-edge hairline scroll progress indicator */}
        {isHome && (
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] overflow-hidden bg-transparent"
            aria-hidden="true"
          >
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-[#D94E28]"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        )}

        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <MagneticLink
            href={isHome ? "#home" : "/"}
            className={`pointer-events-auto font-mono text-xs tracking-[0.18em] uppercase transition-colors duration-150 ${inkClass}`}
          >
            PORTFOLIO
          </MagneticLink>

          <nav
            ref={navWrapRef}
            aria-label="Primary navigation"
            className="pointer-events-auto relative hidden items-center gap-8 py-1 md:flex"
          >
            {DESKTOP_NAV_ITEMS.map((item) => {
              const isActive = isHome && activeNavSection === item.id;
              return (
                <span
                  key={item.id}
                  ref={(el) => {
                    itemRefs.current[item.id] = el;
                  }}
                  className="inline-flex"
                >
                  <MagneticLink
                    href={isHome ? item.hash : `/${item.hash}`}
                    className={`font-mono text-xs tracking-[0.16em] uppercase transition-colors duration-150 ${
                      isActive ? inkClass : mutedClass
                    }`}
                  >
                    {item.label}
                  </MagneticLink>
                </span>
              );
            })}

            {isHome && (
              <span
                ref={indicatorRef}
                className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] bg-[#D94E28] opacity-0 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                aria-hidden="true"
              />
            )}

            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className={`group relative font-mono text-xs tracking-[0.16em] uppercase transition-colors duration-150 ${mutedClass}`}
            >
              RESUME
              <span
                className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#D94E28] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
                aria-hidden="true"
              />
            </button>
          </nav>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            className={`pointer-events-auto font-mono text-xs tracking-[0.16em] uppercase transition-colors md:hidden ${inkClass}`}
          >
            MENU
          </button>
        </div>
      </header>

      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#09090B] px-6 py-8 text-[#F4F2EE] md:hidden"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs tracking-[0.18em] uppercase text-[#9BA0AA]">
              PORTFOLIO
            </span>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="font-mono text-xs tracking-[0.16em] uppercase text-[#F4F2EE]"
            >
              CLOSE
            </button>
          </div>

          <nav className="flex flex-col gap-6">
            {[
              { label: "Opening", href: isHome ? "#home" : "/" },
              {
                label: "Spatial Overview",
                href: isHome ? "#plunge" : "/#plunge",
              },
              { label: "Case Studies", href: isHome ? "#work" : "/#work" },
              {
                label: "Record & Writing",
                href: isHome ? "#record" : "/#record",
              },
              { label: "Contact", href: isHome ? "#contact" : "/#contact" },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className="text-3xl font-medium tracking-tight text-[#F4F2EE] transition-transform hover:translate-x-2"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                setResumeOpen(true);
              }}
              className="text-left text-3xl font-medium tracking-tight text-[#D94E28] transition-transform hover:translate-x-2"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Resume →
            </button>
          </nav>

          <p className="font-mono text-[11px] tracking-[0.12em] uppercase text-[#9BA0AA]">
            LINUX · SECURITY · SOFTWARE · APPLIED ML
          </p>
        </div>
      )}

      <ResumeModal />
    </>
  );
}
