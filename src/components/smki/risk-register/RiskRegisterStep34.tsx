import type { SmkiFr002AnnexItem, SmkiFr002PegawaiOption } from "@/services/api";

const inputCls =
  "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none";
const areaCls =
  "w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none";

interface Step3Props {
  existingControl: string;
  setExistingControl: (v: string) => void;
  referensiDokumen: string;
  setReferensiDokumen: (v: string) => void;
  kodeAnnex: string;
  onAnnexChange: (v: string) => void;
  annexes: SmkiFr002AnnexItem[];
  currentL: number;
  setCurrentL: (v: number) => void;
  currentI: number;
  setCurrentI: (v: number) => void;
  current: { score: number; label: string; color: string; status: string };
}

export function RiskRegisterStep3({
  existingControl, setExistingControl, referensiDokumen, setReferensiDokumen,
  kodeAnnex, onAnnexChange, annexes, currentL, setCurrentL, currentI, setCurrentI, current,
}: Step3Props) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Existing Control (Pengendalian Saat Ini)
        </label>
        <textarea
          rows={3}
          value={existingControl}
          onChange={(e) => setExistingControl(e.target.value)}
          placeholder="Review dokumen dan diseminasi minimal satu kali dalam setahun..."
          className={areaCls}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Referensi Dokumen
          </label>
          <input
            type="text"
            value={referensiDokumen}
            onChange={(e) => setReferensiDokumen(e.target.value)}
            placeholder="e.g. Kebijakan SMKI / SOP Pengendalian Dokumen"
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Kontrol Annex ISO 27001
          </label>
          <select value={kodeAnnex} onChange={(e) => onAnnexChange(e.target.value)} className={inputCls}>
            <option value="">— Pilih Kontrol Annex ISO 27001 —</option>
            {annexes.map((a) => (
              <option key={a.kode_annex} value={a.kode_annex}>
                {a.kode_annex} — {a.nama_kontrol_iso.replace(new RegExp(`^${a.kode_annex}\\s*`), "")}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Current Likelihood (Setelah Existing Control)
          </label>
          <select value={currentL} onChange={(e) => setCurrentL(parseInt(e.target.value))} className={inputCls}>
            <option value={1}>1 — Sangat Rendah</option>
            <option value={2}>2 — Rendah</option>
            <option value={3}>3 — Menengah</option>
            <option value={4}>4 — Tinggi</option>
            <option value={5}>5 — Sangat Tinggi</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Current Impact (Setelah Existing Control)
          </label>
          <select value={currentI} onChange={(e) => setCurrentI(parseInt(e.target.value))} className={inputCls}>
            <option value={1}>1 — Tidak Signifikan</option>
            <option value={2}>2 — Kecil</option>
            <option value={3}>3 — Menengah</option>
            <option value={4}>4 — Besar</option>
            <option value={5}>5 — Sangat Besar</option>
          </select>
        </div>
      </div>

      <div className="rounded-2xl bg-emerald-950 text-white p-6 shadow-inner flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            CURRENT RISK (RISIKO SAAT INI SETELAH EXISTING CONTROL)
          </span>
          <div className="flex items-center gap-3 mt-3">
            <span className="text-3xl font-black bg-emerald-900/80 px-4 py-2 rounded-xl">{currentL}</span>
            <span className="text-xl font-bold text-emerald-400">&times;</span>
            <span className="text-3xl font-black bg-emerald-900/80 px-4 py-2 rounded-xl">{currentI}</span>
            <span className="text-xl font-bold text-emerald-400">=</span>
            <span className="text-4xl font-extrabold">{current.score}</span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <span className={`rounded-xl px-4 py-1.5 text-xs font-extrabold uppercase shadow-sm ${current.color}`}>
            {current.score} - {current.label}
          </span>
          <span className="rounded-lg bg-emerald-800/80 text-emerald-200 px-3 py-1 text-[11px] font-semibold">
            {current.status}
          </span>
        </div>
      </div>
    </div>
  );
}

interface Step4Props {
  pegawais: SmkiFr002PegawaiOption[];
  opsiTreatment: string;
  setOpsiTreatment: (v: string) => void;
  uraianRtp: string;
  setUraianRtp: (v: string) => void;
  targetSelesai: string;
  setTargetSelesai: (v: string) => void;
  pic: string;
  setPic: (v: string) => void;
  prioritas: string;
  setPrioritas: (v: string) => void;
  ownership: string;
  setOwnership: (v: string) => void;
  statusMonitoring: "Open" | "On Progress" | "Closed";
  setStatusMonitoring: (v: "Open" | "On Progress" | "Closed") => void;
  keterangan: string;
  setKeterangan: (v: string) => void;
  residualL: number;
  setResidualL: (v: number) => void;
  residualI: number;
  setResidualI: (v: number) => void;
  residual: { score: number; label: string; color: string };
}

export function RiskRegisterStep4({
  pegawais, opsiTreatment, setOpsiTreatment, uraianRtp, setUraianRtp,
  targetSelesai, setTargetSelesai, pic, setPic, prioritas, setPrioritas,
  ownership, setOwnership, statusMonitoring, setStatusMonitoring,
  keterangan, setKeterangan, residualL, setResidualL, residualI, setResidualI, residual,
}: Step4Props) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Rencana Penanggulangan Risiko (Risk Treatment Plan)
        </label>
        <input
          type="text"
          value={opsiTreatment}
          onChange={(e) => setOpsiTreatment(e.target.value)}
          placeholder="e.g. Menerapkan pengingat review dan persetujuan dokumen digital"
          className={inputCls}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
          Uraian Detail Rencana Mitigasi
        </label>
        <textarea
          rows={2}
          value={uraianRtp}
          onChange={(e) => setUraianRtp(e.target.value)}
          placeholder="Menetapkan pemilik dokumen dan jadwal review berkala secara otomatis..."
          className={areaCls}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Target Selesai</label>
          <input type="date" value={targetSelesai} onChange={(e) => setTargetSelesai(e.target.value)} className={areaCls} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            PIC (Person In Charge) — dari Data Master Pegawai
          </label>
          {pegawais.length > 0 ? (
            <select value={pic} onChange={(e) => setPic(e.target.value)} className={inputCls}>
              <option value="">— Pilih Pegawai —</option>
              {pegawais.map((p) => {
                const label = p.nip ? `${p.nama} — ${p.nip}` : p.nama;
                return (
                  <option key={p.id} value={p.nama}>
                    {p.jabatan ? `${label} (${p.jabatan})` : label}
                  </option>
                );
              })}
              {pic && !pegawais.some((p) => p.nama === pic) && <option value={pic}>{pic} (lainnya)</option>}
            </select>
          ) : (
            <input
              type="text"
              value={pic}
              onChange={(e) => setPic(e.target.value)}
              placeholder="Nama penanggung jawab rencana mitigasi"
              className={inputCls}
            />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Prioritas Penanganan</label>
          <select value={prioritas} onChange={(e) => setPrioritas(e.target.value)} className={inputCls}>
            <option value="Rendah">Rendah</option>
            <option value="Menengah">Menengah</option>
            <option value="Tinggi">Tinggi</option>
            <option value="Sangat Tinggi">Sangat Tinggi</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Ownership (Kepemilikan Risiko)</label>
          <input type="text" value={ownership} onChange={(e) => setOwnership(e.target.value)} className={inputCls} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Status Monitoring</label>
          <select
            value={statusMonitoring}
            onChange={(e) => setStatusMonitoring(e.target.value as "Open" | "On Progress" | "Closed")}
            className={inputCls}
          >
            <option value="Open">Open</option>
            <option value="On Progress">On Progress</option>
            <option value="Closed">Closed</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Keterangan (Kolom Ket Template)</label>
          <input
            type="text"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            placeholder="Keterangan tambahan monitoring..."
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Residual Likelihood</label>
          <select value={residualL} onChange={(e) => setResidualL(parseInt(e.target.value))} className={inputCls}>
            <option value={1}>1 — Sangat Rendah</option>
            <option value={2}>2 — Rendah</option>
            <option value={3}>3 — Menengah</option>
            <option value={4}>4 — Tinggi</option>
            <option value={5}>5 — Sangat Tinggi</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Residual Impact</label>
          <div className="flex items-center gap-2">
            <select value={residualI} onChange={(e) => setResidualI(parseInt(e.target.value))} className={inputCls}>
              <option value={1}>1 — Tidak Signifikan</option>
              <option value={2}>2 — Kecil</option>
              <option value={3}>3 — Menengah</option>
              <option value={4}>4 — Besar</option>
              <option value={5}>5 — Sangat Besar</option>
            </select>
            <span className={`px-3 py-2 rounded-xl text-xs font-black shrink-0 ${residual.color}`}>
              {residual.score}-{residual.label}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
