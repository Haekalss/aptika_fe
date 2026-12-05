"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

interface UseGlidingPillOptions {
  activeRootKey: string | null;
  activeChildKey: string | null;
  isFocused: boolean;
  expandedModuleId: string | null;
  itemCount: number;
}

/**
 * Encapsulates GPU-accelerated gliding active pill positioning (root & child menus)
 * with window resize/zoom recalculation and zero extra React re-renders.
 */
export function useGlidingPill({
  activeRootKey,
  activeChildKey,
  isFocused,
  expandedModuleId,
  itemCount,
}: UseGlidingPillOptions) {
  const navRef = useRef<HTMLElement>(null);
  const rootPillRef = useRef<HTMLSpanElement>(null);
  const rootItemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const childListRef = useRef<HTMLUListElement>(null);
  const childPillRef = useRef<HTMLSpanElement>(null);
  const childItemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [resizeTick, setResizeTick] = useState(0);

  useEffect(() => {
    const onResize = () => setResizeTick((t) => t + 1);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useLayoutEffect(() => {
    const pill = rootPillRef.current;
    const navEl = navRef.current;
    if (!pill || !navEl) return;

    const target = activeRootKey ? rootItemRefs.current[activeRootKey] : null;
    if (!target || (isFocused && activeRootKey !== "dashboard")) {
      pill.style.opacity = "0";
      return;
    }

    const navRect = navEl.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    pill.style.transform = `translateY(${targetRect.top - navRect.top}px)`;
    pill.style.height = `${targetRect.height}px`;
    pill.style.opacity = "1";
  }, [activeRootKey, isFocused, itemCount, resizeTick]);

  useLayoutEffect(() => {
    const pill = childPillRef.current;
    const listEl = childListRef.current;
    if (!pill || !listEl) return;

    const target = activeChildKey
      ? childItemRefs.current[activeChildKey]
      : null;
    if (!target || !isFocused) {
      pill.style.opacity = "0";
      return;
    }

    const listRect = listEl.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    const top = targetRect.top - listRect.top + listEl.scrollTop;
    pill.style.transform = `translateY(${top}px)`;
    pill.style.height = `${targetRect.height}px`;
    pill.style.opacity = "1";
  }, [activeChildKey, isFocused, expandedModuleId, resizeTick]);

  const setRootItemRef = (key: string) => (el: HTMLButtonElement | null) => {
    rootItemRefs.current[key] = el;
  };

  const setChildItemRef = (key: string) => (el: HTMLButtonElement | null) => {
    childItemRefs.current[key] = el;
  };

  return {
    navRef,
    rootPillRef,
    setRootItemRef,
    childListRef,
    childPillRef,
    setChildItemRef,
  };
}
