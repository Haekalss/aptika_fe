"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Send, Sparkles, X } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { NAV_SUCCESS_REPLIES } from "@/lib/nav-bot/keywords";
import { SHORT_FORM_HANDLERS } from "@/lib/nav-bot/form-handlers";
import { matchNavigationIntent } from "@/lib/nav-bot/matcher";
import { NavRouteItem, UserRole } from "@/lib/nav-bot/route-registry";
import NavBotMessageList from "./NavBotMessageList";
import { requestChatStream, requestMatchedReply } from "./nav-bot-stream";
import {
  ChatMessage,
  getCurrentTime,
  getNow,
  IDLE_TIMEOUT_MS,
  MAX_SESSION_MS,
  nextMessageId,
  pickRandomReply,
  WELCOME_MESSAGE,
} from "./nav-bot-utils";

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
  const [activeFormMsgId, setActiveFormMsgId] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [dynamicFormOptions, setDynamicFormOptions] = useState<Record<string, string[]>>({});
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const listEndRef = useRef<HTMLDivElement>(null);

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
    if (typeof window === "undefined") return;
    const createId = new URLSearchParams(window.location.search).get("createId");
    if (!createId) return;
    const timer = setTimeout(() => document.getElementById(createId)?.click(), 350);
    return () => clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (!sessionExpiresAt || !lastActivityAt) return;
    const timer = setInterval(() => {
      const now = Date.now();
      if (now >= sessionExpiresAt || now - lastActivityAt >= IDLE_TIMEOUT_MS) {
        setMessages([WELCOME_MESSAGE]);
        setSessionExpiresAt(null);
        setLastActivityAt(null);
        setInput("");
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [sessionExpiresAt, lastActivityAt]);

  const hasToken = mounted && Boolean(localStorage.getItem("token"));
  if (!mounted || !initialized || !user || !hasToken || pathname === "/" || pathname === "/login") {
    return null;
  }

  const role: UserRole = user.role === "admin" ? "admin" : "user";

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

  const handleMiniFormSubmit = async (formKey: string) => {
    const formCfg = SHORT_FORM_HANDLERS[formKey];
    if (!formCfg || isSubmittingForm) return;
    setIsSubmittingForm(true);
    try {
      await formCfg.submit(formValues);
      setActiveFormMsgId(null);
      setFormValues({});
      setMessages((prev) => [...prev, { id: nextMessageId("b"), sender: "bot", text: `Data ${formCfg.title} berhasil disimpan! Mengarahkan ke halaman daftar...`, time: getCurrentTime() }]);
      window.dispatchEvent(new CustomEvent("navbot:data-created", { detail: { path: formCfg.redirectPath } }));
      if (pathname === formCfg.redirectPath) router.refresh();
      else { router.prefetch(formCfg.redirectPath); router.push(formCfg.redirectPath); }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Gagal menyimpan data. Periksa kembali isian Anda.";
      setMessages((prev) => [...prev, { id: nextMessageId("b"), sender: "bot", text: msg, time: getCurrentTime() }]);
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleMiniFormCancel = () => {
    setActiveFormMsgId(null);
    setFormValues({});
    setMessages((prev) => [...prev, { id: nextMessageId("b"), sender: "bot", text: "Pengisian form dibatalkan. Silakan ketik tujuan lain.", time: getCurrentTime() }]);
  };

  const handleShortFormIntent = (shortFormKey: string) => {
    setTimeout(() => {
      setIsTyping(false);
      const formCfg = SHORT_FORM_HANDLERS[shortFormKey];
      if (!formCfg) return;
      const initialValues: Record<string, string> = {};
      for (const f of formCfg.fields) initialValues[f.name] = f.type === "select" && f.options?.[0] ? f.options[0] : "";
      const formMsgId = nextMessageId("b");
      setDynamicFormOptions({});
      setFormValues(initialValues);
      setActiveFormMsgId(formMsgId);
      formCfg.loadOptions?.().then((opts) => {
        setDynamicFormOptions(opts);
        setFormValues((prev) => {
          const next = { ...prev };
          for (const [k, list] of Object.entries(opts)) if (!next[k] && list[0]) next[k] = list[0];
          return next;
        });
      }).catch(() => {});
      setMessages((prev) => [...prev, { id: formMsgId, sender: "bot", text: `Silakan isi form ${formCfg.title} di bawah ini:`, time: getCurrentTime(), formKey: formCfg.key }]);
    }, 80);
  };

  const sendQuery = (query: string) => {
    const now = getNow();
    if (!sessionExpiresAt) setSessionExpiresAt(now + MAX_SESSION_MS);
    setLastActivityAt(now);
    setMessages((prev) => [...prev, { id: nextMessageId("u"), sender: "user", text: query, time: getCurrentTime() }]);
    setInput("");
    setIsTyping(true);

    const result = matchNavigationIntent(query, role);
    if (result.status === "short_form" && result.shortFormKey) return handleShortFormIntent(result.shortFormKey);
    if (result.status === "matched" && result.target) {
      const target = result.target;
      router.prefetch(target.path);
      const fallback = pickRandomReply(NAV_SUCCESS_REPLIES).replace("{title}", target.title);
      void requestMatchedReply(query, role, target, fallback).then((replyText) => {
        setIsTyping(false);
        setMessages((prev) => [...prev, { id: nextMessageId("b"), sender: "bot", text: replyText, time: getCurrentTime() }]);
        navigateTo(target);
      });
      return;
    }

    const fallbackText = result.reply || "Hmm, saya belum menemukan halaman itu untuk role Anda. Coba ketik misalnya: 'tambah aset', 'notulen', atau 'spd'.";
    void requestChatStream(
      query, role, fallbackText,
      (text) => { setIsTyping(false); setMessages((prev) => [...prev, { id: nextMessageId("b"), sender: "bot", text, time: getCurrentTime(), suggestions: result.suggestions }]); },
      () => { const id = nextMessageId("b"); setIsTyping(false); setMessages((prev) => [...prev, { id, sender: "bot", text: "", time: getCurrentTime(), suggestions: result.suggestions }]); return id; },
      (id, text) => setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, text } : m)))
    );
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="mb-3 w-[350px] sm:w-[400px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-950 dark:text-slate-50 shadow-2xl overflow-hidden flex flex-col transition-all duration-200">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <Image src="/image/nav-bot-logo.png" alt="Bot Navigasi" width={36} height={36} className="w-9 h-9 rounded-full object-contain bg-white p-0.5 shadow-sm" />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-900" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold tracking-tight">Asisten Navigasi Aptika</span>
                  <Sparkles className="w-3.5 h-3.5 text-blue-300" />
                </div>
                <p className="text-[11px] text-emerald-300/90">Online • {role} • Ctrl+K</p>
              </div>
            </div>
            <button type="button" onClick={() => setIsOpen(false)} className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors" aria-label="Tutup">
              <X className="w-4 h-4" />
            </button>
          </div>

          <NavBotMessageList
            messages={messages} isTyping={isTyping} activeFormMsgId={activeFormMsgId}
            formValues={formValues} dynamicFormOptions={dynamicFormOptions} isSubmittingForm={isSubmittingForm}
            onFormChange={(name, value) => setFormValues((prev) => ({ ...prev, [name]: value }))}
            onFormSubmit={handleMiniFormSubmit} onFormCancel={handleMiniFormCancel}
            onNavigate={navigateTo} onPrefetch={(p) => router.prefetch(p)} listEndRef={listEndRef}
          />

          <form onSubmit={(e) => { e.preventDefault(); const q = input.trim(); if (q) sendQuery(q); }} className="flex items-center gap-2 p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
            <input ref={inputRef} type="text" value={input} onChange={(e) => { setInput(e.target.value); setLastActivityAt(Date.now()); }} placeholder="Ketik tujuan (misal: tambah aset, nodin)..." className="flex-1 h-9 text-xs px-3.5 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all" />
            <button type="submit" disabled={!input.trim()} className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:pointer-events-none text-white shadow-xs active:scale-95 transition-all shrink-0" aria-label="Kirim">
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      <button type="button" onClick={toggleOpen} className="w-16 h-16 rounded-full bg-white dark:bg-slate-900 border-2 border-blue-500/40 dark:border-slate-700 shadow-xl hover:scale-105 active:scale-95 transition-all duration-150 flex items-center justify-center p-2" aria-label="Buka Bot Navigasi">
        <Image src="/image/nav-bot-logo.png" alt="Navigasi" width={48} height={48} className="w-full h-full rounded-full object-contain" />
      </button>
    </div>
  );
}
