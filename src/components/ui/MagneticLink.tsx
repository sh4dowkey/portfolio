"use client";

import { useRef } from "react";
import Link from "next/link";
import { useSceneStore } from "@/store/useSceneStore";

interface MagneticLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  external?: boolean;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  ariaLabel?: string;
}

export function MagneticLink({
  href,
  children,
  className = "",
  external = false,
  onClick,
  ariaLabel,
}: MagneticLinkProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const reducedMotion = useSceneStore((s) => s.reducedMotion);

  const onPointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (reducedMotion || e.pointerType === "touch" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
    ref.current.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
  };

  const onPointerLeave = () => {
    if (!ref.current) return;
    ref.current.style.transform = "translate3d(0, 0, 0)";
  };

  const baseClass = `group relative inline-flex items-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${className}`;

  const underlineEl = (
    <span
      className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#D94E28] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
      aria-hidden="true"
    />
  );

  if (external) {
    return (
      <a
        ref={ref}
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label={ariaLabel}
        onClick={onClick}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        className={baseClass}
      >
        {children}
        {underlineEl}
      </a>
    );
  }

  return (
    <Link
      ref={ref}
      href={href}
      aria-label={ariaLabel}
      onClick={onClick}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={baseClass}
    >
      {children}
      {underlineEl}
    </Link>
  );
}
