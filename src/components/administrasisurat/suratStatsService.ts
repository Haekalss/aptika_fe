import {
  FileText,
  ShieldAlert,
  TriangleAlert,
  PlaneTakeoff,
  Laptop,
  type LucideIcon,
} from "lucide-react";
import {
  getNotaDinasList,
  getHasilPentestList,
  getKerentananList,
  getDetailPerjalananList,
  getSpdList,
  getPerubahanItList,
} from "@/services/api";

export interface SuratCounts {
  notaDinas: number;
  pentest: number;
  kerentanan: number;
  spd: number;
  ti: number;
}

export interface SuratCardItem {
  id: string;
  code: string;
  title: string;
  desc: string;
  icon: LucideIcon;
  count: number;
  path: string;
}

export interface SuratStatsSummary {
  counts: SuratCounts;
  totalSurat: number;
  suratDiproses: number;
}

function isNonDraftStatus(status: unknown): boolean {
  const st = String(status || "").toLowerCase();
  return Boolean(st) && st !== "draft" && st !== "draf";
}

function parsePagedResult(res: PromiseSettledResult<any>): { total: number; processed: number } {
  if (res.status !== "fulfilled" || !res.value) return { total: 0, processed: 0 };
  const val = res.value;
  const list = Array.isArray(val?.data) ? val.data : [];
  const total = Number(val?.meta?.total ?? list.length) || 0;
  const processed = list.filter((x: any) => isNonDraftStatus(x?.status)).length;
  return { total, processed };
}

function parseSpdResult(res: PromiseSettledResult<any>): { total: number; processed: number } {
  if (res.status !== "fulfilled" || !res.value) return { total: 0, processed: 0 };
  const val = res.value;
  const list = Array.isArray(val?.data) ? val.data : Array.isArray(val) ? val : [];
  const total = Number(val?.meta?.total ?? list.length) || 0;
  const processed = list.filter((x: any) => {
    const st = String(x?.status || "").toLowerCase();
    return st !== "draf" && st !== "draft";
  }).length;
  return { total, processed };
}

function parseTiResult(res: PromiseSettledResult<any>): { total: number; processed: number } {
  if (res.status !== "fulfilled" || !res.value) return { total: 0, processed: 0 };
  const val = res.value;
  const list = Array.isArray(val) ? val : Array.isArray(val?.data) ? val.data : [];
  const total = list.length;
  const processed = list.filter((x: any) => String(x?.status || "").toLowerCase() !== "ditolak").length;
  return { total, processed };
}

export async function loadSuratStatsSummary(): Promise<SuratStatsSummary> {
  const [ndRes, ptRes, krRes, spdRes, tiRes] = await Promise.allSettled([
    getNotaDinasList({ per_page: 200 }),
    getHasilPentestList({ per_page: 200 }),
    getKerentananList({ per_page: 200 }),
    getDetailPerjalananList().catch(() => getSpdList()),
    getPerubahanItList(),
  ]);

  const nd = parsePagedResult(ndRes);
  const pt = parsePagedResult(ptRes);
  const kr = parsePagedResult(krRes);
  const spd = parseSpdResult(spdRes);
  const ti = parseTiResult(tiRes);

  const counts: SuratCounts = {
    notaDinas: nd.total,
    pentest: pt.total,
    kerentanan: kr.total,
    spd: spd.total,
    ti: ti.total,
  };

  return {
    counts,
    totalSurat: nd.total + pt.total + kr.total + spd.total + ti.total,
    suratDiproses: nd.processed + pt.processed + kr.processed + spd.processed + ti.processed,
  };
}

export function buildSuratCards(
  counts: SuratCounts,
  hasServicePermission: (code: string) => boolean
): SuratCardItem[] {
  const allCards: SuratCardItem[] = [
    {
      id: "nota-dinas",
      code: "SURAT_NOTA_DINAS",
      title: "Nota Dinas",
      desc: "Format standar komunikasi internal kedinasan untuk koordinasi antar unit kerja.",
      icon: FileText,
      count: counts.notaDinas,
      path: "/administrasisurat/nota-dinas",
    },
    {
      id: "pentest",
      code: "SURAT_HASIL_PENTEST",
      title: "Pemberitahuan Hasil Pentest",
      desc: "Laporan resmi mengenai hasil pengujian penetrasi keamanan infrastruktur atau aplikasi.",
      icon: ShieldAlert,
      count: counts.pentest,
      path: "/administrasisurat/hasil-pentest",
    },
    {
      id: "kerentanan",
      code: "SURAT_KERENTANAN",
      title: "Pemberitahuan Kerentanan",
      desc: "Surat peringatan dini mengenai celah keamanan kritis yang ditemukan pada aplikasi.",
      icon: TriangleAlert,
      count: counts.kerentanan,
      path: "/administrasisurat/kerentanan",
    },
    {
      id: "spd",
      code: "SURAT_SPD",
      title: "SPD (Surat Perjalanan Dinas)",
      desc: "Dokumen penugasan resmi untuk perjalanan dinas pegawai di lingkungan kementerian.",
      icon: PlaneTakeoff,
      count: counts.spd,
      path: "/spd",
    },
    {
      id: "ti",
      code: "SURAT_PERMOHONAN_TI",
      title: "Permohonan TI",
      desc: "Surat pengajuan dukungan teknologi informasi, perangkat, atau pengembangan sistem.",
      icon: Laptop,
      count: counts.ti,
      path: "/perubahan-it/dashboard",
    },
  ];

  const filtered = allCards.filter((c) => hasServicePermission(c.code));
  return filtered.length > 0 ? filtered : allCards;
}
