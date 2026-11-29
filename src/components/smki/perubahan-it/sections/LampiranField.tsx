"use client";

import React, { useRef, useState } from "react";
import { CheckCircle2, FileText, Paperclip, Trash2, UploadCloud } from "lucide-react";
import {
  LAMPIRAN_ACCEPT,
  LAMPIRAN_MAKS_BERKAS,
  LAMPIRAN_MAKS_KB,
  formatUkuran,
  type Lampiran,
} from "@/services/smki/perubahanIt";
import { focus } from "../formHelpers";

interface Props {
  lampiranAktif: Lampiran[];
  berkasBaru: File[];
  hapusIds: number[];
  error?: string;
  onTambahBerkas: (files: File[]) => void;
  onHapusLama: (id: number) => void;
  onBatalBaru: (index: number) => void;
  onBatalHapus: () => void;
}

export function LampiranField({
  lampiranAktif,
  berkasBaru,
  hapusIds,
  error,
  onTambahBerkas,
  onHapusLama,
  onBatalBaru,
  onBatalHapus,
}: Props) {
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const totalLampiran = lampiranAktif.length + berkasBaru.length;

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor="lampiran" className="text-xs font-bold text-slate-800 dark:text-slate-100">
          Lampiran
        </label>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">{totalLampiran} berkas terlampir</span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          onTambahBerkas(Array.from(e.dataTransfer.files));
        }}
        className={`flex flex-col items-start justify-between gap-3 rounded-xl border border-dashed px-4 py-3.5 sm:flex-row sm:items-center ${
          dragOver
            ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-950/30"
            : error
            ? "border-rose-400 dark:border-rose-600"
            : "border-slate-300 bg-slate-50/60 dark:border-slate-600 dark:bg-slate-800/30"
        }`}
      >
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
            <UploadCloud size={18} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
              Seret berkas ke sini atau pilih dari perangkat Anda
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              PDF, DOCX, XLSX, JPG, atau PNG · Maksimal {LAMPIRAN_MAKS_KB / 1024} MB per berkas · Maks.{" "}
              {LAMPIRAN_MAKS_BERKAS} berkas
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={totalLampiran >= LAMPIRAN_MAKS_BERKAS}
          className={`inline-flex flex-shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 ${focus}`}
        >
          <Paperclip size={13} aria-hidden="true" /> Pilih Berkas
        </button>
        <input
          ref={fileRef}
          id="lampiran"
          type="file"
          multiple
          accept={LAMPIRAN_ACCEPT}
          className="sr-only"
          tabIndex={-1}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "lampiran-err" : undefined}
          onChange={(e) => {
            const picked = Array.from(e.target.files ?? []);
            e.target.value = "";
            onTambahBerkas(picked);
          }}
        />
      </div>
      {error && (
        <p id="lampiran-err" role="alert" className="mt-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}

      {(lampiranAktif.length > 0 || berkasBaru.length > 0) && (
        <ul className="mt-3 flex flex-col gap-2">
          {lampiranAktif.map((l) => (
            <li
              key={`lama-${l.id}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 dark:border-slate-700"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <FileText size={15} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-bold text-slate-800 dark:text-slate-100">{l.nama_asli}</span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                    {formatUkuran(l.ukuran)} · Berhasil diunggah
                  </span>
                </span>
              </span>
              <span className="flex flex-shrink-0 items-center gap-1">
                <CheckCircle2 size={15} className="text-emerald-600" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => onHapusLama(l.id)}
                  aria-label={`Hapus lampiran ${l.nama_asli}`}
                  className={`rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 ${focus}`}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </span>
            </li>
          ))}
          {berkasBaru.map((f, i) => (
            <li
              key={`baru-${i}-${f.name}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/40 px-3.5 py-2.5 dark:border-emerald-900 dark:bg-emerald-950/20"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-white text-emerald-700 dark:border-emerald-900 dark:bg-slate-900 dark:text-emerald-300">
                  <FileText size={15} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-bold text-slate-800 dark:text-slate-100">{f.name}</span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                    {formatUkuran(f.size)} · Diunggah saat disimpan
                  </span>
                </span>
              </span>
              <button
                type="button"
                onClick={() => onBatalBaru(i)}
                aria-label={`Batalkan lampiran ${f.name}`}
                className={`rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 ${focus}`}
              >
                <Trash2 size={14} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {hapusIds.length > 0 && (
        <p className="mt-2 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
          {hapusIds.length} lampiran akan dihapus saat disimpan.{" "}
          <button type="button" onClick={onBatalHapus} className={`rounded-md font-bold underline ${focus}`}>
            Batalkan
          </button>
        </p>
      )}
    </div>
  );
}
