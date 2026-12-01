"use client";

import React from "react";
import { Building2 } from "lucide-react";
import { KerentananWebLookupPayload } from "@/services/api";
import { KerentananWebFormData } from "./kerentananWebUtils";

interface Props {
  isEditMode: boolean;
  suggestedNoDokumen: string;
  lookupData: KerentananWebLookupPayload;
  formData: KerentananWebFormData;
  setFormData: React.Dispatch<React.SetStateAction<KerentananWebFormData>>;
}

export function KerentananWebFormMetadataSection({
  isEditMode,
  suggestedNoDokumen,
  lookupData,
  formData,
  setFormData,
}: Props) {
  const handleSelectApp = (appIdStr: string) => {
    const id = appIdStr ? Number(appIdStr) : null;
    const found = lookupData.applications.find((a) => a.id === id);
    setFormData((prev) => ({
      ...prev,
      aplikasi_id: id,
      nama_aplikasi: found ? found.nama_sistem : prev.nama_aplikasi,
      nama_instansi: found?.pemilik ? found.pemilik : prev.nama_instansi,
    }));
  };

  const handlePicChange = (val: string) => {
    const found = lookupData.pegawais.find((p) => p.nama.toLowerCase() === val.trim().toLowerCase());
    setFormData((prev) => ({
      ...prev,
      pic: val,
      jabatan: found?.jabatan || prev.jabatan,
    }));
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
        <h4 className="text-[11px] font-extrabold tracking-wider text-[#0f2540] dark:text-violet-400 uppercase flex items-center gap-2">
          <Building2 size={13} />
          IDENTITAS INSTANSI, APLIKASI &amp; PENILAIAN
        </h4>
        <span className="text-[10px] font-mono text-slate-400">
          {isEditMode ? formData.no_dokumen : `Rekomendasi: ${suggestedNoDokumen}`}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Nomor Dokumen
          </label>
          <input
            type="text"
            value={formData.no_dokumen}
            onChange={(e) => setFormData({ ...formData, no_dokumen: e.target.value })}
            placeholder={suggestedNoDokumen || "Otomatis jika dikosongkan"}
            className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-slate-800 dark:text-white"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              No. Revisi
            </label>
            <input
              type="text"
              value={formData.no_revisi}
              onChange={(e) => setFormData({ ...formData, no_revisi: e.target.value })}
              placeholder="0.0"
              className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Tanggal Terbit
            </label>
            <input
              type="date"
              value={formData.tanggal_terbit}
              onChange={(e) => setFormData({ ...formData, tanggal_terbit: e.target.value })}
              className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Pilih dari Katalog Aset Sistem Informasi (Opsional)
          </label>
          <select
            value={formData.aplikasi_id ?? ""}
            onChange={(e) => handleSelectApp(e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
          >
            <option value="">-- Input Manual atau Pilih Aplikasi --</option>
            {lookupData.applications.map((app) => (
              <option key={app.id} value={app.id}>
                {app.nama_sistem} {app.kode_sistem_info ? `(${app.kode_sistem_info})` : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Nama Instansi (Master OPD)
          </label>
          <select
            value={lookupData.opds.some((o) => o.name === formData.nama_instansi) ? formData.nama_instansi : "__manual__"}
            onChange={(e) =>
              setFormData({
                ...formData,
                nama_instansi: e.target.value === "__manual__" ? "" : e.target.value,
              })
            }
            className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
          >
            <option value="__manual__">-- Lainnya / Input Manual --</option>
            {lookupData.opds.map((opd) => (
              <option key={opd.id} value={opd.name}>
                {opd.name}
              </option>
            ))}
          </select>
          {!lookupData.opds.some((o) => o.name === formData.nama_instansi) && (
            <input
              type="text"
              value={formData.nama_instansi}
              onChange={(e) => setFormData({ ...formData, nama_instansi: e.target.value })}
              placeholder="Ketik nama instansi manual..."
              className="mt-1.5 w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-white"
            />
          )}
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Nama Aplikasi <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={formData.nama_aplikasi}
            onChange={(e) => setFormData({ ...formData, nama_aplikasi: e.target.value })}
            placeholder="Contoh: Sistem Informasi Tata Kelola Aptika"
            className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
            PIC Aplikasi (Master Pegawai)
          </label>
          <select
            value={lookupData.pegawais.some((p) => p.nama === formData.pic) ? formData.pic : "__manual__"}
            onChange={(e) => handlePicChange(e.target.value === "__manual__" ? "" : e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
          >
            <option value="__manual__">-- Lainnya / Input Manual --</option>
            {lookupData.pegawais.map((p) => (
              <option key={p.id} value={p.nama}>
                {p.nama}{p.jabatan ? ` — ${p.jabatan}` : ""}
              </option>
            ))}
          </select>
          {!lookupData.pegawais.some((p) => p.nama === formData.pic) && (
            <input
              type="text"
              value={formData.pic}
              onChange={(e) => handlePicChange(e.target.value)}
              placeholder="Ketik nama PIC manual..."
              className="mt-1.5 w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-white"
            />
          )}
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Jabatan PIC
          </label>
          <input
            type="text"
            value={formData.jabatan}
            onChange={(e) => setFormData({ ...formData, jabatan: e.target.value })}
            placeholder="Contoh: Pranata Komputer Ahli Pertama"
            className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Tanggal Penilaian
          </label>
          <input
            type="date"
            value={formData.tanggal_penilaian}
            onChange={(e) => setFormData({ ...formData, tanggal_penilaian: e.target.value })}
            className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
            Status Dokumen
          </label>
          <select
            value={formData.status}
            onChange={(e) =>
              setFormData({
                ...formData,
                status: e.target.value as KerentananWebFormData["status"],
              })
            }
            className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
          >
            <option value="Draft">Draft</option>
            <option value="Dalam Proses">Dalam Proses</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Selesai">Selesai</option>
          </select>
        </div>
      </div>
    </div>
  );
}
