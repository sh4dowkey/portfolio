"use client";

import { useEffect } from "react";

export interface EvidenceItem {
  src: string;
  alt: string;
  label: string;
}

interface EvidenceLightboxProps {
  items: readonly EvidenceItem[];
  activeIndex: number | null;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
}

export function EvidenceLightbox({
  items,
  activeIndex,
  onChangeIndex,
  onClose,
}: EvidenceLightboxProps) {
  const isOpen =
    activeIndex !== null && activeIndex >= 0 && activeIndex < items.length;
  const activeItem = isOpen ? items[activeIndex] : null;
  const hasMultiple = items.length > 1;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft" && hasMultiple) {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      } else if (e.key === "ArrowRight" && hasMultiple) {
        onChangeIndex((activeIndex + 1) % items.length);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, activeIndex, hasMultiple, items.length, onChangeIndex, onClose]);

  if (!isOpen || !activeItem || activeIndex === null) {
    return null;
  }

  const goPrev = () =>
    onChangeIndex((activeIndex - 1 + items.length) % items.length);
  const goNext = () => onChangeIndex((activeIndex + 1) % items.length);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={activeItem.label}
      data-lenis-prevent="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#09090B]/95 p-4 backdrop-blur-sm sm:p-8"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-5xl flex-col border border-white/15 bg-[#101012]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 font-mono text-xs text-[#F4F2EE]">
          <div className="flex items-center gap-3">
            {hasMultiple && (
              <span className="text-[#9BA0AA]">
                0{activeIndex + 1} / 0{items.length}
              </span>
            )}
            <span>{activeItem.label}</span>
          </div>

          <div className="flex items-center gap-2">
            {hasMultiple && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous evidence image"
                  className="border border-white/15 px-2.5 py-1 text-[11px] uppercase text-[#9BA0AA] transition-colors hover:border-white/30 hover:text-[#F4F2EE]"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next evidence image"
                  className="border border-white/15 px-2.5 py-1 text-[11px] uppercase text-[#9BA0AA] transition-colors hover:border-white/30 hover:text-[#F4F2EE]"
                >
                  Next →
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close evidence lightbox"
              className="border border-white/15 px-2.5 py-1 text-[11px] uppercase text-[#F4F2EE] transition-colors hover:border-[#D94E28] hover:text-[#D94E28]"
            >
              Esc
            </button>
          </div>
        </div>

        <div className="flex items-center justify-center bg-[#09090B] p-2 sm:p-4">
          <img
            src={activeItem.src}
            alt={activeItem.alt}
            className="max-h-[78vh] w-auto max-w-full object-contain"
          />
        </div>
      </div>
    </div>
  );
}
