import Link from "next/link";
import NotFoundBackdrop from "@/components/canvas/NotFoundBackdrop";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="relative min-h-[100dvh] h-[100dvh] w-full overflow-hidden bg-[#141413] text-[#E3EBEB] select-none"
    >
      {/* Full-bleed non-interactive particle canvas */}
      <div
        className="absolute inset-0 z-0 pointer-events-none"
        aria-hidden="true"
      >
        <NotFoundBackdrop />
        {/* Subtle bottom-left scrim for text contrast */}
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_85%_50%_at_25%_90%,rgba(20,20,19,0.9)_0%,rgba(20,20,19,0.45)_50%,transparent_82%)]"
          aria-hidden="true"
        />
      </div>

      {/* Bottom-left editorial copy and pill CTA */}
      <section
        id="not-found"
        className="relative z-10 flex flex-col justify-end min-h-[100dvh] h-[100dvh] w-full px-6 sm:px-12 md:px-16 pb-10 pt-24 sm:py-16 md:py-20 gap-5 sm:gap-6 pointer-events-auto"
      >
        <h2 className="font-normal text-2xl sm:text-4xl md:text-[44px] lg:text-[48px] leading-[1.18] tracking-tight max-w-2xl lg:max-w-3xl">
          <span className="text-[#F75D3B]">Page not found</span>
          <br />
          <span className="text-[#E3EBEB]">
            The page you were looking for does not exist or has moved.
          </span>
        </h2>

        <Link
          className="relative inline-flex items-center justify-center overflow-hidden rounded-full tracking-tight cursor-pointer transition-colors duration-150 ease-out text-center outline-none focus-visible:ring-2 focus-visible:ring-[#F75D3B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141413] text-[#E3EBEB] bg-[#242627] hover:bg-[#323436] font-normal text-sm sm:text-base md:text-lg py-2.5 px-4 sm:py-3 sm:px-5 self-start"
          href="/"
        >
          <span className="relative z-10">Back to home</span>
        </Link>
      </section>
    </main>
  );
}
