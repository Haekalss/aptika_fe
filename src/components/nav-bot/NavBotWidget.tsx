"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { NavRouteItem, UserRole } from "@/lib/nav-bot/routing/route-registry";
import NavBotHeader from "./ui/NavBotHeader";
import NavBotInput from "./ui/NavBotInput";
import NavBotMessageList from "./ui/NavBotMessageList";
import { useNavBotHistory } from "./hooks/useNavBotHistory";
import { useNavBotMiniForm } from "./hooks/useNavBotMiniForm";
import { useNavBotSendQuery } from "./hooks/useNavBotSendQuery";
import {
  ChatMessage,
  getNow,
  IDLE_TIMEOUT_MS,
  MAX_SESSION_MS,
  WELCOME_MESSAGE,
} from "./utils/nav-bot-utils";

export default function NavBotWidget() {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const initialized = useAuthStore((state) => state.initialized);

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [sessionExpiresAt, setSessionExpiresAt] = useState<number | null>(null);
  const [lastActivityAt, setLastActivityAt] = useState<number | null>(null);
  const [isTyping, setIsTyping] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const listEndRef = useRef<HTMLDivElement>(null);

  const resetFormRef = useRef<(() => void) | null>(null);

  const resetConversation = useCallback(() => {
    setMessages([WELCOME_MESSAGE]);
    setSessionExpiresAt(null);
    setLastActivityAt(null);
    setInput("");
    resetFormRef.current?.();
  }, []);

  const { appendHistory, upsertLastAssistantHistory, snapshotHistory, resetHistory } =
    useNavBotHistory(user?.id ?? null, resetConversation);

  const {
    activeFormMsgId,
    formValues,
    setFormValues,
    dynamicFormOptions,
    isSubmittingForm,
    handleMiniFormSubmit,
    handleMiniFormCancel,
    handleShortFormIntent,
    resetFormState,
  } = useNavBotMiniForm({
    pathname: pathname ?? "",
    appendHistory,
    setMessages,
    setIsTyping,
  });

  useEffect(() => {
    resetFormRef.current = resetFormState;
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    return () => clearTimeout(t);
  }, [isOpen]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen, isTyping]);

  useEffect(() => {
    if (!sessionExpiresAt || !lastActivityAt) return;
    const timer = setInterval(() => {
      const now = Date.now();
      if (now >= sessionExpiresAt || now - lastActivityAt >= IDLE_TIMEOUT_MS) {
        resetHistory();
        resetConversation();
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [sessionExpiresAt, lastActivityAt, resetHistory, resetConversation]);

  const role: UserRole = user?.role === "admin" ? "admin" : "user";

  const toggleOpen = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        const now = Date.now();
        if (!sessionExpiresAt) setSessionExpiresAt(now + MAX_SESSION_MS);
        setLastActivityAt(now);
      }
      return next;
    });
  };

  const navigateTo = (route: NavRouteItem) => {
    router.prefetch(route.path);
    setLastActivityAt(getNow());
    setInput("");
    router.push(route.path);
  };

  const { sendQuery, isSending } = useNavBotSendQuery({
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
  });

  const hasToken = mounted && Boolean(localStorage.getItem("token"));
  if (
    !mounted ||
    !initialized ||
    !user ||
    !hasToken ||
    user.role === "magang" ||
    pathname === "/" ||
    pathname === "/login" ||
    pathname?.startsWith("/portal-magang")
  ) {
    return null;
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="mb-3 w-[350px] sm:w-[400px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-950 dark:text-slate-50 shadow-2xl overflow-hidden flex flex-col transition-all duration-200">
          <NavBotHeader role={role} onClose={() => setIsOpen(false)} />

          <NavBotMessageList
            messages={messages} isTyping={isTyping} activeFormMsgId={activeFormMsgId}
            formValues={formValues} dynamicFormOptions={dynamicFormOptions} isSubmittingForm={isSubmittingForm}
            onFormChange={(name, value) => setFormValues((prev) => ({ ...prev, [name]: value }))}
            onFormSubmit={handleMiniFormSubmit} onFormCancel={handleMiniFormCancel}
            onNavigate={navigateTo} onPrefetch={(p) => router.prefetch(p)} listEndRef={listEndRef}
          />

          <NavBotInput
            input={input}
            disabled={isSending}
            inputRef={inputRef}
            onInputChange={(value) => {
              setInput(value);
              setLastActivityAt(Date.now());
            }}
            onSubmit={() => {
              const q = input.trim();
              if (q) void sendQuery(q);
            }}
          />
        </div>
      )}

      <button type="button" onClick={toggleOpen} className="w-16 h-16 rounded-full bg-white dark:bg-slate-900 border-2 border-blue-500/40 dark:border-slate-700 shadow-xl hover:scale-105 active:scale-95 transition-all duration-150 flex items-center justify-center p-2" aria-label="Buka Bot Navigasi">
        <Image src="/image/nav-bot-logo.png" alt="Navigasi" width={48} height={48} className="w-full h-full rounded-full object-contain" />
      </button>
    </div>
  );
}
