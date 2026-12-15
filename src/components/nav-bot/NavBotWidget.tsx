"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, Send, Sparkles, X } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { NAV_SUCCESS_REPLIES } from "@/lib/nav-bot/keywords";
import { SHORT_FORM_HANDLERS } from "@/lib/nav-bot/form-handlers";
import NavBotMiniForm from "./NavBotMiniForm";
import { matchNavigationIntent } from "@/lib/nav-bot/matcher";
import { NavRouteItem, UserRole } from "@/lib/nav-bot/route-registry";

interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  time?: string;
  suggestions?: NavRouteItem[];
  formKey?: string;
}

function getCurrentTime(): string {
  return new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getGreetingByTime(name?: string): string {
  const hour = new Date().getHours();
  const sapa =
    hour < 11 ? "Selamat pagi" : hour < 15 ? "Selamat siang" : hour < 18 ? "Selamat sore" : "Selamat malam";
  const userName = name ? `, ${name}` : "";
  return `${sapa}${userName}! Mau buka halaman atau isi form apa hari ini?`;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  sender: "bot",
  text: getGreetingByTime(),
};

const MAX_SESSION_MS = 5 * 60 * 1000;
const IDLE_TIMEOUT_MS = 2 * 60 * 1000;

function getNow(): number {
  return Date.now();
}

function nextMessageId(suffix: string): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${suffix}`;
}

function pickRandomReply(replies: string[]): string {
  return replies[Math.floor(Math.random() * replies.length)];
}

export default function NavBotWidget() {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const initialized = useAuthStore((state) => state.initialized);

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [sessionExpiresAt, setSessionExpiresAt] = useState<number | null>(null);
  const [lastActivityAt, setLastActivityAt] = useState<number | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [activeFormMsgId, setActiveFormMsgId] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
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
    if (isOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen, isTyping]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const createId = params.get("createId");
    if (!createId) return;

    const timer = setTimeout(() => {
      document.getElementById(createId)?.click();
    }, 350);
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

  const hasToken =
    typeof window !== "undefined" && Boolean(localStorage.getItem("token"));

  // Hanya tampil setelah login untuk pegawai/admin (tidak muncul di halaman publik atau portal magang)
  if (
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
      setMessages((prev) => [
        ...prev,
        {
          id: nextMessageId("b"),
          sender: "bot",
          text: `Data ${formCfg.title} berhasil disimpan! Mengarahkan ke halaman daftar...`,
          time: getCurrentTime(),
        },
      ]);
      window.dispatchEvent(
        new CustomEvent("navbot:data-created", { detail: { path: formCfg.redirectPath } })
      );
      if (pathname === formCfg.redirectPath) {
        router.refresh();
      } else {
        router.prefetch(formCfg.redirectPath);
        router.push(formCfg.redirectPath);
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Gagal menyimpan data. Periksa kembali isian Anda.";
      setMessages((prev) => [
        ...prev,
        {
          id: nextMessageId("b"),
          sender: "bot",
          text: msg,
          time: getCurrentTime(),
        },
      ]);
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleMiniFormCancel = () => {
    setActiveFormMsgId(null);
    setFormValues({});
    setMessages((prev) => [
      ...prev,
      {
        id: nextMessageId("b"),
        sender: "bot",
        text: "Pengisian form dibatalkan. Silakan ketik tujuan lain.",
        time: getCurrentTime(),
      },
    ]);
  };

  const sendQuery = (query: string) => {
    const now = getNow();
    if (!sessionExpiresAt) setSessionExpiresAt(now + MAX_SESSION_MS);
    setLastActivityAt(now);

    const userMsg: ChatMessage = {
      id: nextMessageId("u"),
      sender: "user",
      text: query,
      time: getCurrentTime(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Pencocokan instan di memori & prefetch halaman tujuan selama jeda mengetik
    const result = matchNavigationIntent(query, role);
    if (result.status === "matched" && result.target) {
      router.prefetch(result.target.path);
    }

    // Kirim telemetri/hit endpoint secara non-blocking di background
    fetch("/api/nav-bot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, role }),
    }).catch(() => {});

    setTimeout(() => {
      setIsTyping(false);

      if (result.status === "short_form" && result.shortFormKey) {
        const formCfg = SHORT_FORM_HANDLERS[result.shortFormKey];
        if (formCfg) {
          const initialValues: Record<string, string> = {};
          for (const f of formCfg.fields) {
            initialValues[f.name] = f.type === "select" && f.options?.[0] ? f.options[0] : "";
          }
          const formMsgId = nextMessageId("b");
          setFormValues(initialValues);
          setActiveFormMsgId(formMsgId);
          setMessages((prev) => [
            ...prev,
            {
              id: formMsgId,
              sender: "bot",
              text: `Silakan isi form ${formCfg.title} di bawah ini:`,
              time: getCurrentTime(),
              formKey: formCfg.key,
            },
          ]);
          return;
        }
      }

      if (result.status === "matched" && result.target) {
        const replyText = pickRandomReply(NAV_SUCCESS_REPLIES).replace(
          "{title}",
          result.target.title
        );
        setMessages((prev) => [
          ...prev,
          {
            id: nextMessageId("b"),
            sender: "bot",
            text: replyText,
            time: getCurrentTime(),
          },
        ]);
        navigateTo(result.target);
        return;
      }

      const botMsg: ChatMessage =
        result.status === "chat" && result.reply
          ? {
              id: nextMessageId("b"),
              sender: "bot",
              text: result.reply,
              time: getCurrentTime(),
            }
          : {
              id: nextMessageId("b"),
              sender: "bot",
              text: "Hmm, saya belum menemukan halaman itu untuk role Anda. Coba ketik misalnya: 'tambah aset', 'notulen', atau 'spd'.",
              time: getCurrentTime(),
            };

      setMessages((prev) => [...prev, botMsg]);
    }, 80);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = input.trim();
    if (!query) return;
    sendQuery(query);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {isOpen && (
        <div className="mb-3 w-[350px] sm:w-[400px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-950 dark:text-slate-50 shadow-2xl overflow-hidden flex flex-col transition-all duration-200">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <Image
                  src="/image/nav-bot-logo.png"
                  alt="Bot Navigasi"
                  width={36}
                  height={36}
                  className="w-9 h-9 rounded-full object-contain bg-white p-0.5 shadow-sm"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-900" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-none tracking-tight flex items-center gap-1.5">
                  Asisten Navigasi Aptika
                  <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                </p>
                <p className="text-[11px] text-emerald-300/90 mt-1">
                  Online • {role} • Ctrl+K
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Tutup bot navigasi"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="h-80 overflow-y-auto p-3.5 space-y-3 text-sm bg-slate-50/70 dark:bg-slate-950">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`flex items-end gap-2 max-w-[88%] ${
                    msg.sender === "user" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  {msg.sender === "bot" && (
                    <Image
                      src="/image/nav-bot-logo.png"
                      alt="Bot"
                      width={24}
                      height={24}
                      className="w-6 h-6 rounded-full object-contain bg-white border border-slate-200 dark:border-slate-700 p-0.5 shrink-0"
                    />
                  )}
                  <div
                    className={`rounded-2xl px-3.5 py-2 text-xs leading-relaxed shadow-xs ${
                      msg.sender === "user"
                        ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-br-xs"
                        : "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-bl-xs"
                    }`}
                  >
                    <p>{msg.text}</p>
                    {msg.time && (
                      <span
                        className={`block text-[9px] mt-1 ${
                          msg.sender === "user" ? "text-blue-100/80 text-right" : "text-slate-400"
                        }`}
                      >
                        {msg.time}
                      </span>
                    )}
                  </div>
                </div>

                {msg.formKey &&
                  activeFormMsgId === msg.id &&
                  SHORT_FORM_HANDLERS[msg.formKey] && (
                    <NavBotMiniForm
                      formCfg={SHORT_FORM_HANDLERS[msg.formKey]}
                      formValues={formValues}
                      isSubmitting={isSubmittingForm}
                      onChange={(name, value) =>
                        setFormValues((prev) => ({ ...prev, [name]: value }))
                      }
                      onSubmit={() => handleMiniFormSubmit(msg.formKey!)}
                      onCancel={handleMiniFormCancel}
                    />
                  )}

                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="mt-2 ml-8 flex flex-col gap-1.5 w-[85%]">
                    {msg.suggestions.map((s) => (
                      <button
                        key={s.path}
                        type="button"
                        onMouseEnter={() => router.prefetch(s.path)}
                        onClick={() => navigateTo(s)}
                        className="group text-left text-xs px-3 py-2 rounded-xl bg-white hover:bg-blue-50/80 dark:bg-slate-900 dark:hover:bg-blue-950/50 text-slate-800 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-300 border border-slate-200 dark:border-slate-800 hover:border-blue-400 shadow-xs active:scale-[0.98] transition-all duration-150 flex items-center justify-between"
                      >
                        <div className="min-w-0 pr-2">
                          <span className="font-medium block truncate">{s.title}</span>
                          <span className="block text-[10px] text-slate-400 truncate">
                            {s.path}
                          </span>
                        </div>
                        <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-1.5 px-3 py-2 rounded-2xl rounded-bl-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.3s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.15s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce" />
              </div>
            )}

            <div ref={listEndRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setLastActivityAt(Date.now());
              }}
              placeholder="Ketik tujuan (misal: tambah aset, nodin)..."
              className="flex-1 h-9 text-xs px-3.5 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-all"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:pointer-events-none text-white shadow-xs active:scale-95 transition-all shrink-0"
              aria-label="Kirim"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={toggleOpen}
        className="w-16 h-16 rounded-full bg-white dark:bg-slate-900 border-2 border-blue-500/40 dark:border-slate-700 shadow-xl hover:scale-105 active:scale-95 transition-all duration-150 flex items-center justify-center p-2"
        aria-label="Buka Bot Navigasi"
      >
        <Image
          src="/image/nav-bot-logo.png"
          alt="Navigasi"
          width={48}
          height={48}
          className="w-full h-full rounded-full object-contain"
        />
      </button>
    </div>
  );
}
