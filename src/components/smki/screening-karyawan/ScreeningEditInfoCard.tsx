import React from "react";
import { Info } from "lucide-react";
import { ScreeningKaryawanLookupData } from "@/services/api";

interface ScreeningEditInfoCardProps {
  tahun: number;
  onTahunChange: (val: number) => void;
  namaKaryawan: string;
  onNamaKaryawanChange: (val: string) => void;
  idJabatan: string;
  onIdJabatanChange: (val: string) => void;
  idBidang: string;
  onIdBidangChange: (val: string) => void;
  tanggalScreening: string;
  onTanggalScreeningChange: (val: string) => void;
  kesimpulan: string;
  onKesimpulanChange: (val: string) => void;
  catatan: string;
  onCatatanChange: (val: string) => void;
  lookup: ScreeningKaryawanLookupData;
}

export default function ScreeningEditInfoCard({
  tahun,
  onTahunChange,
  namaKaryawan,
  onNamaKaryawanChange,
  idJabatan,
  onIdJabatanChange,
  idBidang,
  onIdBidangChange,
  tanggalScreening,
  onTanggalScreeningChange,
  kesimpulan,
  onKesimpulanChange,
  catatan,
  onCatatanChange,
  lookup,
}: ScreeningEditInfoCardProps) {
  const inputCls =
    "w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/30";

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col gap-5">
      <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 border-b border-slate-100 dark:border-slate-800 pb-3">
        <Info size={18} />
        <h2 className="text-sm font-bold text-slate-900 dark:text-white">Informasi Karyawan</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Periode Tahun <span className="text-rose-500">*</span>
          </label>
          <select value={tahun} onChange={(e) => onTahunChange(Number(e.target.value))} className={inputCls}>
            {lookup.tahun_options.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Nama Karyawan <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={namaKaryawan}
            onChange={(e) => onNamaKaryawanChange(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Jabatan <span className="text-rose-500">*</span>
          </label>
          <select required value={idJabatan} onChange={(e) => onIdJabatanChange(e.target.value)} className={inputCls}>
            <option value="">Pilih Jabatan</option>
            {lookup.jabatan.map((j) => (
              <option key={j.id_jabatan} value={j.id_jabatan}>{j.nama_jabatan}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Bidang Penempatan <span className="text-rose-500">*</span>
          </label>
          <select required value={idBidang} onChange={(e) => onIdBidangChange(e.target.value)} className={inputCls}>
            <option value="">Pilih Bidang</option>
            {lookup.bidang.map((b) => (
              <option key={b.id_bidang} value={b.id_bidang}>{b.nama_bidang}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Tanggal Screening <span className="text-rose-500">*</span>
          </label>
          <input
            type="date"
            required
            value={tanggalScreening}
            onChange={(e) => onTanggalScreeningChange(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Kesimpulan Utama <span className="text-rose-500">*</span>
          </label>
          <select value={kesimpulan} onChange={(e) => onKesimpulanChange(e.target.value)} className={inputCls}>
            <option value="Administrasi Lengkap">Administrasi Lengkap</option>
            <option value="Perlu melengkapi administrasi">Perlu melengkapi administrasi</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Catatan Ringkas
          </label>
          <input
            type="text"
            placeholder="Catatan status..."
            value={catatan}
            onChange={(e) => onCatatanChange(e.target.value)}
            className={inputCls}
          />
        </div>
      </div>
    </div>
  );
}
