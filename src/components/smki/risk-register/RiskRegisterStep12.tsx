import { CheckCircle2 } from "lucide-react";
import type { SmkiFr002KategoriItem } from "@/services/api";

const inputCls =
  "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none";
const areaCls =
  "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none";

interface Step1Props {
  kategoris: SmkiFr002KategoriItem[];
  kodeKategori: string;
  setKodeKategori: (v: string) => void;
  namaAsetProses: string;
  setNamaAsetProses: (v: string) => void;
  kerawanan: string;
  setKerawanan: (v: string) => void;
  ancaman: string;
  setAncaman: (v: string) => void;
  ciaC: boolean;
  setCiaC: (v: boolean) => void;
  ciaI: boolean;
  setCiaI: (v: boolean) => void;
  ciaA: boolean;
  setCiaA: (v: boolean) => void;
  uraianDampak: string;
  setUraianDampak: (v: string) => void;
}

export function RiskRegisterStep1({
  kategoris, kodeKategori, setKodeKategori, namaAsetProses, setNamaAsetProses,
  kerawanan, setKerawanan, ancaman, setAncaman,
  ciaC, setCiaC, ciaI, setCiaI, ciaA, setCiaA,
  uraianDampak, setUraianDampak,
}: Step1Props) {
  const ciaOptions = [
    { key: "C", label: "Confidentiality", checked: ciaC, set: setCiaC },
    { key: "I", label: "Integrity", checked: ciaI, set: setCiaI },
    { key: "A", label: "Availability", checked: ciaA, set: setCiaA },
  ];

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Kategori Aset (Format Resmi A—E)
        </label>
        <select value={kodeKategori} onChange={(e) => setKodeKategori(e.target.value)} className={inputCls}>
          {kategoris.map((k) => (
            <option key={k.kode_kategori} value={k.kode_kategori}>
              {k.kode_kategori}. {k.nama_kategori_aset}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Nama Aset / Proses / Layanan <span className="text-rose-500">*</span>
        </label>
        <input
          type="text"
          value={namaAsetProses}
          onChange={(e) => setNamaAsetProses(e.target.value)}
          placeholder="Contoh: Dokumen Kebijakan Keamanan Informasi / Server Database"
          className={inputCls}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Kerawanan (Vulnerability)
          </label>
          <textarea
            rows={3}
            value={kerawanan}
            onChange={(e) => setKerawanan(e.target.value)}
            placeholder="Kerentanan atau kelemahan sistem / proses..."
            className={areaCls}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Ancaman (Threat)
          </label>
          <textarea
            rows={3}
            value={ancaman}
            onChange={(e) => setAncaman(e.target.value)}
            placeholder="Potensi ancaman yang dapat mengeksploitasi kerawanan..."
            className={areaCls}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Kategori Ancaman (CIA Triad)
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            {ciaOptions.map((opt) => (
              <label
                key={opt.key}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border cursor-pointer transition ${
                  opt.checked
                    ? "bg-emerald-50 border-emerald-500 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                    : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                }`}
              >
                <input
                  type="checkbox"
                  checked={opt.checked}
                  onChange={(e) => opt.set(e.target.checked)}
                  className="sr-only"
                />
                <span className="text-sm font-black">{opt.key}</span>
                <span className="text-[10px] mt-0.5">{opt.label}</span>
              </label>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Uraian Dampak (Impact Description)
          </label>
          <textarea
            rows={3}
            value={uraianDampak}
            onChange={(e) => setUraianDampak(e.target.value)}
            placeholder="Jelaskan dampak terhadap operasional dan reputasi organisasi..."
            className={areaCls}
          />
        </div>
      </div>
    </div>
  );
}

interface Step2Props {
  inherentL: number;
  setInherentL: (v: number) => void;
  inherentI: number;
  setInherentI: (v: number) => void;
  inherent: { score: number; label: string; color: string; status: string };
}

export function RiskRegisterStep2({
  inherentL, setInherentL, inherentI, setInherentI, inherent,
}: Step2Props) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Kemungkinan / Likelihood (1—5)
          </label>
          <select value={inherentL} onChange={(e) => setInherentL(parseInt(e.target.value))} className={inputCls}>
            <option value={1}>1 — Sangat Rendah</option>
            <option value={2}>2 — Rendah</option>
            <option value={3}>3 — Menengah</option>
            <option value={4}>4 — Tinggi</option>
            <option value={5}>5 — Sangat Tinggi</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Dampak / Impact (1—5)
          </label>
          <select value={inherentI} onChange={(e) => setInherentI(parseInt(e.target.value))} className={inputCls}>
            <option value={1}>1 — Tidak Signifikan</option>
            <option value={2}>2 — Kecil</option>
            <option value={3}>3 — Menengah</option>
            <option value={4}>4 — Besar</option>
            <option value={5}>5 — Sangat Besar</option>
          </select>
        </div>
      </div>

      <div className="rounded-2xl bg-emerald-900 text-white p-6 shadow-inner flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            RISIKO TANPA PENGENDALIAN (INHERENT RISK)
          </span>
          <div className="flex items-center gap-3 mt-3">
            <span className="text-3xl font-black bg-emerald-800/80 px-4 py-2 rounded-xl">{inherentL}</span>
            <span className="text-xl font-bold text-emerald-300">&times;</span>
            <span className="text-3xl font-black bg-emerald-800/80 px-4 py-2 rounded-xl">{inherentI}</span>
            <span className="text-xl font-bold text-emerald-300">=</span>
            <span className="text-4xl font-extrabold">{inherent.score}</span>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span className={`rounded-xl px-4 py-2 text-sm font-extrabold uppercase shadow-sm ${inherent.color}`}>
            {inherent.score} - {inherent.label}
          </span>
          <span className="text-xs text-emerald-200 mt-2 font-medium">Status: {inherent.status}</span>
        </div>
      </div>

      <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 p-4 text-xs text-emerald-900 dark:text-emerald-300 flex items-center gap-3">
        <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
        <p>
          Nilai dihitung otomatis dari <strong>Likelihood &times; Impact</strong>. Skor {inherent.score} memerlukan pengendalian sesuai kriteria matriks risiko FR-002.
        </p>
      </div>
    </div>
  );
}
