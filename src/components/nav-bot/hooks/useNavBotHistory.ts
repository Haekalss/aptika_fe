"use client";

import { useCallback, useEffect, useRef } from "react";
import { NavHistoryMessage, truncateNavHistory } from "@/lib/nav-bot/llm/history";

/**
 * Riwayat percakapan NavBot untuk konteks LLM (client-side saja).
 * Reset otomatis saat user berganti di tab yang sama; reset sesi
 * (5 mnt/idle) dipanggil widget lewat resetHistory().
 */
export function useNavBotHistory(userId: number | null, onReset?: () => void) {
  const historyRef = useRef<NavHistoryMessage[]>([]);
  const prevUserIdRef = useRef<number | null>(null);
  const onResetRef = useRef(onReset);
  useEffect(() => {
    onResetRef.current = onReset;
  });

  useEffect(() => {
    if (prevUserIdRef.current !== null && prevUserIdRef.current !== userId) {
      historyRef.current = [];
      onResetRef.current?.();
    }
    prevUserIdRef.current = userId;
  }, [userId]);

  const appendHistory = useCallback((role: "user" | "assistant", content: string) => {
    if (!content.trim()) return;
    historyRef.current = truncateNavHistory([...historyRef.current, { role, content }]);
  }, []);

  const upsertLastAssistantHistory = useCallback((content: string) => {
    const next = [...historyRef.current];
    const last = next[next.length - 1];
    if (last?.role === "assistant") next[next.length - 1] = { role: "assistant", content };
    else if (content.trim()) next.push({ role: "assistant", content });
    historyRef.current = truncateNavHistory(next);
  }, []);

  const snapshotHistory = useCallback(() => truncateNavHistory(historyRef.current), []);

  const resetHistory = useCallback(() => {
    historyRef.current = [];
  }, []);

  return { appendHistory, upsertLastAssistantHistory, snapshotHistory, resetHistory };
}
