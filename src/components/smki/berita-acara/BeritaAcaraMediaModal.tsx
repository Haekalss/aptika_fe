"use client";

import React from "react";
import { FileText, Plus, X, HardDrive, Laptop, Cpu, Hash } from "lucide-react";
import { DetailMediaItem } from "@/services/api";
import { BeritaAcaraMediaListTable } from "./BeritaAcaraMediaListTable";

export function BeritaAcaraMediaModal({
  isOpen,
  onClose,
  mediaModalMode,
  editingMediaIndex,
  mediaNama,
  setMediaNama,
  mediaSpesifikasi,
  setMediaSpesifikasi,
  mediaJenis,
  setMediaJenis,
  mediaJumlah,
  setMediaJumlah,
  mediaKeterangan,
  setMediaKeterangan,
  mediaItems,
  onOpenEditMedia,
  onDeleteMedia,
  onSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  mediaModalMode: "add" | "edit";
  editingMediaIndex: number | null;
  mediaNama: string;
  setMediaNama: (v: string) => void;
  mediaSpesifikasi: string;
  setMediaSpesifikasi: (v: string) => void;
  mediaJenis: string;
  setMediaJenis: (v: string) => void;
  mediaJumlah: number | "";
  setMediaJumlah: (v: number | "") => void;
  mediaKeterangan: string;
  setMediaKeterangan: (v: string) => void;
  mediaItems: DetailMediaItem[];
  onOpenEditMedia: (idx: number) => void;
  onDeleteMedia: (idx: number) => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <FileText size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {mediaModalMode === "add" ? "Tambah Media" : "Edit Rincian Media"}
              </h3>
              <p className="text-[11px] text-slate-400">
                Masukkan data media yang akan dihancurkan.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <form onSubmit={onSubmit} className="p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Nama Media <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Laptop size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={mediaNama}
                    onChange={(e) => setMediaNama(e.target.value)}
                    placeholder="Contoh: Laptop, Harddisk, Flashdisk"
                    className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Spesifikasi <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Cpu size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={mediaSpesifikasi}
                    onChange={(e) => setMediaSpesifikasi(e.target.value)}
                    placeholder="Contoh: Intel Core i5, 1 TB, 32 GB"
                    className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Jenis Media <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <HardDrive size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <select
                    value={mediaJenis}
                    onChange={(e) => setMediaJenis(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 appearance-none"
                  >
                    <option value="">Pilih jenis media</option>
                    <option value="Storage">Storage / Penyimpanan (HDD, SSD, Flashdisk)</option>
                    <option value="Laptop">Laptop / Notebook</option>
                    <option value="PC">PC / Komputer Desktop</option>
                    <option value="Tape">Magnetic Tape / LTO Cartridge</option>
                    <option value="Optical">Optical Disc (CD/DVD/Blu-ray)</option>
                    <option value="Smartphone">Smartphone / Tablet</option>
                    <option value="Lainnya">Perangkat Elektronik Lainnya</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Jumlah <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Hash size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="number"
                    min={1}
                    required
                    value={mediaJumlah}
                    onChange={(e) => setMediaJumlah(e.target.value === "" ? "" : Number(e.target.value))}
                    placeholder="Masukkan jumlah"
                    className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Keterangan
                  </label>
                  <span className="text-[10px] text-slate-400">{mediaKeterangan.length}/200</span>
                </div>
                <div className="relative">
                  <FileText size={14} className="absolute left-3 top-2.5 text-slate-400 pointer-events-none" />
                  <textarea
                    rows={2}
                    maxLength={200}
                    value={mediaKeterangan}
                    onChange={(e) => setMediaKeterangan(e.target.value)}
                    placeholder="Masukkan keterangan tambahan (opsional)"
                    className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>

            <BeritaAcaraMediaListTable
              mediaItems={mediaItems}
              editingMediaIndex={editingMediaIndex}
              onOpenEditMedia={onOpenEditMedia}
              onDeleteMedia={onDeleteMedia}
            />

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
              >
                <X size={13} />
                <span>Batal</span>
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
              >
                <Plus size={14} />
                <span>{mediaModalMode === "add" ? "Simpan" : "Simpan Perubahan"}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
