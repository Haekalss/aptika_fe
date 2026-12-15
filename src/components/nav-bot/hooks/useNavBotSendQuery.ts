"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import { useRouter } from "next/navigation";
import type { NavHistoryMessage } from "@/lib/nav-bot/llm/history";
import { NAV_SUCCESS_REPLIES } from "@/lib/nav-bot/routing/keywords";
import { matchNavigationIntent } from "@/lib/nav-bot/routing/matcher";
import type { NavRouteItem, UserRole } from "@/lib/nav-bot/routing/route-registry";
import { requestChatStream, requestMatchedReply } from "../utils/nav-bot-stream";
import {
  ChatMessage,
  createSendGuard,
  getCurrentTime,
  getNow,
  MAX_SESSION_MS,
  nextMessageId,
  pickRandomReply,
  type SendGuard,
} from "../utils/nav-bot-utils";

interface UseNavBotSendQueryOptions {
  role: UserRole;
  sessionExpiresAt: number | null;
  setSessionExpiresAt: Dispatch<SetStateAction<number | null>>;
  setLastActivityAt: Dispatch<SetStateAction<number | null>>;
  setInput: Dispatch<SetStateAction<string>>;
  setIsTyping: Dispatch<SetStateAction<boolean>>;
  setMessages: Dispatch<SetStateAction<ChatMessage[]>>;
  appendHistory: (role: "user" | "assistant", content: string) => void;
  upsertLastAssistantHistory: (content: string) => void;
  snapshotHistory: () => NavHistoryMessage[];
  navigateTo: (route: NavRouteItem) => void;
  handleShortFormIntent: (shortFormKey: string) => void;
}

/** Alur pengiriman query NavBot: match lokal dulu, lalu jalur matched/chat server. */
export function useNavBotSendQuery(options: UseNavBotSendQueryOptions) {
  const router = useRouter();
  const {
    role,
    sessionExpiresAt,
    setSessionExpiresAt,
    setLastActivityAt,
    setInput,
    setIsTyping,
    setMessages,
    appendHistory,
    upsertLastAssistantHistory,
    snapshotHistory,
    navigateTo,
    handleShortFormIntent,
  } = options;

  const [sendGuard] = useState<SendGuard>(createSendGuard);
  const [isSending, setIsSending] = useState(false);

  const sendQuery = async (query: string) => {
    if (!sendGuard.tryAcquire()) return;
    setIsSending(true);
    try {
    const now = getNow();
    if (!sessionExpiresAt) setSessionExpiresAt(now + MAX_SESSION_MS);
    setLastActivityAt(now);
    setMessages((prev) => [...prev, { id: nextMessageId("u"), sender: "user", text: query, time: getCurrentTime() }]);
    setInput("");
    setIsTyping(true);
    const priorHistory = snapshotHistory();
    appendHistory("user", query);

    const result = matchNavigationIntent(query, role);
    if (result.status === "short_form" && result.shortFormKey) return handleShortFormIntent(result.shortFormKey);
    if (result.status === "matched" && result.target) {
      const target = result.target;
      router.prefetch(target.path);
      const fallback = pickRandomReply(NAV_SUCCESS_REPLIES).replace("{title}", target.title);
      const replyMsgId = nextMessageId("b");
      setIsTyping(false);
      setMessages((prev) => [...prev, { id: replyMsgId, sender: "bot", text: fallback, time: getCurrentTime() }]);
      appendHistory("assistant", fallback);
      // Navigasi langsung: jangan menunggu kalimat LLM selesai dibuat.
      navigateTo(target);
      void requestMatchedReply(query, role, target, fallback).then((replyText) => {
        if (replyText && replyText !== fallback) {
          upsertLastAssistantHistory(replyText);
          setMessages((prev) => prev.map((m) => (m.id === replyMsgId ? { ...m, text: replyText } : m)));
        }
      });
      return;
    }

    // Balasan terminal (smalltalk sapaan): jawab lokal, tanpa panggilan server/LLM.
    if (result.status === "chat" && result.terminalReply && result.reply) {
      setIsTyping(false);
      appendHistory("assistant", result.reply);
      setMessages((prev) => [...prev, { id: nextMessageId("b"), sender: "bot", text: result.reply!, time: getCurrentTime() }]);
      return;
    }

    const fallbackText = result.reply || "Hmm, saya belum menemukan halaman itu untuk role Anda. Coba ketik misalnya: 'tambah aset', 'notulen', atau 'spd'.";
    await requestChatStream(
      query, role, fallbackText,
      (text) => { setIsTyping(false); appendHistory("assistant", text); setMessages((prev) => [...prev, { id: nextMessageId("b"), sender: "bot", text, time: getCurrentTime(), suggestions: result.suggestions }]); },
      () => { const id = nextMessageId("b"); setIsTyping(false); setMessages((prev) => [...prev, { id, sender: "bot", text: "", time: getCurrentTime(), suggestions: result.suggestions }]); return id; },
      (id, text) => { upsertLastAssistantHistory(text); setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, text } : m))); },
      (payload) => {
        // Keputusan terstruktur server menang atas tebakan lokal.
        if (payload.status === "short_form" && payload.shortFormKey) {
          handleShortFormIntent(payload.shortFormKey);
          return true;
        }
        if (payload.status === "matched" && payload.target) {
          const target = payload.target;
          setIsTyping(false);
          if (payload.needsConfirmation) {
            const suggestionText = payload.reply || `Mungkin yang Anda maksud halaman ${target.title}. Silakan klik untuk membuka.`;
            appendHistory("assistant", suggestionText);
            setMessages((prev) => [...prev, {
              id: nextMessageId("b"), sender: "bot",
              text: suggestionText,
              time: getCurrentTime(), suggestions: [target],
            }]);
            return true;
          }
          const navigateText = payload.reply || `Saya arahkan ke halaman ${target.title}.`;
          appendHistory("assistant", navigateText);
          setMessages((prev) => [...prev, {
            id: nextMessageId("b"), sender: "bot",
            text: navigateText,
            time: getCurrentTime(),
          }]);
          navigateTo(target);
          return true;
        }
        if (payload.status === "ambiguous" && payload.suggestions && payload.suggestions.length > 0) {
          setIsTyping(false);
          const ambiguousText = payload.reply || "Maksud Anda halaman berikut? Silakan pilih:";
          appendHistory("assistant", ambiguousText);
          setMessages((prev) => [...prev, {
            id: nextMessageId("b"), sender: "bot",
            text: ambiguousText,
            time: getCurrentTime(), suggestions: payload.suggestions,
          }]);
          return true;
        }
        return false;
      },
      priorHistory
    );
    } finally {
      sendGuard.release();
      setIsSending(false);
    }
  };

  return { isSending, sendQuery };
}
