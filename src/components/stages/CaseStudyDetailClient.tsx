"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export function CaseStudyDetailClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mqReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (mqReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".cs-mask-line",
        { yPercent: 105 },
        {
          yPercent: 0,
          duration: 0.85,
          stagger: 0.08,
          ease: "power4.out",
        }
      );

      gsap.fromTo(
        ".cs-fade",
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.06,
          delay: 0.14,
          ease: "power3.out",
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const panels = rootRef.current?.querySelectorAll<HTMLElement>(".cs-spotlight");
    if (!panels) return;
    panels.forEach((panel) => {
      const rect = panel.getBoundingClientRect();
      panel.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      panel.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  };

  return (
    <div ref={rootRef} onPointerMove={handlePointerMove}>
      {children}
    </div>
  );
}
