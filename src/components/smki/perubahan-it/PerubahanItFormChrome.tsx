import React from "react";
import Link from "next/link";
import { AlertCircle, ChevronLeft, Loader2, Save, Send, Undo2 } from "lucide-react";
import type { PerubahanIt } from "@/services/smki/perubahanIt";
import { LIST_PATH, focus } from "./formHelpers";
import { resolveDraftButtonLabel } from "./perubahanItFormLogic";

export function PerubahanItFormHeader({
  mode,
  item,
  loading,
  loadError,
}: {
  mode: "create" | "edit";
  item: PerubahanIt | null;
  loading: boolean;
  loadError: string | null;
}) {
  const showRfcBadge = Boolean(mode === "edit" && item && !loading && !loadError);
  return (
    <div>
      <Link href={LIST_PATH} className={`inline-flex items-center gap-1 rounded-md text-[11px] font-bold text-slate-600 hover:text-emerald-700 dark:text-slate-300 ${focus}`}>
        <ChevronLeft size={13} aria-hidden="true" /> Manajemen Permintaan Perubahan TI
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {mode === "edit" ? "Ubah Permintaan Perubahan TI" : "Formulir Permintaan Perubahan TI"}
        </h1>
        {showRfcBadge && (
          <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
            {item?.no_rfc}
          </span>
        )}
      </div>
      <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
        Lengkapi informasi perubahan, risiko, dan rencana pelaksanaan sebelum diajukan.
      </p>
    </div>
  );
}

export function PerubahanItStatusView({
  loading,
  loadError,
}: {
  loading: boolean;
  loadError: string | null;
}) {
  if (loading) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200/80 bg-white py-16 dark:border-slate-800 dark:bg-slate-900/90" role="status">
        <Loader2 size={24} className="animate-spin text-emerald-600" aria-hidden="true" />
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Memuat formulir...</span>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200/80 bg-white py-16 text-center dark:border-slate-800 dark:bg-slate-900/90" role="alert">
      <AlertCircle size={30} className="text-amber-600" aria-hidden="true" />
      <p className="max-w-md text-sm font-bold text-slate-800 dark:text-slate-100">{loadError}</p>
      <Link href={LIST_PATH} className={`mt-1 rounded-md text-xs font-bold text-emerald-700 hover:underline dark:text-emerald-400 ${focus}`}>Kembali ke daftar</Link>
    </div>
  );
}

export function PerubahanItReturnBanner({ note }: { note?: string | null }) {
  if (!note) return null;
  return (
    <div role="status" className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
      <Undo2 size={16} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
      <div>
        <p className="font-extrabold">Dikembalikan oleh Koordinator Agen</p>
        <p className="mt-1 whitespace-pre-wrap">{note}</p>
      </div>
    </div>
  );
}

export function PerubahanItFormFooter({
  busy,
  saving,
  mode,
  dikembalikan,
  onOpenAjukan,
}: {
  busy: boolean;
  saving: null | "draft" | "ajukan";
  mode: "create" | "edit";
  dikembalikan: boolean;
  onOpenAjukan: () => void;
}) {
  return (
    <div className="flex flex-col items-stretch justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90 md:flex-row md:items-center">
      <div>
        <p className="text-sm font-extrabold text-slate-800 dark:text-white">Siap mengajukan permintaan?</p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">Periksa kembali data atau simpan sebagai draf untuk dilanjutkan nanti.</p>
      </div>
      <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
        <Link href={LIST_PATH} aria-disabled={busy} className={`inline-flex items-center justify-center rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 ${focus}`}>Batal</Link>
        <button type="submit" disabled={busy} className={`inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 ${focus}`}>
          {saving === "draft" ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <Save size={14} aria-hidden="true" />}
          {resolveDraftButtonLabel(saving, mode, dikembalikan)}
        </button>
        <button type="button" disabled={busy} onClick={onOpenAjukan} className={`inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-60 ${focus}`}>
          <Send size={14} aria-hidden="true" />
          {dikembalikan ? "Ajukan Ulang" : "Ajukan Permintaan"}
        </button>
      </div>
    </div>
  );
}
