"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import type Lenis from "lenis";
import {
  sceneMotionRefs,
  useSceneStore,
  type ActiveNavSection,
} from "@/store/useSceneStore";
import {
  SMOOTH_SCROLL_OPTIONS,
  scrollToTarget,
  useLenis,
} from "@/components/layout/SmoothScrollProvider";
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

const MOBILE_NAV_ITEMS: {
  index: string;
  label: string;
  hash: string;
}[] = [
  { index: "01", label: "WORK", hash: "#work" },
  { index: "02", label: "RECORD", hash: "#record" },
  { index: "03", label: "CONTACT", hash: "#contact" },
];

export function MinimalNav({ forceDark = false }: { forceDark?: boolean }) {
  const headerSurface = useSceneStore((s) => s.headerSurface);
  const activeNavSection = useSceneStore((s) => s.activeNavSection);
  const preloaderDone = useSceneStore((s) => s.preloaderDone);
  const setResumeOpen = useSceneStore((s) => s.setResumeOpen);
  const lenis = useLenis();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isDark = forceDark || (isHome && headerSurface === "obsidian");
  const navHidden = isHome && !preloaderDone;

  const progressBarRef = useRef<HTMLDivElement>(null);
  const navWrapRef = useRef<HTMLElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<
    Partial<Record<Exclude<ActiveNavSection, "home">, HTMLSpanElement | null>>
  >({});

  const getActiveLenis = (): Lenis | null => {
    if (lenis) return lenis;
    if (typeof window !== "undefined") {
      return (window as unknown as { __lenis?: Lenis }).__lenis ?? null;
    }
    return null;
  };

  const handleSmoothNav = (
    e: React.MouseEvent<HTMLElement>,
    hash: string
  ) => {
    if (!isHome) return;
    e.preventDefault();
    const isTop = hash === "#home";
    const targetEl = isTop
      ? 0
      : (document.querySelector(hash) as HTMLElement | null);
    if (targetEl === null && !isTop) return;

    const active = getActiveLenis();
    if (active) {
      active.start();
      active.scrollTo(targetEl as number | HTMLElement, {
        offset: isTop ? 0 : -24,
        ...SMOOTH_SCROLL_OPTIONS,
      });
      return;
    }
    scrollToTarget(targetEl as number | HTMLElement, isTop ? 0 : -24);
  };

  // Lock body & Lenis scroll while mobile drawer is open
  useEffect(() => {
    const active = lenis ?? (window as unknown as { __lenis?: Lenis }).__lenis;
    if (drawerOpen) {
      document.body.style.overflow = "hidden";
      active?.stop();
    } else {
      document.body.style.overflow = "";
      if (useSceneStore.getState().preloaderDone) {
        active?.start();
      }
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen, lenis]);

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
  const headerScrim = drawerOpen
    ? "bg-transparent border-b border-transparent"
    : isDark
      ? "bg-[#09090B]/92 backdrop-blur-md border-b border-white/[0.08]"
      : headerSurface === "stone" && isHome
        ? "bg-[#ECEAE3]/92 backdrop-blur-md border-b border-black/[0.06]"
        : "bg-[#F2F0EB]/92 backdrop-blur-md border-b border-black/[0.06]";

  return (
    <>
      <header
        aria-hidden={navHidden}
        className={`pointer-events-none fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${headerScrim} ${
          navHidden ? "invisible opacity-0" : "visible opacity-100"
        }`}
      >
        {/* Top-edge hairline scroll progress indicator */}
        {isHome && (
          <div
            className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] overflow-hidden bg-transparent transition-opacity duration-200 ${
              drawerOpen ? "opacity-0" : "opacity-100"
            }`}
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
            onClick={(e) => {
              if (drawerOpen) setDrawerOpen(false);
              handleSmoothNav(e, "#home");
            }}
            className={`${navHidden ? "pointer-events-none" : "pointer-events-auto"} font-mono text-xs tracking-[0.18em] uppercase transition-colors duration-200 ${
              drawerOpen ? "text-[#F4F2EE]" : inkClass
            }`}
          >
            PORTFOLIO
          </MagneticLink>

          <nav
            ref={navWrapRef}
            aria-label="Primary navigation"
            className={`${navHidden ? "pointer-events-none" : "pointer-events-auto"} relative hidden items-center gap-8 py-1 md:flex`}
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
                    onClick={(e) => handleSmoothNav(e, item.hash)}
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

          {/* Morphing 2-bar Hamburger / X Button */}
          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label={
              drawerOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            className={`${navHidden ? "pointer-events-none" : "pointer-events-auto"} relative flex h-10 w-10 items-center justify-center transition-colors duration-200 md:hidden ${
              drawerOpen ? "text-[#F4F2EE]" : inkClass
            }`}
          >
            <span
              className={`absolute h-[1.5px] w-5 bg-current transition-transform duration-[350ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                drawerOpen ? "translate-y-0 rotate-45" : "-translate-y-[3.5px]"
              }`}
              aria-hidden="true"
            />
            <span
              className={`absolute h-[1.5px] w-5 bg-current transition-transform duration-[350ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                drawerOpen ? "translate-y-0 -rotate-45" : "translate-y-[3.5px]"
              }`}
              aria-hidden="true"
            />
          </button>
        </div>
      </header>

      {/* Always-mounted mobile curtain drawer for smooth open + close choreography */}
      <div
        id="mobile-nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-hidden={!drawerOpen}
        aria-label="Mobile navigation"
        className={`fixed inset-0 z-40 flex flex-col justify-between bg-[#0A0A0B]/95 px-6 pt-24 pb-10 text-[#F4F2EE] backdrop-blur-xl transition-all duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)] md:hidden ${
          drawerOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        style={{
          clipPath: drawerOpen ? "inset(0 0 0% 0)" : "inset(0 0 100% 0)",
        }}
      >
        <nav aria-label="Mobile sections" className="my-auto flex flex-col">
          {MOBILE_NAV_ITEMS.map((item, idx) => (
            <div key={item.label} className="relative py-4">
              <div className="overflow-hidden">
                <a
                  href={isHome ? item.hash : `/${item.hash}`}
                  tabIndex={drawerOpen ? 0 : -1}
                  onClick={(e) => {
                    if (isHome) {
                      e.preventDefault();
                      setDrawerOpen(false);
                      const targetEl = document.querySelector(
                        item.hash
                      ) as HTMLElement | null;
                      if (targetEl) {
                        const active = getActiveLenis();
                        if (active) {
                          setTimeout(() => {
                            active.start();
                            active.scrollTo(targetEl, {
                              offset: -24,
                              ...SMOOTH_SCROLL_OPTIONS,
                            });
                          }, 280);
                        } else {
                          scrollToTarget(targetEl, -24);
                        }
                      }
                    } else {
                      setDrawerOpen(false);
                    }
                  }}
                  className={`flex items-baseline gap-4 text-3xl font-medium tracking-tight text-[#F4F2EE] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:text-[#D94E28] ${
                    drawerOpen
                      ? "translate-y-0 opacity-100"
                      : "translate-y-full opacity-0"
                  }`}
                  style={{
                    fontFamily: "var(--font-display)",
                    transitionDelay: drawerOpen ? `${idx * 60 + 90}ms` : "0ms",
                  }}
                >
                  <span className="font-mono text-xs tracking-[0.16em] text-[#C85A32]">
                    {item.index} {"//"}
                  </span>
                  <span>{item.label}</span>
                </a>
              </div>
              <span
                className={`pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left bg-white/10 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  drawerOpen ? "scale-x-100" : "scale-x-0"
                }`}
                style={{
                  transitionDelay: drawerOpen ? `${idx * 60 + 130}ms` : "0ms",
                }}
                aria-hidden="true"
              />
            </div>
          ))}

          <div className="relative py-4">
            <div className="overflow-hidden">
              <button
                type="button"
                tabIndex={drawerOpen ? 0 : -1}
                onClick={() => {
                  setDrawerOpen(false);
                  setTimeout(() => {
                    setResumeOpen(true);
                  }, 260);
                }}
                className={`flex w-full items-baseline gap-4 text-left text-3xl font-medium tracking-tight text-[#D94E28] transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:text-[#F4F2EE] ${
                  drawerOpen
                    ? "translate-y-0 opacity-100"
                    : "translate-y-full opacity-0"
                }`}
                style={{
                  fontFamily: "var(--font-display)",
                  transitionDelay: drawerOpen ? "270ms" : "0ms",
                }}
              >
                <span className="font-mono text-xs tracking-[0.16em] text-[#9BA0AA]">
                  04 {"//"}
                </span>
                <span>RESUME ↗</span>
              </button>
            </div>
            <span
              className={`pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left bg-white/10 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                drawerOpen ? "scale-x-100" : "scale-x-0"
              }`}
              style={{
                transitionDelay: drawerOpen ? "310ms" : "0ms",
              }}
              aria-hidden="true"
            />
          </div>
        </nav>

        <p
          className={`font-mono text-[11px] tracking-[0.14em] uppercase text-[#9BA0AA] transition-opacity duration-500 ${
            drawerOpen ? "opacity-100" : "opacity-0"
          }`}
          style={{ transitionDelay: drawerOpen ? "320ms" : "0ms" }}
        >
          LINUX · SECURITY · SOFTWARE · APPLIED ML
        </p>
      </div>

      <ResumeModal />
    </>
  );
}
