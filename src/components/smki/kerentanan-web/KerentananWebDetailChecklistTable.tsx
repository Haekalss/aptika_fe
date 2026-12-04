"use client";

import { Fragment } from "react";
import { ShieldCheck } from "lucide-react";
import TteSpecimen from "@/components/smki/TteSpecimen";
import { SmkiKerentananWeb } from "@/services/api";
import { formatTanggalCetak } from "./kerentananWebUtils";

function StatusCheckboxPill({ value }: { value: string }) {
  const cls =
    value === "Done"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800"
      : value === "N/A"
        ? "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
        : "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800";

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold border ${cls}`}>
      ☒ {value}
    </span>
  );
}

export function KerentananWebDetailChecklistTable({ selectedForm }: { selectedForm: SmkiKerentananWeb }) {
  const items = selectedForm.items || [];

  return (
    <div className="lg:col-span-8 space-y-5">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck size={16} className="text-violet-600" />
            <h4 className="text-[11px] font-extrabold tracking-wider uppercase text-slate-900 dark:text-white">
              HASIL CHECKLIST KERENTANAN APLIKASI WEB
            </h4>
          </div>
          <span className="text-[10px] text-slate-400 font-mono">Ref: {selectedForm.no_dokumen}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#0f2540] text-white text-[10px] font-bold uppercase tracking-wider">
                <th className="py-2.5 px-3 w-12 text-center">NO</th>
                <th className="py-2.5 px-3 w-28 text-center">STATUS</th>
                <th className="py-2.5 px-4">AKTIVITAS &amp; CATATAN</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {items.map((item, idx) => {
                const prev = idx > 0 ? items[idx - 1] : null;
                const isNewCat = !prev || prev.no_kategori !== item.no_kategori;
                const isNewSub = Boolean(item.sub_kategori) && (!prev || prev.sub_kategori !== item.sub_kategori || isNewCat);

                return (
                  <Fragment key={item.id ?? idx}>
                    {isNewCat && (
                      <tr className="bg-violet-50/70 dark:bg-violet-950/40">
                        <td className="py-2 px-3 text-center font-extrabold text-violet-700 dark:text-violet-300">
                          {item.no_kategori}.
                        </td>
                        <td colSpan={2} className="py-2 px-4 font-extrabold text-slate-800 dark:text-white uppercase text-[11px]">
                          {item.jenis_kerentanan}
                        </td>
                      </tr>
                    )}
                    {isNewSub && (
                      <tr className="bg-slate-100/80 dark:bg-slate-800/60">
                        <td />
                        <td colSpan={2} className="py-1.5 px-4 text-[11px] font-bold text-slate-600 dark:text-slate-300 italic">
                          {item.sub_kategori}
                        </td>
                      </tr>
                    )}
                    <tr>
                      <td className="py-2.5 px-3 text-center text-[10px] text-slate-400 align-top">{idx + 1}</td>
                      <td className="py-2.5 px-3 text-center align-top">
                        <StatusCheckboxPill value={item.status_checkbox} />
                      </td>
                      <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">
                        <p>{item.aktivitas}</p>
                        {item.keterangan && (
                          <p className="text-[11px] text-slate-400 mt-1">Catatan: {item.keterangan}</p>
                        )}
                      </td>
                    </tr>
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row justify-between gap-4 text-xs">
        <div className="text-slate-500">
          <p className="font-bold text-slate-700 dark:text-slate-200">Pengesahan Penilaian</p>
          <p className="mt-1">
            {selectedForm.kota || "Bandung"}, {formatTanggalCetak(selectedForm.tanggal_pengesahan || selectedForm.tanggal_penilaian)}
          </p>
          <p className="font-bold text-slate-800 dark:text-white mt-2">
            {selectedForm.nama_penilai || "Tim Keamanan Informasi"}
          </p>
          {selectedForm.jabatan_penilai && <p className="text-[11px] text-slate-400">{selectedForm.jabatan_penilai}</p>}
          {selectedForm.nip_penilai && <p className="text-[11px] font-mono text-slate-400">NIP. {selectedForm.nip_penilai}</p>}
        </div>
        {(selectedForm.nip_penilai || selectedForm.nama_penilai) && (
          <TteSpecimen nip={selectedForm.nip_penilai} nama={selectedForm.nama_penilai} width={220} />
        )}
      </div>
    </div>
  );
}
