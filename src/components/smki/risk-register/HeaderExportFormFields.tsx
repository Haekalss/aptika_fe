import React from "react";
import { SmkiFr002HeaderData, SmkiFr002PegawaiOption } from "@/services/api";

interface HeaderExportFormFieldsProps {
  formData: SmkiFr002HeaderData;
  setFormData: React.Dispatch<React.SetStateAction<SmkiFr002HeaderData>>;
  pegawais: SmkiFr002PegawaiOption[];
  signer: string;
  onPengesahChange: (id: string) => void;
  disabled: boolean;
}

const inputCls =
  "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none";

export default function HeaderExportFormFields({
  formData,
  setFormData,
  pegawais,
  signer,
  onPengesahChange,
  disabled,
}: HeaderExportFormFieldsProps) {
  return (
    <fieldset disabled={disabled} className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Tahun Periode
        </label>
        <input
          type="number"
          value={formData.tahun_periode || ""}
          onChange={(e) => setFormData({ ...formData, tahun_periode: Number(e.target.value) })}
          className={inputCls}
          required
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Ruang Lingkup (Scope)
        </label>
        <input
          type="text"
          value={formData.ruang_lingkup}
          onChange={(e) => setFormData({ ...formData, ruang_lingkup: e.target.value })}
          className={inputCls}
          placeholder="e.g. Fisik Data Center"
          required
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          No. Revisi
        </label>
        <input
          type="text"
          value={formData.no_revisi}
          onChange={(e) => setFormData({ ...formData, no_revisi: e.target.value })}
          className={inputCls}
          placeholder="e.g. 4.0"
          required
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Klasifikasi Keamanan
        </label>
        <input
          type="text"
          value={formData.klasifikasi}
          onChange={(e) => setFormData({ ...formData, klasifikasi: e.target.value })}
          className={inputCls}
          placeholder="e.g. Internal / Rahasia"
          required
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Tanggal Dokumen Berlaku
        </label>
        <input
          type="date"
          value={formData.tanggal_dokumen || ""}
          onChange={(e) => setFormData({ ...formData, tanggal_dokumen: e.target.value })}
          className={inputCls}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Jabatan Pengesah (Spesimen)
        </label>
        <input
          type="text"
          value={formData.jabatan_pengesah}
          onChange={(e) => setFormData({ ...formData, jabatan_pengesah: e.target.value })}
          className={inputCls}
          required
        />
      </div>

      <div className="md:col-span-2">
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Nama Lengkap Pengesah — dari Data Master Pegawai
        </label>
        {pegawais.length > 0 ? (
          <select value={signer} onChange={(e) => onPengesahChange(e.target.value)} className={inputCls} required>
            <option value="">— Pilih Pegawai Pengesah —</option>
            {pegawais.map((p) => (
              <option key={p.id} value={String(p.id)}>
                {p.nip ? `${p.nama} — ${p.nip}` : p.nama}{p.jabatan ? ` (${p.jabatan})` : ""}
              </option>
            ))}
            {signer === "manual" && (
              <option value="manual">{formData.nama_pengesah} (lainnya)</option>
            )}
          </select>
        ) : (
          <input
            type="text"
            value={formData.nama_pengesah}
            onChange={(e) => setFormData({ ...formData, nama_pengesah: e.target.value, nip_pengesah: "" })}
            className={inputCls}
            required
          />
        )}
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          NIP Pengesah
        </label>
        <input
          type="text"
          value={formData.nip_pengesah || ""}
          onChange={(e) => setFormData({ ...formData, nip_pengesah: e.target.value })}
          className={inputCls}
          placeholder="Otomatis terisi dari data pegawai"
        />
      </div>
    </fieldset>
  );
}
