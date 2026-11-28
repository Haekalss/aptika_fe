"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight, Loader2, Send, Sparkles, X } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { matchNavigationIntent, NavMatchResult } from "@/lib/nav-bot/matcher";
import {
  MAIN_MODULES,
  MainModuleItem,
  NAV_ROUTE_REGISTRY,
  NavRouteItem,
  UserRole,
} from "@/lib/nav-bot/route-registry";

interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  suggestions?: NavRouteItem[];
}

const SMKI_GROUPS = [
  "Aset & Inventarisasi",
  "Kontrol Akses",
  "Audit & Kepatuhan",
  "Operasional & Keamanan",
];

const MAX_SESSION_MS = 5 * 60 * 1000;
const IDLE_TIMEOUT_MS = 2 * 60 * 1000;

export default function NavBotWidget() {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const initialized = useAuthStore((state) => state.initialized);

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [activeModule, setActiveModule] = useState<MainModuleItem | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessionExpiresAt, setSessionExpiresAt] = useState<number | null>(null);
  const [lastActivityAt, setLastActivityAt] = useState<number | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [redirectingTo, setRedirectingTo] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const listEndRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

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
    if (isOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [isOpen, activeModule]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen, isSearching, redirectingTo]);

  useEffect(() => {
    if (!activeModule || !sessionExpiresAt || !lastActivityAt) return;

    const timer = setInterval(() => {
      const now = Date.now();
      if (now >= sessionExpiresAt || now - lastActivityAt >= IDLE_TIMEOUT_MS) {
        setActiveModule(null);
        setMessages([]);
        setSessionExpiresAt(null);
        setLastActivityAt(null);
        setInput("");
      }
    }, 5000);

    return () => clearInterval(timer);
  }, [activeModule, sessionExpiresAt, lastActivityAt]);

  const hasToken =
    typeof window !== "undefined" && Boolean(localStorage.getItem("token"));

  if (!initialized || !user || !hasToken || pathname === "/login") {
    return null;
  }

  const role: UserRole = user.role === "admin" ? "admin" : "user";
  const visibleModules = MAIN_MODULES.filter((m) => m.allowedRoles.includes(role));

  const navigateTo = (route: NavRouteItem) => {
    router.prefetch(route.path);
    if (activeModule) {
      setLastActivityAt(Date.now());
    }
    setRedirectingTo(route.title);
    setInput("");
    setTimeout(() => {
      setRedirectingTo(null);
      router.push(route.path);
    }, 300);
  };

  const openModuleChat = (mod: MainModuleItem) => {
    const moduleRoutes = NAV_ROUTE_REGISTRY.filter(
      (r) =>
        r.allowedRoles.includes(role) &&
        mod.prefixes.some((prefix) => r.path.startsWith(prefix))
    );

    const now = Date.now();
    setActiveModule(mod);
    setSessionExpiresAt(now + MAX_SESSION_MS);
    setLastActivityAt(now);
    setInput("");
    setMessages([
      {
        id: `mod-${mod.id}-${now}`,
        sender: "bot",
        text: `Anda berada di menu ${mod.title}. Pilih halaman di bawah atau ketik tujuan Anda:`,
        suggestions: moduleRoutes.slice(0, 8),
      },
    ]);
  };

  const backToMainMenu = () => {
    setActiveModule(null);
    setMessages([]);
    setSessionExpiresAt(null);
    setLastActivityAt(null);
    setInput("");
  };

  const sendQuery = async (query: string) => {
    if (activeModule) {
      setLastActivityAt(Date.now());
    }

    const userMsg: ChatMessage = {
      id: `${Date.now()}-u`,
      sender: "user",
      text: query,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsSearching(true);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    let result: NavMatchResult;
    try {
      const res = await fetch("/api/nav-bot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, role }),
        signal: controller.signal,
      });
      result = await res.json();
    } catch {
      result = matchNavigationIntent(query, role);
    } finally {
      setIsSearching(false);
    }

    if (result.status === "matched" && result.target) {
      navigateTo(result.target);
      return;
    }

    let botMsg: ChatMessage;
    if (result.status === "ambiguous" && result.suggestions.length > 0) {
      result.suggestions.forEach((s) => router.prefetch(s.path));
      botMsg = {
        id: `${Date.now()}-b`,
        sender: "bot",
        text: "Pilih halaman tujuan Anda:",
        suggestions: result.suggestions,
      };
    } else {
      botMsg = {
        id: `${Date.now()}-b`,
        sender: "bot",
        text: "Halaman tidak ditemukan atau tidak tersedia untuk role Anda. Coba kata kunci lain.",
      };
    }

    setMessages((prev) => [...prev, botMsg]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = input.trim();
    if (!query || isSearching) return;
    await sendQuery(query);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="mb-3 w-80 sm:w-96 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-950 dark:text-slate-50 shadow-2xl overflow-hidden flex flex-col transition-all duration-200">
          {/* Header shadcn style */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-900 text-white">
            <div className="flex items-center gap-2.5">
              {activeModule ? (
                <button
                  type="button"
                  onClick={backToMainMenu}
                  className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors"
                  aria-label="Kembali ke Menu Utama"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Menu</span>
                </button>
              ) : (
                <img
                  src="/image/nav-bot-logo.png"
                  alt="Bot Navigasi"
                  className="w-8 h-8 rounded-full object-contain bg-white p-0.5 shadow-sm"
                />
              )}
              <div>
                <p className="text-sm font-semibold leading-none tracking-tight flex items-center gap-1.5">
                  {activeModule ? activeModule.title : "Bot Navigasi Aptika"}
                  <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Role: {role} • Ctrl+K
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Tutup bot navigasi"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {!activeModule ? (
            <div className="p-3 bg-slate-50/70 dark:bg-slate-900/50 space-y-2 max-h-80 overflow-y-auto">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 px-0.5">
                Pilih modul layanan atau ketik langsung tujuan Anda:
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {visibleModules.map((mod) => (
                  <button
                    key={mod.id}
                    type="button"
                    onMouseEnter={() => router.prefetch(mod.defaultPath)}
                    onClick={() => openModuleChat(mod)}
                    className="group w-full text-left px-3 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500/60 hover:shadow-sm active:scale-[0.99] transition-all duration-150 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {mod.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {mod.description}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {activeModule.id === "smki" && (
                <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Grup:
                  </span>
                  {SMKI_GROUPS.map((grp) => (
                    <button
                      key={grp}
                      type="button"
                      onClick={() => sendQuery(grp)}
                      className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 hover:bg-blue-50 dark:bg-slate-800 dark:hover:bg-blue-950/60 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-300 hover:border-blue-300 transition-all active:scale-95"
                    >
                      {grp}
                    </button>
                  ))}
                </div>
              )}

              <div className="h-64 overflow-y-auto p-3 space-y-2.5 text-sm bg-slate-50/50 dark:bg-slate-950">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.sender === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-lg px-3 py-2 text-xs leading-relaxed shadow-xs ${
                        msg.sender === "user"
                          ? "bg-blue-600 text-white"
                          : "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      {msg.text}
                    </div>

                    {msg.suggestions && msg.suggestions.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5 max-w-[95%]">
                        {msg.suggestions.map((s) => (
                          <button
                            key={s.path}
                            type="button"
                            onMouseEnter={() => router.prefetch(s.path)}
                            onClick={() => navigateTo(s)}
                            className="text-left text-xs px-2.5 py-1.5 rounded-md bg-white hover:bg-blue-50 dark:bg-slate-900 dark:hover:bg-blue-950/50 text-slate-800 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-300 border border-slate-200 dark:border-slate-800 hover:border-blue-400 shadow-xs active:scale-95 transition-all duration-150"
                          >
                            <span className="font-medium block">{s.title}</span>
                            <span className="block text-[10px] text-slate-400">
                              {s.path}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {/* Animasi saat user mengetik / bot mencari */}
                {isSearching && (
                  <div className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce" />
                  </div>
                )}

                {/* Animasi saat redirect ke halaman tujuan */}
                {redirectingTo && (
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs animate-pulse">
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                    <span className="font-medium">Mengarahkan ke {redirectingTo}...</span>
                  </div>
                )}

                <div ref={listEndRef} />
              </div>
            </>
          )}

          {/* Input footer shadcn style */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 p-2.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (activeModule) setLastActivityAt(Date.now());
              }}
              placeholder={
                activeModule
                  ? `Cari di ${activeModule.title}...`
                  : "Ketik tujuan (misal: nodin, cctv, spd)..."
              }
              className="flex-1 h-9 text-xs px-3 rounded-md border border-slate-200 dark:border-slate-800 bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all"
            />
            <button
              type="submit"
              disabled={isSearching || !input.trim()}
              className="inline-flex items-center justify-center h-9 px-3 rounded-md bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:pointer-events-none text-white text-xs font-medium shadow-xs active:scale-95 transition-all"
              aria-label="Kirim"
            >
              {isSearching ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-16 h-16 rounded-full bg-white dark:bg-slate-900 border-2 border-blue-500/40 dark:border-slate-700 shadow-xl hover:scale-105 active:scale-95 transition-all duration-150 flex items-center justify-center p-2"
        aria-label="Buka Bot Navigasi"
      >
        <img
          src="/image/nav-bot-logo.png"
          alt="Navigasi"
          className="w-full h-full rounded-full object-contain"
        />
      </button>
    </div>
  );
}
