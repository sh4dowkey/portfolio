"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useSceneStore } from "@/store/useSceneStore";

const ZOOM_MIN = 75;
const ZOOM_MAX = 150;
const ZOOM_STEP = 25;

export function ResumeModal() {
  const resumeOpen = useSceneStore((s) => s.resumeOpen);
  const setResumeOpen = useSceneStore((s) => s.setResumeOpen);
  const reducedMotion = useSceneStore((s) => s.reducedMotion);

  const [zoom, setZoom] = useState(100);
  const [isMobile, setIsMobile] = useState(false);
  const [pdfStatus, setPdfStatus] = useState<"loading" | "ready" | "error">(
    "loading"
  );
  const [pageCount, setPageCount] = useState(0);

  const backdropRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollFrameRef = useRef<HTMLDivElement>(null);
  const pagesHostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!resumeOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setResumeOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [resumeOpen, setResumeOpen]);

  useEffect(() => {
    if (
      !resumeOpen ||
      reducedMotion ||
      !backdropRef.current ||
      !containerRef.current
    )
      return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.32, ease: "power2.out" }
      );
      gsap.fromTo(
        containerRef.current,
        { opacity: 0, y: 20, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.45,
          ease: "power4.out",
        }
      );
    }, backdropRef);

    return () => ctx.revert();
  }, [resumeOpen, reducedMotion]);

  // Lazy-load pdfjs-dist & pdf.worker.min.mjs only when opened on desktop (>= 768px)
  useEffect(() => {
    if (!resumeOpen || isMobile) return;

    let cancelled = false;
    const activeTasks: Array<{ cancel?: () => void }> = [];

    const renderPdf = async () => {
      try {
        const pdfjsLib = await import("pdfjs-dist");
        if (cancelled) return;

        pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const loadingTask = pdfjsLib.getDocument({ url: "/resume.pdf" });
        const pdfDoc = await loadingTask.promise;
        if (cancelled) {
          await loadingTask.destroy();
          return;
        }

        const hostEl = pagesHostRef.current;
        const frameEl = scrollFrameRef.current;
        if (!hostEl || !frameEl) return;

        hostEl.innerHTML = "";
        setPageCount(pdfDoc.numPages);

        const availW = Math.max(frameEl.clientWidth - 40, 280);
        const baseTargetW = Math.min(availW, 840);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum += 1) {
          if (cancelled) break;
          const page = await pdfDoc.getPage(pageNum);
          if (cancelled) break;

          const unscaledViewport = page.getViewport({ scale: 1 });
          const cssScale =
            (baseTargetW / unscaledViewport.width) * (zoom / 100);
          const viewport = page.getViewport({ scale: cssScale });

          const pageWrap = document.createElement("div");
          pageWrap.className =
            "mx-auto border border-white/[0.14] bg-white shadow-[0_20px_60px_rgba(0,0,0,0.55)]";
          pageWrap.style.width = `${Math.round(viewport.width)}px`;

          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(viewport.width * dpr);
          canvas.height = Math.floor(viewport.height * dpr);
          canvas.style.width = `${Math.round(viewport.width)}px`;
          canvas.style.height = `${Math.round(viewport.height)}px`;
          canvas.style.display = "block";
          canvas.setAttribute(
            "aria-label",
            `Resume page ${pageNum} of ${pdfDoc.numPages}`
          );

          const ctx = canvas.getContext("2d");
          if (!ctx) continue;

          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          pageWrap.appendChild(canvas);
          hostEl.appendChild(pageWrap);

          const task = page.render({
            canvasContext: ctx,
            canvas,
            viewport,
          });
          activeTasks.push(task);
          await task.promise;
        }

        if (!cancelled) {
          setPdfStatus("ready");
        }
      } catch {
        if (!cancelled) {
          setPdfStatus("error");
        }
      }
    };

    renderPdf();

    return () => {
      cancelled = true;
      for (const task of activeTasks) {
        try {
          task.cancel?.();
        } catch {
          // ignore cancelled render tasks
        }
      }
    };
  }, [resumeOpen, zoom, isMobile]);

  if (!resumeOpen) {
    return null;
  }

  return (
    <div
      ref={backdropRef}
      role="dialog"
      aria-modal="true"
      aria-label="Resume PDF Viewer"
      onClick={() => setResumeOpen(false)}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0D0F]/88 px-4 py-6 backdrop-blur-md sm:px-8 sm:py-8"
      data-lenis-prevent="true"
    >
      <div
        ref={containerRef}
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-[920px] flex-col border border-white/[0.14] bg-[#141416] text-[#F4F2EE] shadow-[0_28px_90px_rgba(0,0,0,0.72)]"
      >
        {/* Minimal Architectural Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.1] bg-[#101012] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full bg-[#D94E28]"
              aria-hidden="true"
            />
            <span className="font-mono text-xs tracking-[0.16em] uppercase text-[#F4F2EE]">
              RESUME.PDF
            </span>
            {!isMobile && pageCount > 0 && (
              <span className="hidden font-mono text-[10px] tracking-[0.1em] text-[#9BA0AA] sm:inline">
                ({pageCount} {pageCount === 1 ? "PAGE" : "PAGES"})
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Zoom Controls (- / 100% / +) on desktop */}
            {!isMobile && (
              <div
                role="group"
                aria-label="PDF zoom controls"
                className="inline-flex items-center border border-white/[0.12] bg-[#141416] font-mono text-[11px]"
              >
                <button
                  type="button"
                  onClick={() =>
                    setZoom((z) => Math.max(ZOOM_MIN, z - ZOOM_STEP))
                  }
                  disabled={zoom <= ZOOM_MIN}
                  aria-label="Zoom out PDF"
                  className="px-2.5 py-1.5 text-[#9BA0AA] transition-colors hover:text-[#F4F2EE] disabled:opacity-35"
                >
                  -
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(100)}
                  aria-label="Reset PDF zoom to 100%"
                  className="border-x border-white/[0.1] px-2.5 py-1.5 tabular-nums text-[#F4F2EE] transition-colors hover:text-[#D94E28]"
                >
                  {zoom}%
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setZoom((z) => Math.min(ZOOM_MAX, z + ZOOM_STEP))
                  }
                  disabled={zoom >= ZOOM_MAX}
                  aria-label="Zoom in PDF"
                  className="px-2.5 py-1.5 text-[#9BA0AA] transition-colors hover:text-[#F4F2EE] disabled:opacity-35"
                >
                  +
                </button>
              </div>
            )}

            {/* Open in New Tab Icon Button */}
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noreferrer"
              aria-label="Open resume.pdf in new tab"
              title="Open in new tab"
              className="inline-flex items-center justify-center border border-white/[0.12] bg-[#141416] p-2 text-[#9BA0AA] transition-colors hover:border-white/30 hover:text-[#F4F2EE]"
            >
              <svg
                viewBox="0 0 16 16"
                className="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                aria-hidden="true"
              >
                <path d="M9.5 2.5H13.5V6.5" />
                <path d="M13.5 2.5L7 9" />
                <path d="M11.5 9V13.5H2.5V4.5H7" />
              </svg>
            </a>

            {/* Prominent Download PDF Button */}
            <a
              href="/resume.pdf"
              download="resume.pdf"
              className="inline-flex items-center gap-1.5 border border-[#D94E28] bg-[#D94E28] px-3.5 py-1.5 font-mono text-[11px] tracking-[0.1em] uppercase text-white transition-opacity hover:opacity-90"
            >
              <span>DOWNLOAD PDF</span>
              <span aria-hidden="true">↓</span>
            </a>

            {/* Close Modal Button */}
            <button
              type="button"
              onClick={() => setResumeOpen(false)}
              aria-label="Close resume modal"
              className="border border-white/[0.12] bg-[#141416] px-2.5 py-1.5 font-mono text-[11px] tracking-[0.1em] uppercase text-[#9BA0AA] transition-colors hover:border-white/30 hover:text-[#F4F2EE]"
            >
              ESC
            </button>
          </div>
        </div>

        {/* Mobile Native PDF Fallback vs Desktop Canvas Viewport */}
        {isMobile ? (
          <div className="flex flex-col items-center justify-center gap-5 bg-[#0D0D0F] px-6 py-14 text-center">
            <p className="font-mono text-xs tracking-[0.14em] uppercase text-[#9BA0AA]">
              MOBILE PDF VIEWER
            </p>
            <p className="max-w-[34ch] text-sm leading-relaxed text-[#D8DCE3]">
              Open the document directly in your browser&apos;s native PDF
              viewer or download a copy.
            </p>
            <div className="flex w-full max-w-[280px] flex-col gap-3">
              <a
                href="/resume.pdf"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 border border-[#D94E28] bg-[#D94E28] px-4 py-3 font-mono text-xs tracking-[0.12em] uppercase text-white"
              >
                <span>OPEN RESUME.PDF</span>
                <span aria-hidden="true">↗</span>
              </a>
              <a
                href="/resume.pdf"
                download="resume.pdf"
                className="inline-flex items-center justify-center gap-2 border border-white/[0.16] bg-[#141416] px-4 py-3 font-mono text-xs tracking-[0.12em] uppercase text-[#F4F2EE]"
              >
                <span>DOWNLOAD PDF</span>
                <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
        ) : (
          <div
            ref={scrollFrameRef}
            className="relative h-[74vh] w-full overflow-auto bg-[#0D0D0F] p-4 sm:p-6"
            data-lenis-prevent="true"
          >
            {pdfStatus === "loading" && (
              <div className="flex h-full items-center justify-center font-mono text-xs tracking-[0.16em] uppercase text-[#9BA0AA]">
                RENDERING RESUME.PDF...
              </div>
            )}

            {pdfStatus === "error" && (
              <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#9BA0AA]">
                  UNABLE TO RENDER INLINE PREVIEW
                </p>
                <a
                  href="/resume.pdf"
                  download="resume.pdf"
                  className="border border-[#D94E28] bg-[#D94E28] px-4 py-2 font-mono text-xs text-white"
                >
                  DOWNLOAD RESUME.PDF ↓
                </a>
              </div>
            )}

            <div
              ref={pagesHostRef}
              className="flex flex-col items-center gap-6"
            />
          </div>
        )}
      </div>
    </div>
  );
}
