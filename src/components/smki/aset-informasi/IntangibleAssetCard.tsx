import React from "react";
import { Trash2 } from "lucide-react";
import { IntangibleDetailItem } from "@/services/smki/asetInformasiService";

interface IntangibleAssetCardProps {
  item: IntangibleDetailItem;
  index: number;
  onUpdate: (index: number, field: keyof IntangibleDetailItem, value: any) => void;
  onRemove: (index: number) => void;
}

export default function IntangibleAssetCard({
  item,
  index,
  onUpdate,
  onRemove,
}: IntangibleAssetCardProps) {
  const badgeClass =
    item.nilai === 3
      ? "bg-rose-100 text-rose-700 border border-rose-300"
      : item.nilai === 2
      ? "bg-amber-100 text-amber-700 border border-amber-300"
      : "bg-emerald-100 text-emerald-700 border border-emerald-300";

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 shadow-sm relative space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 font-bold text-xs flex items-center justify-center">
            #{index + 1}
          </span>
          <span className="text-sm font-bold text-slate-800 dark:text-white">
            {item.nama_aset || "Aset Intangible Baru"}
          </span>
          {item.kode_aset && (
            <span className="px-2 py-0.5 text-[11px] font-mono font-semibold bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 rounded-md border border-purple-200 dark:border-purple-800">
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
            placeholder="Contoh: INT-001"
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-purple-500 font-mono"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Layanan Terkait
          </label>
          <input
            type="text"
            value={item.layanan || ""}
            onChange={(e) => onUpdate(index, "layanan", e.target.value)}
            placeholder="Contoh: Portal Jabar / Aplikasi SPBE"
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Nama Aset Intangible <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={item.nama_aset}
            onChange={(e) => onUpdate(index, "nama_aset", e.target.value)}
            placeholder="Contoh: Kualitas Aplikasi / Pengetahuan Karyawan"
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Sub Klasifikasi
          </label>
          <input
            type="text"
            value={item.sub_klasifikasi || ""}
            onChange={(e) => onUpdate(index, "sub_klasifikasi", e.target.value)}
            placeholder="Contoh: Reputasi Instansi / Sumber Daya Manusia"
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Pemilik Aset
          </label>
          <input
            type="text"
            value={item.pemilik_aset || ""}
            onChange={(e) => onUpdate(index, "pemilik_aset", e.target.value)}
            placeholder="Contoh: Bidang APTIKA / Tim Pengembang"
            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </div>

      <div className="p-4 rounded-xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-purple-900 dark:text-purple-300 uppercase tracking-wider">
            Penilaian Tingkat Risiko Keamanan (CIA Matrix)
          </span>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Nilai Aset:</span>
            <span className="w-6 h-6 rounded-md bg-white dark:bg-slate-800 border border-purple-200 dark:border-purple-800 font-extrabold text-xs flex items-center justify-center text-purple-700 dark:text-purple-300">
              {item.nilai}
            </span>
            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${badgeClass}`}>
              {item.keterangan}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Kerahasiaan (Confidentiality)
            </label>
            <select
              value={item.kerahasiaan}
              onChange={(e) => onUpdate(index, "kerahasiaan", Number(e.target.value))}
              className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-purple-200 dark:border-purple-800 rounded-xl text-xs font-bold text-purple-900 dark:text-purple-300 outline-none"
            >
              <option value={1}>1 - Rendah</option>
              <option value={2}>2 - Sedang</option>
              <option value={3}>3 - Tinggi</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Integritas (Integrity)
            </label>
            <select
              value={item.integritas}
              onChange={(e) => onUpdate(index, "integritas", Number(e.target.value))}
              className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-purple-200 dark:border-purple-800 rounded-xl text-xs font-bold text-purple-900 dark:text-purple-300 outline-none"
            >
              <option value={1}>1 - Rendah</option>
              <option value={2}>2 - Sedang</option>
              <option value={3}>3 - Tinggi</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Ketersediaan (Availability)
            </label>
            <select
              value={item.ketersediaan}
              onChange={(e) => onUpdate(index, "ketersediaan", Number(e.target.value))}
              className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-purple-200 dark:border-purple-800 rounded-xl text-xs font-bold text-purple-900 dark:text-purple-300 outline-none"
            >
              <option value={1}>1 - Rendah</option>
              <option value={2}>2 - Sedang</option>
              <option value={3}>3 - Tinggi</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
