"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { useSceneStore } from "@/store/useSceneStore";

export function useSchematicReveal(rootRef: RefObject<HTMLDivElement | null>) {
  const reducedMotion = useSceneStore((s) => s.reducedMotion);

  useEffect(() => {
    if (reducedMotion || !rootRef.current) return;
    const nodes = rootRef.current.querySelectorAll(".schematic-node");
    if (!nodes.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".schematic-node",
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          stagger: 0.045,
          ease: "power3.out",
        }
      );
    }, rootRef);

    return () => ctx.revert();
  }, [rootRef, reducedMotion]);
}
