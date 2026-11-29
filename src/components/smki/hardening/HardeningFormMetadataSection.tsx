"use client";

import React from "react";
import { Database, ChevronDown } from "lucide-react";
import { HardeningFormData } from "./HardeningFormModal";

interface Props {
  isEditMode: boolean;
  formData: HardeningFormData;
  setFormData: React.Dispatch<React.SetStateAction<HardeningFormData>>;
  assetComboboxRef: React.RefObject<HTMLDivElement | null>;
  assetSearchQuery: string;
  isAssetDropdownOpen: boolean;
  setIsAssetDropdownOpen: React.Dispatch<React.SetStateAction<boolean>>;
  filteredLookupAssets: any[];
  onSelectAsset: (ast: any) => void;
  onManualAssetInput: (val: string) => void;
}

export function HardeningFormMetadataSection({
  isEditMode,
  formData,
  setFormData,
  assetComboboxRef,
  assetSearchQuery,
  isAssetDropdownOpen,
  setIsAssetDropdownOpen,
  filteredLookupAssets,
  onSelectAsset,
  onManualAssetInput,
}: Props) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
        <h4 className="text-[11px] font-extrabold tracking-wider text-[#0f2540] dark:text-blue-400 uppercase flex items-center gap-2">
          <Database size={13} />
          METADATA ASET &amp; DOKUMEN
        </h4>
        {formData.is_auto_filled && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            ✓ Auto-filled dari Master Aset
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
        <div className="space-y-4">
          {isEditMode && (
            <div className="flex items-center gap-3">
              <label className="w-36 text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex-shrink-0">
                Nomor Dokumen <span className="text-red-500">*</span>
              </label>
              <span className="text-slate-400 font-bold">:</span>
              <input
                type="text"
                id="input-no-dokumen"
                required
                value={formData.no_dokumen}
                onChange={(e) => setFormData({ ...formData, no_dokumen: e.target.value })}
                className="flex-1 px-3 py-1.5 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-slate-800 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
              />
            </div>
          )}

          <div className="flex items-start gap-3" ref={assetComboboxRef}>
            <label className="w-36 text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex-shrink-0 pt-1.5">
              Nomor Aset <span className="text-red-500">*</span>
            </label>
            <span className="text-slate-400 font-bold pt-1.5">:</span>
            <div className="flex-1 relative">
              <div className="flex items-center">
                <input
                  type="text"
                  id="input-nomor-aset"
                  required
                  placeholder="Ketik nomor/nama aset atau pilih dari dropdown ▼"
                  value={assetSearchQuery || formData.nomor_aset}
                  onChange={(e) => onManualAssetInput(e.target.value)}
                  onFocus={() => setIsAssetDropdownOpen(true)}
                  className="w-full pl-3 pr-8 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 font-mono text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
                />
                <button
                  type="button"
                  onClick={() => setIsAssetDropdownOpen(!isAssetDropdownOpen)}
                  className="absolute right-2 text-slate-400 hover:text-slate-600 dark:hover:text-white p-0.5"
                >
                  <ChevronDown size={14} />
                </button>
              </div>

              {isAssetDropdownOpen && (
                <div className="absolute left-0 right-0 top-full mt-1 z-50 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 max-h-60 overflow-y-auto">
                  <div className="p-2 bg-slate-50 dark:bg-slate-900/60 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between sticky top-0">
                    <span>PILIH DARI MASTER ASET TI</span>
                    <span className="text-blue-500 font-normal normal-case">atau ketik nomor manual ↑</span>
                  </div>
                  {filteredLookupAssets.length === 0 ? (
                    <div className="p-3 text-center text-slate-400 text-xs italic">
                      {assetSearchQuery
                        ? `Tidak ada aset yang cocok dengan "${assetSearchQuery}". Ketik manual OK.`
                        : "Tidak ada data aset."}
                    </div>
                  ) : (
                    filteredLookupAssets.map((ast) => (
                      <div
                        key={ast.id}
                        onClick={() => onSelectAsset(ast)}
                        className="p-2.5 hover:bg-blue-50 dark:hover:bg-slate-700 cursor-pointer transition-colors border-b border-slate-100 dark:border-slate-700 last:border-0"
                      >
                        <div className="font-bold text-blue-700 dark:text-blue-400 font-mono text-[11px]">
                          {ast.nomor_aset}
                        </div>
                        <div className="text-[11px] text-slate-700 dark:text-slate-300 mt-0.5">
                          {ast.nama_aset} — <span className="text-slate-500">{ast.merek_tipe}</span>
                        </div>
                        {ast.lokasi && (
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            📍 {ast.lokasi.length > 60 ? ast.lokasi.substring(0, 60) + "..." : ast.lokasi}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label className="w-36 text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex-shrink-0">
              Jenis Aset
            </label>
            <span className="text-slate-400 font-bold">:</span>
            <select
              id="input-jenis-aset"
              value={formData.jenis_aset}
              onChange={(e) => setFormData({ ...formData, jenis_aset: e.target.value })}
              className="flex-1 px-3 py-1.5 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
            >
              <option value="">-- Pilih Jenis Aset --</option>
              <option value="Laptop/PC">Laptop/PC</option>
              <option value="Server">Server</option>
              <option value="Router">Router</option>
              <option value="Switch">Switch</option>
              <option value="Firewall">Firewall</option>
              <option value="Storage">Storage</option>
              <option value="Lainnya">Lainnya</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            <label className="w-36 text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex-shrink-0">
              Merek / Tipe
            </label>
            <span className="text-slate-400 font-bold">:</span>
            <input
              type="text"
              id="input-merek-tipe"
              placeholder="Contoh: Dell Latitude 3420 / Cisco ASA 5506"
              value={formData.merek_tipe}
              onChange={(e) => setFormData({ ...formData, merek_tipe: e.target.value })}
              className="flex-1 px-3 py-1.5 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <label className="w-36 text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex-shrink-0">
              Tanggal Check
            </label>
            <span className="text-slate-400 font-bold">:</span>
            <input
              type="date"
              id="input-tanggal-check"
              value={formData.tanggal_check}
              onChange={(e) => setFormData({ ...formData, tanggal_check: e.target.value })}
              className="flex-1 px-3 py-1.5 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex items-center gap-3">
            <label className="w-36 text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex-shrink-0">
              Lokasi
            </label>
            <span className="text-slate-400 font-bold">:</span>
            <input
              type="text"
              id="input-lokasi"
              placeholder="Contoh: Ruang Server Lt. 3 / Bidang APTIKA"
              value={formData.lokasi}
              onChange={(e) => setFormData({ ...formData, lokasi: e.target.value })}
              className="flex-1 px-3 py-1.5 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex items-center gap-3">
            <label className="w-36 text-[11px] font-semibold text-slate-600 dark:text-slate-300 flex-shrink-0">
              Status Audit
            </label>
            <span className="text-slate-400 font-bold">:</span>
            <select
              id="input-status"
              value={formData.status}
              onChange={(e) =>
                setFormData({ ...formData, status: e.target.value as HardeningFormData["status"] })
              }
              className="flex-1 px-3 py-1.5 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white font-semibold focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
            >
              <option value="">-- Pilih Status --</option>
              <option value="Dalam Proses">Dalam Proses</option>
              <option value="Selesai">Selesai</option>
              <option value="Menunggu">Menunggu</option>
              <option value="Draft">Draft</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
