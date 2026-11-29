"use client";

import React from "react";

interface BeritaAcaraPaginationProps {
  loading: boolean;
  itemCount: number;
  page: number;
  perPage: number;
  total: number;
  lastPage: number;
  onPageChange: React.Dispatch<React.SetStateAction<number>>;
}

export function BeritaAcaraPagination({
  loading,
  itemCount,
  page,
  perPage,
  total,
  lastPage,
  onPageChange,
}: BeritaAcaraPaginationProps) {
  if (loading || itemCount === 0) return null;

  return (
    <div className="bg-white dark:bg-slate-900/90 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-800 overflow-hidden">
      <div className="py-3.5 px-5 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div>
          Menampilkan{" "}
          <strong className="text-slate-800 dark:text-white">
            {(page - 1) * perPage + 1}
          </strong>{" "}
          -{" "}
          <strong className="text-slate-800 dark:text-white">
            {Math.min(page * perPage, total)}
          </strong>{" "}
          dari{" "}
          <strong className="text-slate-800 dark:text-white">{total}</strong>{" "}
          data
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onPageChange((p) => Math.max(p - 1, 1))}
            disabled={page <= 1}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 text-slate-700 dark:text-slate-200 font-medium transition-all"
          >
            &lt;
          </button>
          {Array.from({ length: lastPage || 1 }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              onClick={() => onPageChange(num)}
              className={`w-7 h-7 rounded-lg text-xs font-bold transition-all ${
                page === num
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50"
              }`}
            >
              {num}
            </button>
          ))}
          <button
            onClick={() => onPageChange((p) => Math.min(p + 1, lastPage))}
            disabled={page >= lastPage}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 text-slate-700 dark:text-slate-200 font-medium transition-all"
          >
            &gt;
          </button>
        </div>
      </div>
    </div>
  );
}
