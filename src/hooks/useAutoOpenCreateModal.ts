"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export function useAutoOpenCreateModal(onOpen: () => void) {
  const pathname = usePathname();
  const onOpenRef = useRef(onOpen);
  const triggeredKeyRef = useRef<string | null>(null);

  useEffect(() => {
    onOpenRef.current = onOpen;
  }, [onOpen]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const action = params.get("action");
    const createId = params.get("createId");
    const currentKey = `${pathname}:${action ?? ""}:${createId ?? ""}`;

    if ((action === "create" || createId) && triggeredKeyRef.current !== currentKey) {
      triggeredKeyRef.current = currentKey;
      if (action === "create") {
        onOpenRef.current();
      } else if (createId) {
        const timer = setTimeout(() => {
          document.getElementById(createId)?.click();
        }, 150);
        return () => clearTimeout(timer);
      }
    }
  }, [pathname]);
}
