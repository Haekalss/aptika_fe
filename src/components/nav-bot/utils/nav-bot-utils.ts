import { NavRouteItem } from "@/lib/nav-bot/routing/route-registry";

export interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  time?: string;
  suggestions?: NavRouteItem[];
  formKey?: string;
}

export const MAX_SESSION_MS = 5 * 60 * 1000;
export const IDLE_TIMEOUT_MS = 2 * 60 * 1000;

export function getCurrentTime(): string {
  return new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  });
}

function getJakartaHour(): number {
  const hourStr = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).format(new Date());
  return Number.parseInt(hourStr, 10) || 0;
}

export function getGreetingByTime(name?: string): string {
  const hour = getJakartaHour();
  const sapa =
    hour >= 4 && hour < 11
      ? "Selamat pagi"
      : hour >= 11 && hour < 15
      ? "Selamat siang"
      : hour >= 15 && hour < 18
      ? "Selamat sore"
      : "Selamat malam";
  const userName = name ? `, ${name}` : "";
  return `${sapa}${userName}! Mau buka halaman atau cek data apa hari ini?`;
}

export const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome",
  sender: "bot",
  text: getGreetingByTime(),
};

export function getNow(): number {
  return Date.now();
}

export function nextMessageId(suffix: string): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${suffix}`;
}

export function pickRandomReply(replies: string[]): string {
  return replies[Math.floor(Math.random() * replies.length)];
}

export interface SendGuard {
  tryAcquire: () => boolean;
  release: () => void;
  isBusy: () => boolean;
}

/** Kunci pengiriman tunggal (Fase 5): satu request aktif dalam satu waktu. */
export function createSendGuard(): SendGuard {
  let busy = false;
  return {
    tryAcquire: () => {
      if (busy) return false;
      busy = true;
      return true;
    },
    release: () => {
      busy = false;
    },
    isBusy: () => busy,
  };
}
