import {
  SMKI_MODULES,
  type SmkiModule,
} from "@/components/smki/modules";

/**
 * Layer presentasi KHUSUS halaman ringkasan SMKI.
 * Sumber katalog tetap `smki/modules.ts` — tidak mengubah SMKI_GROUPS / sidebar.
 */
export type SmkiOverviewTabId =
  | "aset"
  | "audit"
  | "laporan"
  | "akses"
  | "keamanan"
  | "lainnya";

export interface SmkiOverviewTab {
  id: SmkiOverviewTabId;
  label: string;
}

export const SMKI_OVERVIEW_TABS: SmkiOverviewTab[] = [
  { id: "aset", label: "Aset & Inventarisasi" },
  { id: "audit", label: "Audit & Penilaian" },
  { id: "laporan", label: "Laporan" },
  { id: "akses", label: "Kontrol Akses" },
  { id: "keamanan", label: "Keamanan Informasi" },
  { id: "lainnya", label: "Lainnya" },
];

/** 42 path katalog → 6 tab mockup. Fallback untuk modul baru: "lainnya". */
const PATH_TO_TAB: Record<string, SmkiOverviewTabId> = {
  // Aset & Inventarisasi (10)
  "/smki/aset-informasi": "aset",
  "/smki/aset-sistem-informasi": "aset",
  "/smki/daftar-aset-sdm": "aset",
  "/daftar-aset-ti": "aset",
  "/smki/formulir-daftar-aset-virtualisasi": "aset",
  "/smki/daftar-penyedia": "aset",
  "/smki/daftar-rekaman": "aset",
  "/smki/berita-acara": "aset",
  "/smki/removable-media": "aset",
  "/smki/software-standar": "aset",

  // Audit & Penilaian (10)
  "/smki/evaluasi-drp": "audit",
  "/smki/evaluasi-kepatuhan": "audit",
  "/smki/evaluasi-penyedia": "audit",
  "/smki/matrix-competency": "audit",
  "/smki/rekomendasi-keamanan": "audit",
  "/smki/rekomendasi-keamanan-web": "audit",
  "/smki/rencana-audit": "audit",
  "/smki/review-log": "audit",
  "/smki/risk-register": "audit",
  "/smki/tindakan-perbaikan": "audit",

  // Laporan (4)
  "/smki/laporan-audit": "laporan",
  "/smki/laporan-audit-tahunan": "laporan",
  "/smki/laporan-kerusakan": "laporan",
  "/smki/notulen": "laporan",

  // Kontrol Akses (6)
  "/smki/hak-akses-fisik": "akses",
  "/smki/hak-akses-ti": "akses",
  "/smki/perangkat-pribadi": "akses",
  "/smki/review-hak-akses": "akses",
  "/smki/screening-karyawan": "akses",
  "/smki/user-access-matrix": "akses",

  // Keamanan Informasi (7)
  "/smki/kerentanan-web": "keamanan",
  "/smki/daftar-kriptografi": "keamanan",
  "/smki/formulir-hardening": "keamanan",
  "/smki/pelaporan-insiden": "keamanan",
  "/smki/pemantauan-konfigurasi": "keamanan",
  "/smki/pemeriksaan-cctv": "keamanan",
  "/smki/reviu-cctv": "keamanan",

  // Lainnya (5)
  "/smki/backup-restore": "lainnya",
  "/smki/capacity-planning": "lainnya",
  "/smki/komunikasi": "lainnya",
  "/smki/log-perubahan": "lainnya",
  "/smki/perubahan-it": "lainnya",
};

export interface SmkiOverviewGroup extends SmkiOverviewTab {
  modules: SmkiModule[];
}

export const SMKI_OVERVIEW_GROUPS: SmkiOverviewGroup[] =
  SMKI_OVERVIEW_TABS.map((tab) => ({
    ...tab,
    modules: SMKI_MODULES.filter(
      (module) => (PATH_TO_TAB[module.path] ?? "lainnya") === tab.id
    ).sort((a, b) => a.label.localeCompare(b.label, "id")),
  }));

/** Assertion ringan: dipakai untuk audit saat mapping diodev. */
export const SMKI_OVERVIEW_MAPPING_ISSUES: string[] = (() => {
  const modulePaths = new Set(SMKI_MODULES.map((module) => module.path));
  const mappedPaths = new Set(Object.keys(PATH_TO_TAB));
  return [
    ...[...modulePaths]
      .filter((path) => !mappedPaths.has(path))
      .map((path) => `Modul katalog tanpa tab: ${path}`),
    ...[...mappedPaths]
      .filter((path) => !modulePaths.has(path))
      .map((path) => `Path mapping tidak dikenal katalog: ${path}`),
  ];
})();
