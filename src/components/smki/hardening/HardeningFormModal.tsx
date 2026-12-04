"use client";

import React, { useRef, useState, useEffect } from "react";
import { ShieldAlert, X } from "lucide-react";
import { HardeningChecklistItem } from "@/services/api";
import { HardeningFormMetadataSection } from "./HardeningFormMetadataSection";
import { HardeningFormChecklistSection } from "./HardeningFormChecklistSection";
import { HardeningFormAuditorSection } from "./HardeningFormAuditorSection";

export interface HardeningFormData {
  no_dokumen: string;
  no_revisi: string;
  tanggal_terbit: string;
  aset_id: number | null;
  nomor_aset: string;
  jenis_aset: string;
  merek_tipe: string;
  lokasi: string;
  tanggal_check: string;
  status: "Selesai" | "Dalam Proses" | "Menunggu" | "Draft" | "";
  kota: string;
  tanggal_pengesahan: string;
  nama_auditor: string;
  checklists: HardeningChecklistItem[];
  is_auto_filled: boolean;
}

interface Props {
  isOpen: boolean;
  isEditMode: boolean;
  isSubmitting: boolean;
  suggestedNoDokumen: string;
  lookupAssets: any[];
  formData: HardeningFormData;
  setFormData: React.Dispatch<React.SetStateAction<HardeningFormData>>;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function HardeningFormModal({
  isOpen,
  isEditMode,
  isSubmitting,
  suggestedNoDokumen,
  lookupAssets,
  formData,
  setFormData,
  onClose,
  onSubmit,
}: Props) {
  const [isAssetDropdownOpen, setIsAssetDropdownOpen] = useState(false);
  const [assetSearchQuery, setAssetSearchQuery] = useState("");
  const assetComboboxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAssetSearchQuery(formData.nomor_aset || "");
    setIsAssetDropdownOpen(false);
  }, [isOpen, formData.nomor_aset]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (assetComboboxRef.current && !assetComboboxRef.current.contains(event.target as Node)) {
        setIsAssetDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!isOpen) return null;

  const filteredLookupAssets = lookupAssets.filter((a) => {
    const q = assetSearchQuery.toLowerCase();
    if (!q) return true;
    return (
      a.nomor_aset?.toLowerCase().includes(q) ||
      a.nama_aset?.toLowerCase().includes(q) ||
      a.merek_tipe?.toLowerCase().includes(q)
    );
  });

  const handleSelectAsset = (ast: any) => {
    setFormData((prev) => ({
      ...prev,
      aset_id: ast.id,
      nomor_aset: ast.nomor_aset,
      jenis_aset: ast.jenis_aset || prev.jenis_aset,
      merek_tipe: ast.merek_tipe || prev.merek_tipe,
      lokasi: ast.lokasi || prev.lokasi,
      is_auto_filled: true,
    }));
    setAssetSearchQuery(ast.nomor_aset);
    setIsAssetDropdownOpen(false);
  };

  const handleManualAssetInput = (val: string) => {
    setFormData((prev) => ({ ...prev, aset_id: null, nomor_aset: val, is_auto_filled: false }));
    setAssetSearchQuery(val);
    setIsAssetDropdownOpen(true);
  };

  const handleChecklistStatusChange = (index: number, status: "Pass" | "Fail") => {
    setFormData((prev) => {
      const updated = [...prev.checklists];
      updated[index] = { ...updated[index], checklist: status };
      return { ...prev, checklists: updated };
    });
  };

  const handleChecklistNoteChange = (index: number, note: string) => {
    setFormData((prev) => {
      const updated = [...prev.checklists];
      updated[index] = { ...updated[index], keterangan: note };
      return { ...prev, checklists: updated };
    });
  };

  const tanggalDisplay = (formData.tanggal_terbit ? new Date(formData.tanggal_terbit) : new Date())
    .toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto animate-in fade-in">
      <div className="relative w-full max-w-4xl my-6 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800 max-h-[94vh] flex flex-col">
        {/* Header Banner */}
        <div className="px-6 py-3.5 bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#059669] border-b border-emerald-700/50 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-white font-black text-sm shadow-sm">
              <ShieldAlert size={18} />
            </div>
            <div>
              <h4 className="text-[12px] font-black tracking-tight text-white uppercase leading-none">
                DISKOMINFO JAWA BARAT
              </h4>
              <p className="text-[9px] font-semibold text-emerald-200 uppercase tracking-widest mt-0.5">
                SMKI · FORMULIR HARDENING PENGECEKAN ASET
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] font-bold text-emerald-100 uppercase leading-none">
                {isEditMode ? "EDIT FORMULIR" : "TAMBAH FORMULIR BARU"}
              </p>
              <p className="text-[9px] text-emerald-300 mt-0.5 font-mono">
                {formData.no_dokumen || "FR-047"}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Green Sub-Bar */}
        <div className="bg-emerald-600/10 dark:bg-emerald-950/40 px-6 py-2 border-b border-emerald-500/20 text-[11px] text-emerald-900 dark:text-emerald-300 font-semibold flex items-center justify-between flex-shrink-0 gap-4">
          <span className="whitespace-nowrap">
            No. Dokumen:{" "}
            <strong className="font-mono text-emerald-950 dark:text-white">
              {formData.no_dokumen || (isEditMode ? "-" : suggestedNoDokumen || "(Otomatis)")}
            </strong>
          </span>
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            No. Revisi:{" "}
            {isEditMode ? (
              <input
                type="text"
                value={formData.no_revisi}
                onChange={(e) => setFormData({ ...formData, no_revisi: e.target.value })}
                className="w-14 px-1.5 py-0.5 text-[11px] font-mono rounded border border-emerald-400/60 bg-white/70 dark:bg-slate-800/70 text-emerald-950 dark:text-white focus:outline-none focus:border-emerald-500"
              />
            ) : (
              <strong className="font-mono text-emerald-950 dark:text-white">
                {formData.no_revisi || "0.0"}
              </strong>
            )}
          </span>
          <span className="whitespace-nowrap">
            Tanggal Terbit: <strong className="font-mono text-emerald-950 dark:text-white">{tanggalDisplay}</strong>
          </span>
        </div>

        {/* Form Body */}
        <form onSubmit={onSubmit} className="p-6 space-y-6 overflow-y-auto flex-1 text-xs">
          <HardeningFormMetadataSection
            isEditMode={isEditMode}
            formData={formData}
            setFormData={setFormData}
            assetComboboxRef={assetComboboxRef}
            assetSearchQuery={assetSearchQuery}
            isAssetDropdownOpen={isAssetDropdownOpen}
            setIsAssetDropdownOpen={setIsAssetDropdownOpen}
            filteredLookupAssets={filteredLookupAssets}
            onSelectAsset={handleSelectAsset}
            onManualAssetInput={handleManualAssetInput}
          />

          <HardeningFormChecklistSection
            checklists={formData.checklists}
            onStatusChange={handleChecklistStatusChange}
            onNoteChange={handleChecklistNoteChange}
          />

          <HardeningFormAuditorSection formData={formData} setFormData={setFormData} />

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 flex-shrink-0 border-t border-slate-100 dark:border-slate-800">
            <div className="text-[11px] text-slate-400 font-medium">
              * Periksa kembali kelengkapan seluruh item checklist sebelum menyimpan.
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-xs transition-colors"
              >
                ✕ BATAL
              </button>
              <button
                id="btn-simpan-formulir"
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all disabled:opacity-50"
              >
                {isSubmitting ? "MENYIMPAN..." : isEditMode ? "✓ SIMPAN PERUBAHAN" : "✓ SIMPAN FORMULIR"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
