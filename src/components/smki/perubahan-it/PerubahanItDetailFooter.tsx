"use client";

import React from "react";
import {
  CheckCircle2,
  FileDown,
  Loader2,
  NotebookPen,
  Pencil,
  RotateCcw,
  Send,
  ThumbsDown,
  ThumbsUp,
  Wrench,
  XCircle,
} from "lucide-react";
import type { AksiPerubahan, PerubahanIt } from "@/services/smki/perubahanIt";

const btn =
  "inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1";

interface FooterProps {
  item: PerubahanIt;
  mencetak: boolean;
  mengekspor: boolean;
  onCetak: () => void;
  onEkspor: () => void;
  onEdit: (item: PerubahanIt) => void;
  onDelete: (item: PerubahanIt) => void;
  onAksi: (item: PerubahanIt, aksi: AksiPerubahan) => void;
}

export function PerubahanItDetailFooter({
  item,
  mencetak,
  mengekspor,
  onCetak,
  onEkspor,
  onEdit,
  onDelete,
  onAksi,
}: FooterProps) {
  const izin = item.izin;

  return (
    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/60 px-6 py-4 dark:border-slate-800 dark:bg-slate-900">
      <button
        type="button"
        onClick={onCetak}
        disabled={mencetak}
        className={`${btn} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 focus-visible:ring-emerald-600`}
      >
        {mencetak ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <FileDown size={14} aria-hidden="true" />}
        Cetak PDF
      </button>
      <button
        type="button"
        onClick={onEkspor}
        disabled={mengekspor}
        className={`${btn} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 focus-visible:ring-emerald-600`}
      >
        {mengekspor ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <FileDown size={14} aria-hidden="true" />}
        Ekspor DOCX
      </button>

      {izin.can_delete && (
        <button
          type="button"
          onClick={() => onDelete(item)}
          className={`${btn} border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:bg-slate-800 dark:hover:bg-rose-950/40 focus-visible:ring-rose-600`}
        >
          <XCircle size={14} aria-hidden="true" /> Hapus
        </button>
      )}
      {izin.can_edit && (
        <button
          type="button"
          onClick={() => onEdit(item)}
          className={`${btn} border border-amber-200 bg-white text-amber-700 hover:bg-amber-50 dark:border-amber-900 dark:bg-slate-800 dark:hover:bg-amber-950/40 focus-visible:ring-amber-600`}
        >
          <Pencil size={14} aria-hidden="true" /> Ubah
        </button>
      )}
      {izin.can_ajukan && (
        <button
          type="button"
          onClick={() => onAksi(item, "ajukan")}
          className={`${btn} bg-blue-600 text-white hover:bg-blue-700 focus-visible:ring-blue-600`}
        >
          <Send size={14} aria-hidden="true" /> {item.status === "dikembalikan" ? "Ajukan Ulang" : "Ajukan"}
        </button>
      )}
      {izin.can_kembalikan && (
        <button
          type="button"
          onClick={() => onAksi(item, "kembalikan")}
          className={`${btn} bg-amber-600 text-white hover:bg-amber-700 focus-visible:ring-amber-600`}
        >
          <RotateCcw size={14} aria-hidden="true" /> Kembalikan
        </button>
      )}
      {izin.can_terima && (
        <button
          type="button"
          onClick={() => onAksi(item, "terima")}
          className={`${btn} bg-emerald-700 text-white hover:bg-emerald-800 focus-visible:ring-emerald-600`}
        >
          <CheckCircle2 size={14} aria-hidden="true" /> Terima
        </button>
      )}
      {izin.can_tolak && (
        <button
          type="button"
          onClick={() => onAksi(item, "tolak")}
          className={`${btn} bg-rose-600 text-white hover:bg-rose-700 focus-visible:ring-rose-600`}
        >
          <ThumbsDown size={14} aria-hidden="true" /> Tolak
        </button>
      )}
      {izin.can_setujui && (
        <button
          type="button"
          onClick={() => onAksi(item, "setujui")}
          className={`${btn} bg-emerald-700 text-white hover:bg-emerald-800 focus-visible:ring-emerald-600`}
        >
          <ThumbsUp size={14} aria-hidden="true" /> Setujui
        </button>
      )}
      {izin.can_laksanakan && (
        <>
          <button
            type="button"
            onClick={() => onAksi(item, "simpan_catatan")}
            className={`${btn} border border-blue-200 bg-white text-blue-700 hover:bg-blue-50 dark:border-blue-900 dark:bg-slate-800 dark:hover:bg-blue-950/40 focus-visible:ring-blue-600`}
          >
            <NotebookPen size={14} aria-hidden="true" /> Simpan Catatan
          </button>
          <button
            type="button"
            onClick={() => onAksi(item, "laksanakan")}
            className={`${btn} bg-emerald-700 text-white hover:bg-emerald-800 focus-visible:ring-emerald-600`}
          >
            <Wrench size={14} aria-hidden="true" /> Tandai Dilaksanakan
          </button>
        </>
      )}
    </div>
  );
}
