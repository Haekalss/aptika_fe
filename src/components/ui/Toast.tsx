"use client";

import * as React from "react";
import { Toaster as HotToaster, toast, type Toast } from "react-hot-toast";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  X,
} from "lucide-react";

type AlertVariant = "success" | "error" | "warning" | "info" | "loading";

const VARIANT_CONFIG: Record<
  AlertVariant,
  {
    defaultTitle: string;
    accentBar: string;
    borderClass: string;
    iconBg: string;
    iconColor: string;
    titleColor: string;
    role: "status" | "alert";
    Icon: React.ElementType;
  }
> = {
  success: {
    defaultTitle: "Berhasil",
    accentBar: "bg-[#007A42]",
    borderClass: "border-[#BBF7D0]",
    iconBg: "bg-[#E7F6EE]",
    iconColor: "text-[#006B37]",
    titleColor: "text-[#065F46]",
    role: "status",
    Icon: CheckCircle2,
  },
  error: {
    defaultTitle: "Terjadi Kesalahan",
    accentBar: "bg-[#DC2626]",
    borderClass: "border-[#FECACA]",
    iconBg: "bg-[#FEF2F2]",
    iconColor: "text-[#B91C1C]",
    titleColor: "text-[#991B1B]",
    role: "alert",
    Icon: AlertCircle,
  },
  warning: {
    defaultTitle: "Perhatian",
    accentBar: "bg-[#D97706]",
    borderClass: "border-[#FDE68A]",
    iconBg: "bg-[#FEF3C7]",
    iconColor: "text-[#B45309]",
    titleColor: "text-[#92400E]",
    role: "alert",
    Icon: AlertTriangle,
  },
  info: {
    defaultTitle: "Informasi",
    accentBar: "bg-[#1B3B82]",
    borderClass: "border-[#CBD5E1]",
    iconBg: "bg-[#EEF3FA]",
    iconColor: "text-[#0E2454]",
    titleColor: "text-[#0E2454]",
    role: "status",
    Icon: Info,
  },
  loading: {
    defaultTitle: "Memproses",
    accentBar: "bg-[#1B3B82]",
    borderClass: "border-[#CBD5E1]",
    iconBg: "bg-[#EEF3FA]",
    iconColor: "text-[#1B3B82]",
    titleColor: "text-[#0E2454]",
    role: "status",
    Icon: Loader2,
  },
};

function ToastAlertCard({
  t,
  variant,
  message,
  title,
}: {
  t: Toast;
  variant: AlertVariant;
  message: string;
  title?: string;
}) {
  const cfg = VARIANT_CONFIG[variant];
  const Icon = cfg.Icon;

  return (
    <div
      role={cfg.role}
      aria-live={cfg.role === "alert" ? "assertive" : "polite"}
      className={`pointer-events-auto relative flex w-[calc(100vw-2rem)] sm:w-[376px] max-w-[396px] overflow-hidden rounded-2xl bg-white border ${cfg.borderClass} shadow-[0_14px_34px_rgba(14,36,84,0.14)] transition-all duration-200 ${
        t.visible
          ? "opacity-100 translate-y-0 scale-100"
          : "opacity-0 -translate-y-2 scale-95"
      }`}
    >
      <span
        aria-hidden="true"
        className={`w-1 shrink-0 ${cfg.accentBar}`}
      />

      <div className="flex flex-1 items-start gap-3 px-3.5 py-3 min-w-0">
        <span
          className={`mt-0.5 w-8 h-8 rounded-xl ${cfg.iconBg} ${cfg.iconColor} flex items-center justify-center shrink-0`}
        >
          <Icon
            size={16}
            aria-hidden="true"
            className={variant === "loading" ? "animate-spin" : ""}
          />
        </span>

        <div className="flex-1 min-w-0 pt-0.5">
          <p className={`text-xs font-extrabold leading-tight ${cfg.titleColor}`}>
            {title || cfg.defaultTitle}
          </p>
          <p className="mt-1 text-xs font-medium text-[#334155] leading-relaxed break-words">
            {message}
          </p>
        </div>

        {variant !== "loading" && (
          <button
            type="button"
            onClick={() => toast.dismiss(t.id)}
            aria-label="Tutup notifikasi"
            className="w-7 h-7 rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
          >
            <X size={14} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

function emitAlert(
  variant: AlertVariant,
  message: string,
  title?: string,
  duration?: number
) {
  const defaultDuration =
    variant === "loading"
      ? Infinity
      : variant === "error" || variant === "warning"
      ? 5200
      : 3800;

  return toast.custom(
    (t) => (
      <ToastAlertCard
        t={t}
        variant={variant}
        message={message}
        title={title}
      />
    ),
    { duration: duration ?? defaultDuration }
  );
}

/**
 * Smart classifier for replacing legacy `alert(message)` calls cleanly
 * while keeping explicit `showToast.success/error/warning/info` available.
 */
export function notifyAlert(message: string, title?: string) {
  const text = String(message ?? "").trim();
  if (!text) return "";
  const lower = text.toLowerCase();

  if (
    lower.includes("berhasil") ||
    lower.includes("sukses") ||
    lower.includes("tersimpan") ||
    lower.includes("diperbarui") ||
    lower.includes("disimpan") ||
    lower.includes("terkirim") ||
    lower.includes("terhubung")
  ) {
    return emitAlert("success", text, title);
  }

  if (
    lower.includes("gagal") ||
    lower.includes("error") ||
    lower.includes("kesalahan") ||
    lower.includes("tidak ditemukan") ||
    lower.includes("ditolak")
  ) {
    return emitAlert("error", text, title);
  }

  if (
    lower.includes("mohon") ||
    lower.includes("silakan") ||
    lower.includes("wajib") ||
    lower.includes("harus") ||
    lower.includes("belum") ||
    lower.includes("pilih") ||
    lower.includes("peringatan") ||
    lower.includes("maksimal") ||
    lower.includes("minimal") ||
    lower.includes("masukkan")
  ) {
    return emitAlert("warning", text, title);
  }

  return emitAlert("info", text, title);
}

export default function ToastProvider() {
  return (
    <HotToaster
      position="top-right"
      reverseOrder={false}
      gutter={10}
      containerStyle={{
        top: 16,
        right: 16,
        zIndex: 200,
      }}
      toastOptions={{
        duration: 4000,
        style: {
          background: "#ffffff",
          color: "#0F172A",
          border: "1px solid #DCE4F0",
          borderRadius: "14px",
          boxShadow: "0 14px 34px rgba(14, 36, 84, 0.14)",
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontSize: "12px",
          fontWeight: 600,
        },
        success: {
          iconTheme: {
            primary: "#007A42",
            secondary: "#ffffff",
          },
        },
        error: {
          iconTheme: {
            primary: "#DC2626",
            secondary: "#ffffff",
          },
        },
      }}
    />
  );
}

export { toast };

export const showToast = {
  success: (msg: string, title?: string) => emitAlert("success", msg, title),
  error: (msg: string, title?: string) => emitAlert("error", msg, title),
  warning: (msg: string, title?: string) => emitAlert("warning", msg, title),
  info: (msg: string, title?: string) => emitAlert("info", msg, title),
  loading: (msg: string, title?: string) => emitAlert("loading", msg, title),
  alert: (msg: string, title?: string) => notifyAlert(msg, title),
  dismiss: (id?: string) => toast.dismiss(id),
};
