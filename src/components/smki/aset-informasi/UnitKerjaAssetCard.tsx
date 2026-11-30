import React from "react";
import { Trash2 } from "lucide-react";
import { UnitKerjaDetailItem } from "@/services/smki/asetInformasiService";

interface UnitKerjaAssetCardProps {
  item: UnitKerjaDetailItem;
  index: number;
  onUpdate: (index: number, field: keyof UnitKerjaDetailItem, value: any) => void;
  onRemove: (index: number) => void;
}

export default function UnitKerjaAssetCard({
  item,
  index,
  onUpdate,
  onRemove,
}: UnitKerjaAssetCardProps) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-sm relative space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold text-xs flex items-center justify-center">
            #{index + 1}
          </span>
          <span className="text-sm font-bold text-slate-800 dark:text-white">
            {item.nama_aset || "Aset Informasi Baru"}
          </span>
          {item.kode_aset && (
            <span className="px-2 py-0.5 text-[11px] font-mono font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-md">
              {item.kode_aset}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => onRemove(index)}
          title="Hapus Kartu Ini"
          className="inline-flex items-center gap-1 text-xs text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 px-2.5 py-1 rounded-lg transition cursor-pointer"
        >
          <Trash2 size={14} />
          <span>Hapus</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Kode Aset
          </label>
          <input
            type="text"
            value={item.kode_aset || ""}
            onChange={(e) => onUpdate(index, "kode_aset", e.target.value)}
            placeholder="Contoh: SOP-001 / PKS-01 / SK-APTIKA"
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Nama Aset Informasi <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={item.nama_aset}
            onChange={(e) => onUpdate(index, "nama_aset", e.target.value)}
            placeholder="Nama dokumen, SOP, source code, data..."
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Klasifikasi Informasi
          </label>
          <select
            value={item.klasifikasi}
            onChange={(e) => onUpdate(index, "klasifikasi", e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="Publik">Publik</option>
            <option value="Internal">Internal</option>
            <option value="Rahasia">Rahasia</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Format Penyimpanan
          </label>
          <select
            value={item.format_penyimpanan}
            onChange={(e) => onUpdate(index, "format_penyimpanan", e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="Softcopy">Softcopy</option>
            <option value="Hardcopy">Hardcopy</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Tahun Pembuatan Pertama
          </label>
          <input
            type="text"
            value={item.tahun_pembuatan || ""}
            onChange={(e) => onUpdate(index, "tahun_pembuatan", e.target.value)}
            placeholder="2023"
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Tahun Update Terakhir
          </label>
          <input
            type="text"
            value={item.tahun_update || ""}
            onChange={(e) => onUpdate(index, "tahun_update", e.target.value)}
            placeholder="2026"
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Masa Simpan (Retensi Dokumen)
          </label>
          <input
            type="text"
            value={item.masa_simpan || ""}
            onChange={(e) => onUpdate(index, "masa_simpan", e.target.value)}
            placeholder="Contoh: 5 Tahun / Permanen"
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Tempat / Lokasi Penyimpanan
          </label>
          <input
            type="text"
            value={item.lokasi_penyimpanan || ""}
            onChange={(e) => onUpdate(index, "lokasi_penyimpanan", e.target.value)}
            placeholder="Contoh: Server APTIKA / Lemari Arsip Ruang 3"
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Pemilik / Penanggung Jawab Aset
          </label>
          <input
            type="text"
            value={item.pemilik_aset || ""}
            onChange={(e) => onUpdate(index, "pemilik_aset", e.target.value)}
            placeholder="Contoh: Seksi Pengembangan Aplikasi"
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Keterangan
          </label>
          <input
            type="text"
            value={item.keterangan || ""}
            onChange={(e) => onUpdate(index, "keterangan", e.target.value)}
            placeholder="Contoh: Aktif / Dimusnahkan / Berlaku"
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Deskripsi Singkat Aset Informasi
          </label>
          <textarea
            rows={2}
            value={item.deskripsi || ""}
            onChange={(e) => onUpdate(index, "deskripsi", e.target.value)}
            placeholder="Ringkasan penjelasan mengenai isi dan fungsi aset dokumen..."
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
          />
        </div>
      </div>
    </div>
  );
}
