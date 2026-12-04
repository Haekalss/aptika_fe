import type { DaftarAsetVirtual } from "@/services/smki/daftarAsetVirtualService";

export type VirtualizationRow = {
  id: number;
  kodeAset: string;
  namaInstance: string;
  deskripsi: string;
  tipeVirtualisasi: string;
  alamat: string;
  hostname: string;
  spesifikasi: string;
  pemilik: string;
  klasifikasi: string;
};

export type VirtualizationForm = {
  noDokumen: string;
  noRevisi: string;
  tanggalBerlaku: string;
  kodeAset: string;
  namaAset: string;
  lokasiAset: string;
  rows: VirtualizationRow[];
};

export type SavedVirtualizationForm = VirtualizationForm &
  Pick<DaftarAsetVirtual, "id" | "savedAt" | "status">;

export type PageMode = "dashboard" | "form" | "document";

export const createRow = (id: number): VirtualizationRow => ({
  id,
  kodeAset: "",
  namaInstance: "",
  deskripsi: "",
  tipeVirtualisasi: "",
  alamat: "",
  hostname: "",
  spesifikasi: "",
  pemilik: "",
  klasifikasi: "",
});

export const createEmptyForm = (): VirtualizationForm => ({
  noDokumen: "FR-035/KOM.03.05/SANDIKAMI",
  noRevisi: "0.0",
  tanggalBerlaku: "2022",
  kodeAset: "",
  namaAset: "",
  lokasiAset: "",
  rows: [createRow(1)],
});

export const getFilledRows = (rows: VirtualizationRow[]) =>
  rows.filter((row) =>
    [
      row.kodeAset,
      row.namaInstance,
      row.deskripsi,
      row.tipeVirtualisasi,
      row.alamat,
      row.hostname,
      row.spesifikasi,
      row.pemilik,
      row.klasifikasi,
    ].some((value) => value.trim()),
  );

export const getSequentialAssetCode = (baseAssetCode: string, index: number) => {
  const match = baseAssetCode.trim().match(/^(\d+)(\/.*)$/);
  if (!match) return "";
  return `${String(Number(match[1]) + index).padStart(match[1].length, "0")}${match[2]}`;
};

export const getRowsWithUniqueAssetCodes = (rows: VirtualizationRow[], baseAssetCode: string) => {
  const usedCodes = new Set<string>();
  return getFilledRows(rows).map((row, index) => {
    let assetCode = row.kodeAset.trim();
    if (!assetCode || usedCodes.has(assetCode)) {
      let sequence = index;
      assetCode = getSequentialAssetCode(baseAssetCode, sequence);
      while (assetCode && usedCodes.has(assetCode)) {
        sequence += 1;
        assetCode = getSequentialAssetCode(baseAssetCode, sequence);
      }
    }
    if (assetCode) usedCodes.add(assetCode);
    return { ...row, kodeAset: assetCode };
  });
};

export const panel =
  "rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/90";
export const control =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-800 outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100";
export const primary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50";
export const secondary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800";
