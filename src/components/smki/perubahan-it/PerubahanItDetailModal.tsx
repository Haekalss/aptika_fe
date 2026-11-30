"use client";

import React, { useRef, useState } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import {
  extractMessage,
  formatTanggal,
  unduhLampiran,
  type AksiPerubahan,
  type Lampiran,
  type PerubahanIt,
} from "@/services/smki/perubahanIt";
import { exportPerubahanItPdf } from "@/services/smki/exportPerubahanIt";
import { exportPerubahanItDocx } from "@/services/smki/exportPerubahanItDocx";
import { StatusBadge } from "./PerubahanItBadges";
import { PerubahanItDetailBody, teks } from "./PerubahanItDetailBody";
import { PerubahanItDetailFooter } from "./PerubahanItDetailFooter";
import { useModalA11y } from "./useModalA11y";

interface Props {
  open: boolean;
  item: PerubahanIt | null;
  /** true saat modal lain (aksi / hapus) tampil di atas modal ini. */
  locked?: boolean;
  onClose: () => void;
  onEdit: (item: PerubahanIt) => void;
  onDelete: (item: PerubahanIt) => void;
  onAksi: (item: PerubahanIt, aksi: AksiPerubahan) => void;
}

export default function PerubahanItDetailModal({ open, item, locked = false, onClose, onEdit, onDelete, onAksi }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [mencetak, setMencetak] = useState(false);
  const [mengekspor, setMengekspor] = useState(false);
  const [mengunduhId, setMengunduhId] = useState<number | null>(null);

  useModalA11y(open, locked, onClose, dialogRef);

  if (!open || !item) return null;

  const cetak = async () => {
    setMencetak(true);
    try {
      await exportPerubahanItPdf(item);
    } catch (err: any) {
      toast.error(extractMessage(err, "Gagal membuat PDF formulir."));
    } finally {
      setMencetak(false);
    }
  };

  const ekspor = async () => {
    setMengekspor(true);
    try {
      await exportPerubahanItDocx([item]);
    } catch (err: any) {
      toast.error(extractMessage(err, "Gagal membuat DOCX formulir."));
    } finally {
      setMengekspor(false);
    }
  };

  const unduh = async (l: Lampiran) => {
    setMengunduhId(l.id);
    try {
      await unduhLampiran(item.id, l);
    } catch (err: any) {
      toast.error(extractMessage(err, "Gagal mengunduh lampiran."));
    } finally {
      setMengunduhId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !locked) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-rfc-title"
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 id="detail-rfc-title" className="text-lg font-extrabold text-slate-900 dark:text-white">
                {item.no_rfc}
              </h2>
              <StatusBadge status={item.status} />
            </div>
            {item.judul && (
              <p className="mt-1 truncate text-sm font-bold text-slate-800 dark:text-slate-100">{item.judul}</p>
            )}
            <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
              No. Dokumen: <span className="font-semibold">{teks(item.nomor_dokumen)}</span> · Dibuat{" "}
              {formatTanggal(item.tanggal)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <PerubahanItDetailBody item={item} mengunduhId={mengunduhId} onUnduh={unduh} />

        <PerubahanItDetailFooter
          item={item}
          mencetak={mencetak}
          mengekspor={mengekspor}
          onCetak={cetak}
          onEkspor={ekspor}
          onEdit={onEdit}
          onDelete={onDelete}
          onAksi={onAksi}
        />
      </div>
    </div>
  );
}
