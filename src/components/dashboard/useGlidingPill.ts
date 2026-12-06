"use client";

import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

interface UseGlidingPillOptions {
  activeRootKey: string | null;
  activeChildKey: string | null;
  isFocused: boolean;
  expandedModuleId: string | null;
  itemCount: number;
}

function positionPillInContainer(
  pill: HTMLSpanElement | null,
  container: HTMLElement | null,
  target: HTMLButtonElement | null,
  visible: boolean,
  wasVisible: boolean
): boolean {
  if (!pill || !container) return false;

  if (!visible || !target) {
    pill.style.opacity = "0";
    return false;
  }

  const containerRect = container.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  if (targetRect.height <= 0) {
    pill.style.opacity = "0";
    return false;
  }

  const top = Math.round(
    targetRect.top - containerRect.top + container.scrollTop
  );
  const height = Math.round(targetRect.height);

  // Snap immediately on first reveal so the pill never flies from y=0 across unrelated items
  if (!wasVisible) {
    pill.style.transition = "none";
    pill.style.transform = `translate3d(0, ${top}px, 0)`;
    pill.style.height = `${height}px`;
    // Force single layout read so transition re-enables cleanly on the next glide
    void pill.offsetHeight;
    pill.style.transition = "";
    pill.style.opacity = "1";
  } else {
    pill.style.transform = `translate3d(0, ${top}px, 0)`;
    pill.style.height = `${height}px`;
    pill.style.opacity = "1";
  }

  return true;
}

/**
 * GPU-composited (translate3d) gliding active pill controller for root & focused child lists.
 * Lives inside each list's own scroll container and auto-resyncs via ResizeObserver so the
 * active pill can never drift or misalign across transitions, resizes, or scrolling.
 */
export function useGlidingPill({
  activeRootKey,
  activeChildKey,
  isFocused,
  expandedModuleId,
  itemCount,
}: UseGlidingPillOptions) {
  const rootContainerRef = useRef<HTMLDivElement>(null);
  const rootPillRef = useRef<HTMLSpanElement>(null);
  const rootItemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const rootWasVisibleRef = useRef(false);

  const childListRef = useRef<HTMLUListElement>(null);
  const childPillRef = useRef<HTMLSpanElement>(null);
  const childItemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const childWasVisibleRef = useRef(false);

  const syncRootPill = useCallback(() => {
    const target = activeRootKey ? rootItemRefs.current[activeRootKey] : null;
    const shouldShow = Boolean(target) && (!isFocused || activeRootKey === "dashboard");
    rootWasVisibleRef.current = positionPillInContainer(
      rootPillRef.current,
      rootContainerRef.current,
      target,
      shouldShow,
      rootWasVisibleRef.current
    );
  }, [activeRootKey, isFocused]);

  const syncChildPill = useCallback(() => {
    const target = activeChildKey ? childItemRefs.current[activeChildKey] : null;
    const shouldShow = Boolean(target) && isFocused;
    childWasVisibleRef.current = positionPillInContainer(
      childPillRef.current,
      childListRef.current,
      target,
      shouldShow,
      childWasVisibleRef.current
    );
  }, [activeChildKey, isFocused]);

  // Reset child snap flag and scroll position whenever switching to a different focused module
  useLayoutEffect(() => {
    childWasVisibleRef.current = false;
    if (childListRef.current) {
      childListRef.current.scrollTop = 0;
    }
  }, [expandedModuleId]);

  useLayoutEffect(() => {
    syncRootPill();
  }, [syncRootPill, itemCount]);

  useLayoutEffect(() => {
    syncChildPill();
  }, [syncChildPill, expandedModuleId]);

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      syncRootPill();
      syncChildPill();
    });

    if (rootContainerRef.current) observer.observe(rootContainerRef.current);
    if (childListRef.current) observer.observe(childListRef.current);

    window.addEventListener("resize", syncRootPill);
    window.addEventListener("resize", syncChildPill);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", syncRootPill);
      window.removeEventListener("resize", syncChildPill);
    };
  }, [syncRootPill, syncChildPill, expandedModuleId]);

  const setRootItemRef = useCallback(
    (key: string) => (el: HTMLButtonElement | null) => {
      rootItemRefs.current[key] = el;
    },
    []
  );

  const setChildItemRef = useCallback(
    (key: string) => (el: HTMLButtonElement | null) => {
      childItemRefs.current[key] = el;
    },
    []
  );

  return {
    rootContainerRef,
    rootPillRef,
    setRootItemRef,
    childListRef,
    childPillRef,
    setChildItemRef,
  };
}
