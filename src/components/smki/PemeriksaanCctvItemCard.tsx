import React from "react";
import { Trash2 } from "lucide-react";
import {
  CctvItem,
  FUNGSI_OPTIONS,
  KesesuaianWaktu,
  Lingkup,
  OBSTACLE_OPTIONS,
  PemeriksaanCctv,
  PemeriksaanFormPayload,
  REKAMAN_OPTIONS,
} from "@/services/smki/pemeriksaanCctvService";

export const emptyItem = (): CctvItem => ({
  kode_cctv: "", nama_cctv: "", lokasi: "", fungsi: "Berfungsi", rekaman: "Baik", obstacle: "Tidak Ada",
  keterangan: "", tindak_lanjut: "", petugas: "",
});
export const today = () => new Date().toISOString().slice(0, 10);

export const inputCls = (err?: boolean) =>
  `w-full px-3 py-2 rounded-xl border bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:ring-2 focus:ring-emerald-500/40 ${
    err ? "border-red-400" : "border-slate-200 dark:border-slate-700"
  }`;
export const labelCls = "block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1";

const str = (v?: string | null) => v || "";
const nz = (v?: string | null) => str(v).trim() || null;

export function normalizeInitialCctvState(initialData?: PemeriksaanCctv | null) {
  if (!initialData) {
    return {
      lingkup: "Data Center" as Lingkup,
      perangkat: "",
      tanggal: today(),
      kesesuaian: "Sesuai" as KesesuaianWaktu,
      pemeriksa: "",
      nipPemeriksa: "",
      ditandatanganiDi: "Bandung",
      tanggalTtd: "",
      items: [emptyItem()],
    };
  }
  const hasItems = Array.isArray(initialData.items) && initialData.items.length > 0;
  return {
    lingkup: initialData.lingkup,
    perangkat: initialData.perangkat_perekaman,
    tanggal: initialData.tanggal_pemeriksaan,
    kesesuaian: initialData.kesesuaian_waktu,
    pemeriksa: str(initialData.nama_pemeriksa),
    nipPemeriksa: str(initialData.nip_pemeriksa),
    ditandatanganiDi: initialData.ditandatangani_di || "Bandung",
    tanggalTtd: initialData.tanggal_ttd ? String(initialData.tanggal_ttd).slice(0, 10) : "",
    items: (hasItems && initialData.items)
      ? initialData.items.map((i) => ({
          kode_cctv: i.kode_cctv, nama_cctv: i.nama_cctv, lokasi: i.lokasi,
          fungsi: i.fungsi, rekaman: i.rekaman, obstacle: i.obstacle,
          keterangan: str(i.keterangan), tindak_lanjut: str(i.tindak_lanjut), petugas: str(i.petugas),
        }))
      : [emptyItem()],
  };
}

export function validateCctvForm(perangkat: string, tanggal: string, items: CctvItem[]) {
  const next: Record<string, string> = {};
  if (!perangkat.trim()) next.perangkat = "Perangkat perekaman wajib diisi";
  if (!tanggal) next.tanggal = "Tanggal pemeriksaan wajib diisi";
  items.forEach((it, i) => {
    if (!it.kode_cctv.trim()) next[`kode_${i}`] = "Wajib diisi";
    if (!it.nama_cctv.trim()) next[`nama_${i}`] = "Wajib diisi";
    if (!it.lokasi.trim()) next[`lokasi_${i}`] = "Wajib diisi";
  });
  return next;
}

export function buildCctvPayload(params: {
  lingkup: Lingkup;
  perangkat: string;
  tanggal: string;
  kesesuaian: KesesuaianWaktu;
  pemeriksa: string;
  nipPemeriksa: string;
  ditandatanganiDi: string;
  tanggalTtd: string;
  items: CctvItem[];
}): PemeriksaanFormPayload {
  return {
    lingkup: params.lingkup,
    perangkat_perekaman: params.perangkat.trim(),
    tanggal_pemeriksaan: params.tanggal,
    kesesuaian_waktu: params.kesesuaian,
    nama_pemeriksa: nz(params.pemeriksa),
    nip_pemeriksa: nz(params.nipPemeriksa),
    ditandatangani_di: nz(params.ditandatanganiDi),
    tanggal_ttd: nz(params.tanggalTtd),
    items: params.items.map((it) => ({
      kode_cctv: it.kode_cctv.trim(),
      nama_cctv: it.nama_cctv.trim(),
      lokasi: it.lokasi.trim(),
      fungsi: it.fungsi,
      rekaman: it.rekaman,
      obstacle: it.obstacle,
      keterangan: nz(it.keterangan),
      tindak_lanjut: nz(it.tindak_lanjut),
      petugas: nz(it.petugas),
    })),
  };
}

export function CctvItemCard({
  it,
  idx,
  canRemove,
  errors,
  onUpdate,
  onRemove,
}: {
  it: CctvItem;
  idx: number;
  canRemove: boolean;
  errors: Record<string, string>;
  onUpdate: (idx: number, field: keyof CctvItem, value: string) => void;
  onRemove: (idx: number) => void;
}) {
  const errKode = errors[`kode_${idx}`];
  const errNama = errors[`nama_${idx}`];
  const errLokasi = errors[`lokasi_${idx}`];

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">{idx + 1}</span>
          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">CCTV</span>
        </div>
        {canRemove && (
          <button type="button" onClick={() => onRemove(idx)} className="inline-flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-700">
            <Trash2 size={14} /> Hapus
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className={labelCls}>Kode CCTV <span className="text-red-500">*</span></label>
          <input value={it.kode_cctv} onChange={(e) => onUpdate(idx, "kode_cctv", e.target.value)} placeholder="CCTV-DC-01" className={inputCls(Boolean(errKode))} />
          {errKode && <p className="text-[11px] text-red-500 mt-1">{errKode}</p>}
        </div>
        <div>
          <label className={labelCls}>Nama CCTV <span className="text-red-500">*</span></label>
          <input value={it.nama_cctv} onChange={(e) => onUpdate(idx, "nama_cctv", e.target.value)} placeholder="CCTV Pintu Masuk" className={inputCls(Boolean(errNama))} />
          {errNama && <p className="text-[11px] text-red-500 mt-1">{errNama}</p>}
        </div>
        <div>
          <label className={labelCls}>Lokasi <span className="text-red-500">*</span></label>
          <input value={it.lokasi} onChange={(e) => onUpdate(idx, "lokasi", e.target.value)} placeholder="Lantai 1" className={inputCls(Boolean(errLokasi))} />
          {errLokasi && <p className="text-[11px] text-red-500 mt-1">{errLokasi}</p>}
        </div>

        <div>
          <label className={labelCls}>Fungsi <span className="text-red-500">*</span></label>
          <select value={it.fungsi} onChange={(e) => onUpdate(idx, "fungsi", e.target.value)} className={inputCls()}>
            {FUNGSI_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>Rekaman <span className="text-red-500">*</span></label>
          <select value={it.rekaman} onChange={(e) => onUpdate(idx, "rekaman", e.target.value)} className={inputCls()}>
            {REKAMAN_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls}>Obstacle <span className="text-red-500">*</span></label>
          <select value={it.obstacle} onChange={(e) => onUpdate(idx, "obstacle", e.target.value)} className={inputCls()}>
            {OBSTACLE_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>

        <div>
          <label className={labelCls}>Keterangan</label>
          <textarea value={str(it.keterangan)} onChange={(e) => onUpdate(idx, "keterangan", e.target.value)} rows={2} className={`${inputCls()} resize-none`} />
        </div>
        <div>
          <label className={labelCls}>Tindak Lanjut</label>
          <textarea value={str(it.tindak_lanjut)} onChange={(e) => onUpdate(idx, "tindak_lanjut", e.target.value)} rows={2} className={`${inputCls()} resize-none`} />
        </div>
        <div>
          <label className={labelCls}>Petugas</label>
          <input value={str(it.petugas)} onChange={(e) => onUpdate(idx, "petugas", e.target.value)} placeholder="Nama petugas" className={inputCls()} />
        </div>
      </div>
    </div>
  );
}
