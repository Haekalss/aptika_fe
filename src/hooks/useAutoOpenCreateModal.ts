"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";

export function useAutoOpenCreateModal(onOpen: () => void) {
  const searchParams = useSearchParams();
  const onOpenRef = useRef(onOpen);
  const triggeredKeyRef = useRef<string | null>(null);

  useEffect(() => {
    onOpenRef.current = onOpen;
  }, [onOpen]);

  useEffect(() => {
    const action = searchParams.get("action");
    const createId = searchParams.get("createId");
    const currentKey = `${action ?? ""}:${createId ?? ""}`;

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
  }, [searchParams]);
}
