import { useCallback, useRef } from "react";

export function useViewportScrollLock() {
  const unlockRef = useRef<(() => void) | null>(null);

  return useCallback((node: HTMLDivElement | null) => {
    if (unlockRef.current) {
      unlockRef.current();
      unlockRef.current = null;
    }
    if (!node) return;

    const saved: { el: HTMLElement; overflowY: string; scrollTop: number }[] = [];
    const lock = (el: HTMLElement) => {
      saved.push({ el, overflowY: el.style.overflowY, scrollTop: el.scrollTop });
      el.scrollTop = 0;
      el.style.overflowY = "hidden";
    };

    lock(document.documentElement);
    lock(document.body);

    let el: HTMLElement | null = node.parentElement;
    while (el && el !== document.body) {
      const overflowY = window.getComputedStyle(el).overflowY;
      if (overflowY === "auto" || overflowY === "scroll") lock(el);
      el = el.parentElement;
    }

    window.scrollTo(0, 0);
    node.style.overflowY = "auto";
    node.style.overscrollBehavior = "contain";

    const fit = () => {
      const top = node.getBoundingClientRect().top;
      node.style.maxHeight = `${Math.max(240, window.innerHeight - top - 16)}px`;
    };
    fit();

    const t1 = window.setTimeout(fit, 150);
    const t2 = window.setTimeout(fit, 600);
    window.addEventListener("resize", fit);
    window.addEventListener("orientationchange", fit);

    unlockRef.current = () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("resize", fit);
      window.removeEventListener("orientationchange", fit);
      node.style.maxHeight = "";
      node.style.overflowY = "";
      node.style.overscrollBehavior = "";
      saved.forEach(({ el: sEl, overflowY, scrollTop }) => {
        sEl.style.overflowY = overflowY;
        sEl.scrollTop = scrollTop;
      });
    };
  }, []);
}
