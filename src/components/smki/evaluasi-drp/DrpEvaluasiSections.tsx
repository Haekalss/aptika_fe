import React from "react";
import { Plus, Trash2 } from "lucide-react";
import FormField from "@/components/ui/FormField";
import SectionTitle from "@/components/ui/SectionTitle";
import { CHECKLIST_GROUPS, DrpChecklist, DrpProses, DrpTim, DrpWaktu } from "@/services/smki/drpEvaluasiService";

export const drpInputCls =
  "w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500";
export const drpAreaCls = `${drpInputCls} resize-none`;

function RowCard({ no, title, onRemove, children }: { no: number; title: string; onRemove?: () => void; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">{no}</span>
          <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{title}</span>
        </div>
        {onRemove && (
          <button type="button" onClick={onRemove} className="inline-flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-700">
            <Trash2 size={14} /> Hapus
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

function AddRow({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-sm font-bold hover:border-emerald-400 hover:text-emerald-600 transition-colors"
    >
      <Plus size={16} /> {label}
    </button>
  );
}

export function EvaluasiWaktuSection({
  waktu, onPatch, onDrop, onAdd,
}: {
  waktu: DrpWaktu[];
  onPatch: (idx: number, p: Partial<DrpWaktu>) => void;
  onDrop: (idx: number) => void;
  onAdd: () => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <SectionTitle title="Evaluasi – Persyaratan Waktu" />
        <span className="text-xs text-slate-400">{waktu.length} baris</span>
      </div>
      {waktu.map((r, i) => (
        <RowCard key={i} no={i + 1} title="Sistem TI" onRemove={waktu.length > 1 ? () => onDrop(i) : undefined}>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <FormField label="Sistem TI">
              <input type="text" value={r.sistem_ti} onChange={(e) => onPatch(i, { sistem_ti: e.target.value })} placeholder="Nama sistem" className={drpInputCls} />
            </FormField>
            <FormField label="RTO Ideal">
              <input type="text" value={r.rto_ideal ?? ""} onChange={(e) => onPatch(i, { rto_ideal: e.target.value })} placeholder="Contoh: 4 jam" className={drpInputCls} />
            </FormField>
            <FormField label="Pencapaian RTO">
              <input type="text" value={r.pencapaian_rto ?? ""} onChange={(e) => onPatch(i, { pencapaian_rto: e.target.value })} placeholder="Contoh: 5 jam" className={drpInputCls} />
            </FormField>
            <FormField label="Kendala">
              <input type="text" value={r.kendala ?? ""} onChange={(e) => onPatch(i, { kendala: e.target.value })} className={drpInputCls} />
            </FormField>
          </div>
        </RowCard>
      ))}
      <AddRow label="Tambah Sistem TI" onClick={onAdd} />
    </div>
  );
}

export function EvaluasiProsesSection({
  proses, onPatch, onDrop, onAdd,
}: {
  proses: DrpProses[];
  onPatch: (idx: number, p: Partial<DrpProses>) => void;
  onDrop: (idx: number) => void;
  onAdd: () => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <SectionTitle title="Evaluasi – Proses DRP" />
        <span className="text-xs text-slate-400">{proses.length} baris</span>
      </div>
      {proses.map((r, i) => (
        <RowCard key={i} no={i + 1} title="Proses" onRemove={proses.length > 1 ? () => onDrop(i) : undefined}>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
            <FormField label="Proses">
              <input type="text" value={r.proses} onChange={(e) => onPatch(i, { proses: e.target.value })} className={drpInputCls} />
            </FormField>
            <FormField label="Aktivitas">
              <textarea rows={2} value={r.aktivitas ?? ""} onChange={(e) => onPatch(i, { aktivitas: e.target.value })} className={drpAreaCls} />
            </FormField>
            <FormField label="Hasil Evaluasi">
              <textarea rows={2} value={r.hasil_evaluasi ?? ""} onChange={(e) => onPatch(i, { hasil_evaluasi: e.target.value })} className={drpAreaCls} />
            </FormField>
            <FormField label="Rekomendasi">
              <textarea rows={2} value={r.rekomendasi ?? ""} onChange={(e) => onPatch(i, { rekomendasi: e.target.value })} className={drpAreaCls} />
            </FormField>
            <FormField label="PIC">
              <input type="text" value={r.pic ?? ""} onChange={(e) => onPatch(i, { pic: e.target.value })} className={drpInputCls} />
            </FormField>
          </div>
        </RowCard>
      ))}
      <AddRow label="Tambah Proses DRP" onClick={onAdd} />
    </div>
  );
}

export function EvaluasiTimSection({
  tim, onPatch, onDrop, onAdd,
}: {
  tim: DrpTim[];
  onPatch: (idx: number, p: Partial<DrpTim>) => void;
  onDrop: (idx: number) => void;
  onAdd: () => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <SectionTitle title="Evaluasi – Team" />
        <span className="text-xs text-slate-400">{tim.length} baris</span>
      </div>
      {tim.map((r, i) => (
        <RowCard key={i} no={i + 1} title="Peran" onRemove={tim.length > 1 ? () => onDrop(i) : undefined}>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <FormField label="Peran">
              <input type="text" value={r.peran} onChange={(e) => onPatch(i, { peran: e.target.value })} className={drpInputCls} />
            </FormField>
            <FormField label="Tanggung Jawab">
              <textarea rows={2} value={r.tanggung_jawab ?? ""} onChange={(e) => onPatch(i, { tanggung_jawab: e.target.value })} className={drpAreaCls} />
            </FormField>
            <FormField label="Evaluasi">
              <textarea rows={2} value={r.evaluasi ?? ""} onChange={(e) => onPatch(i, { evaluasi: e.target.value })} className={drpAreaCls} />
            </FormField>
            <FormField label="Rekomendasi">
              <textarea rows={2} value={r.rekomendasi ?? ""} onChange={(e) => onPatch(i, { rekomendasi: e.target.value })} className={drpAreaCls} />
            </FormField>
          </div>
        </RowCard>
      ))}
      <AddRow label="Tambah Peran Team" onClick={onAdd} />
    </div>
  );
}

export function ChecklistBcpSection({
  checklist,
  onToggle,
}: {
  checklist: DrpChecklist;
  onToggle: (key: string, checked: boolean) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <SectionTitle title="B. Check List Pengujian BCP" />
      <p className="text-[11px] text-slate-500 dark:text-slate-400 -mt-2">
        Tujuan: mengevaluasi efektivitas, kejelasan, kemungkinan dapat dieksekusi, serta kelengkapan BCP/DRP untuk melanjutkan fungsi bisnis penting ketika terjadi bencana.
        Centang kriteria yang terpenuhi (dicatat di sistem; cetakan formulir tetap seperti dokumen asli).
      </p>
      <div className="flex flex-col gap-3">
        {CHECKLIST_GROUPS.map((g) => (
          <div key={g.kategori} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
            <p className="text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">
              {g.kategori} <span className="font-medium text-slate-400">({g.kategoriEn})</span>
            </p>
            <div className="flex flex-col gap-2">
              {g.items.map((it) => (
                <label key={it.key} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!checklist[it.key]}
                    onChange={(e) => onToggle(it.key, e.target.checked)}
                    className="mt-0.5 accent-emerald-600"
                  />
                  <span>{it.teks}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export interface DrpSignState {
  dibuatNama: string; dibuatNip: string; dibuatTgl: string;
  diperiksaNama: string; diperiksaNip: string; diperiksaTgl: string;
  disetujuiNama: string; disetujuiNip: string; disetujuiTgl: string;
}

export function PengesahanLampiranSection({
  sign, setSign, lampiran, setLampiran,
}: {
  sign: DrpSignState;
  setSign: React.Dispatch<React.SetStateAction<DrpSignState>>;
  lampiran: string;
  setLampiran: (val: string) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <SectionTitle title="Pengesahan & Lampiran" />
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        <FormField label="Dibuat Oleh (Nama)">
          <input type="text" value={sign.dibuatNama} onChange={(e) => setSign({ ...sign, dibuatNama: e.target.value })} className={drpInputCls} />
        </FormField>
        <FormField label="Diperiksa Oleh (Nama)">
          <input type="text" value={sign.diperiksaNama} onChange={(e) => setSign({ ...sign, diperiksaNama: e.target.value })} className={drpInputCls} />
        </FormField>
        <FormField label="Disetujui Oleh (Nama)">
          <input type="text" value={sign.disetujuiNama} onChange={(e) => setSign({ ...sign, disetujuiNama: e.target.value })} className={drpInputCls} />
        </FormField>
        <FormField label="NIP Pembuat" hint="Untuk spesimen TTE">
          <input type="text" value={sign.dibuatNip} onChange={(e) => setSign({ ...sign, dibuatNip: e.target.value })} placeholder="NIP pembuat" className={drpInputCls} />
        </FormField>
        <FormField label="NIP Pemeriksa" hint="Untuk spesimen TTE">
          <input type="text" value={sign.diperiksaNip} onChange={(e) => setSign({ ...sign, diperiksaNip: e.target.value })} placeholder="NIP pemeriksa" className={drpInputCls} />
        </FormField>
        <FormField label="NIP Penyetuju" hint="Untuk spesimen TTE">
          <input type="text" value={sign.disetujuiNip} onChange={(e) => setSign({ ...sign, disetujuiNip: e.target.value })} placeholder="NIP penyetuju" className={drpInputCls} />
        </FormField>
        <FormField label="Tanggal Dibuat">
          <input type="date" value={sign.dibuatTgl} onChange={(e) => setSign({ ...sign, dibuatTgl: e.target.value })} className={drpInputCls} />
        </FormField>
        <FormField label="Tanggal Diperiksa">
          <input type="date" value={sign.diperiksaTgl} onChange={(e) => setSign({ ...sign, diperiksaTgl: e.target.value })} className={drpInputCls} />
        </FormField>
        <FormField label="Tanggal Disetujui">
          <input type="date" value={sign.disetujuiTgl} onChange={(e) => setSign({ ...sign, disetujuiTgl: e.target.value })} className={drpInputCls} />
        </FormField>
        <FormField label="Lampiran Laporan Pengujian DRP" className="sm:col-span-2 md:col-span-3" hint="Daftar/keterangan lampiran (dicetak di halaman Lampiran).">
          <textarea rows={3} value={lampiran} onChange={(e) => setLampiran(e.target.value)} placeholder="1. Log failover&#10;2. Foto dokumentasi" className={drpAreaCls} />
        </FormField>
      </div>
    </div>
  );
}
