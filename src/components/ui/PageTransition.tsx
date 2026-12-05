"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";

interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Reusable app-wide route entrance transition.
 * Automatically animates smoothly whenever the Next.js pathname changes.
 */
export function PageTransition({ children, className = "" }: PageTransitionProps) {
  const pathname = usePathname();

  return (
    <div key={pathname} className={`page-enter-transition ${className}`}>
      {children}
    </div>
  );
}

interface TransitionLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  tabIndex?: number;
  onBeforeNavigate?: () => void;
  delayMs?: number;
}

/**
 * Reusable navigation link with optional smooth exit animation before routing.
 */
export function TransitionLink({
  href,
  children,
  className = "",
  tabIndex,
  onBeforeNavigate,
  delayMs = 220,
}: TransitionLinkProps) {
  const router = useRouter();
  const [navigating, setNavigating] = useState(false);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    if (navigating) return;

    setNavigating(true);
    onBeforeNavigate?.();

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || delayMs <= 0) {
      router.push(href);
      return;
    }

    window.setTimeout(() => {
      router.push(href);
    }, delayMs);
  };

  return (
    <a
      href={href}
      tabIndex={tabIndex}
      onClick={handleClick}
      aria-busy={navigating || undefined}
      className={className}
    >
      {children}
    </a>
  );
}
