"use client";

import React from "react";
import { User } from "lucide-react";
import { HardeningFormData } from "./HardeningFormModal";

interface Props {
  formData: HardeningFormData;
  setFormData: React.Dispatch<React.SetStateAction<HardeningFormData>>;
}

export function HardeningFormAuditorSection({ formData, setFormData }: Props) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-sm">
      <div className="border-b border-slate-100 dark:border-slate-800 pb-2">
        <h4 className="text-[11px] font-extrabold tracking-wider text-[#0f2540] dark:text-blue-400 uppercase flex items-center gap-2">
          <User size={13} />
          PENGESAHAN AUDITOR
        </h4>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              Kota &amp; Tanggal Pengesahan
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                id="input-kota"
                value={formData.kota}
                onChange={(e) => setFormData({ ...formData, kota: e.target.value })}
                placeholder="Bandung"
                className="w-28 px-3 py-1.5 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:outline-none focus:border-blue-500"
              />
              <span className="text-slate-400 font-bold">,</span>
              <input
                type="date"
                id="input-tanggal-pengesahan"
                value={formData.tanggal_pengesahan}
                onChange={(e) =>
                  setFormData({ ...formData, tanggal_pengesahan: e.target.value })
                }
                className="flex-1 px-3 py-1.5 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              Nama Auditor / Specimen Pembuat
            </label>
            <input
              type="text"
              id="input-nama-auditor"
              value={formData.nama_auditor}
              onChange={(e) =>
                setFormData({ ...formData, nama_auditor: e.target.value })
              }
              placeholder="Nama Auditor / Tim IT Security"
              className="w-full px-3 py-1.5 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
