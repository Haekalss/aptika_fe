import React from "react";

export interface ChecklistRow {
  id_item: number;
  status: "Ada" | "Tidak" | "";
  keterangan: string;
}

export interface ChecklistItemDef {
  id_item: number;
  nama_item: string;
}

interface ScreeningChecklistTableProps {
  itemNames: ChecklistItemDef[];
  itemsChecklist: ChecklistRow[];
  radioPrefix?: string;
  keteranganPlaceholder?: string;
  onStatusChange: (idItem: number, status: "Ada" | "Tidak") => void;
  onKeteranganChange: (idItem: number, keterangan: string) => void;
}

export default function ScreeningChecklistTable({
  itemNames,
  itemsChecklist,
  radioPrefix = "status",
  keteranganPlaceholder = "Tambah keterangan...",
  onStatusChange,
  onKeteranganChange,
}: ScreeningChecklistTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
      <table className="w-full text-left text-xs border-collapse">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 text-slate-500 dark:text-slate-400 font-semibold">
            <th className="py-3 px-4 w-12 text-center">No</th>
            <th className="py-3 px-4 w-72">Item Pemeriksaan</th>
            <th className="py-3 px-4 w-44">Ada / Tidak</th>
            <th className="py-3 px-4">Keterangan</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {itemNames.map((item, idx) => {
            const row = itemsChecklist.find((r) => r.id_item === item.id_item) || {
              id_item: item.id_item,
              status: "" as const,
              keterangan: "",
            };

            return (
              <tr
                key={item.id_item}
                className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
              >
                <td className="py-3.5 px-4 text-center text-slate-500 font-medium">
                  {idx + 1}
                </td>
                <td className="py-3.5 px-4 font-medium text-slate-800 dark:text-slate-200">
                  {item.nama_item}
                </td>
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-4">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name={`${radioPrefix}_${item.id_item}`}
                        checked={row.status === "Ada"}
                        onChange={() => onStatusChange(item.id_item, "Ada")}
                        className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 focus:ring-2 cursor-pointer"
                      />
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Ada
                      </span>
                    </label>

                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name={`${radioPrefix}_${item.id_item}`}
                        checked={row.status === "Tidak"}
                        onChange={() => onStatusChange(item.id_item, "Tidak")}
                        className="w-4 h-4 text-rose-600 focus:ring-rose-500 focus:ring-2 cursor-pointer"
                      />
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Tidak
                      </span>
                    </label>
                  </div>
                </td>
                <td className="py-3.5 px-4">
                  <input
                    type="text"
                    placeholder={keteranganPlaceholder}
                    value={row.keterangan}
                    onChange={(e) => onKeteranganChange(item.id_item, e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
