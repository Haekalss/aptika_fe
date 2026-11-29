"use client";

export function LaporanAuditStatusBadge({ status }: { status: string }) {
  if (status === "Selesai") {
    return (
      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
        Selesai
      </span>
    );
  }
  if (status === "Sedang Ditinjau") {
    return (
      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200">
        Sedang Ditinjau
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
      Draft
    </span>
  );
}
