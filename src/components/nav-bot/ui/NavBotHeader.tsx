"use client";

import Image from "next/image";
import { Sparkles, X } from "lucide-react";
import { UserRole } from "@/lib/nav-bot/routing/route-registry";

interface NavBotHeaderProps {
  role: UserRole;
  onClose: () => void;
}

export default function NavBotHeader({ role, onClose }: NavBotHeaderProps) {
  return (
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
      <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10 transition-colors" aria-label="Tutup">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
