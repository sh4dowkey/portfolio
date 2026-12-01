"use client";

import { useState } from "react";
import {
  EvidenceLightbox,
  type EvidenceItem,
} from "@/components/ui/EvidenceLightbox";

export function EvidenceGallery({ items }: { items: readonly EvidenceItem[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (items.length === 0) return null;

  return (
    <>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {items.map((proof, idx) => (
          <figure
            key={proof.src}
            className="cs-spotlight group relative overflow-hidden border border-white/[0.06] bg-[#101115]"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Enlarge ${proof.label}`}
              className="block w-full cursor-zoom-in text-left"
            >
              <img
                src={proof.src}
                alt={proof.alt}
                className="max-h-[400px] w-full bg-[#09090B] object-contain transition-transform duration-300 group-hover:scale-[1.01]"
              />
            </button>
            <figcaption className="flex items-center justify-between gap-2 px-4 py-3 font-mono text-xs text-[#9BA0AA]">
              <span>{proof.label}</span>
              <span className="text-[10px] uppercase tracking-[0.1em] text-[#D94E28]">
                Inspect ↗
              </span>
            </figcaption>
          </figure>
        ))}
      </div>

      <EvidenceLightbox
        items={items}
        activeIndex={activeIndex}
        onChangeIndex={setActiveIndex}
        onClose={() => setActiveIndex(null)}
      />
    </>
  );
}
