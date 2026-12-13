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

    // Hanya action=create yang membuka modal. createId TIDAK lagi
    // memicu klik DOM arbitrer dari parameter URL (keamanan tautan).
    if (action === "create" && triggeredKeyRef.current !== currentKey) {
      triggeredKeyRef.current = currentKey;
      onOpenRef.current();
    }
  }, [pathname]);
}
