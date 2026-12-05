import React from "react";
import {
  FileText,
  Layers,
  Briefcase,
  Users,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import {
  api,
  getNotaDinasList,
  getHasilPentestList,
  getKerentananList,
  getMagangList,
  getProjects,
  getPerubahanItList,
} from "@/services/api";
import {
  formatRelativeTimeId,
  type DashboardActivityItem,
  type DashboardAnnouncementItem,
} from "./dashboardStaticData";

export * from "./dashboardStaticData";

function extractArray(val: any): any[] {
  if (Array.isArray(val?.data)) return val.data;
  if (Array.isArray(val)) return val;
  return [];
}

function toTimestamp(rawDate: any, fallbackOffsetMs: number): number {
  const ts = new Date(rawDate || Date.now()).getTime();
  return ts || Date.now() - fallbackOffsetMs;
}

export interface DashboardKpiCounts {
  suratDanRfc: number;
  tugasDigital: number;
  pesertaMagang: number;
  keamananSmki: number;
}

export interface WeeklyActivityPoint {
  label: string;
  suratRfc: number;
  tugasMagang: number;
  keamanan: number;
}

export async function fetchLiveDashboardFeedData(): Promise<{
  activities: DashboardActivityItem[];
  announcements: DashboardAnnouncementItem[];
  moduleStats: Record<string, string>;
  counts: DashboardKpiCounts;
  weeklySeries: WeeklyActivityPoint[];
}> {
  const [notifRes, ndRes, ptRes, krRes, mgRes, taskRes, tiRes] = await Promise.allSettled([
    api.get("/task-management/notifications").then((r) => r.data?.data || r.data || []),
    getNotaDinasList({ per_page: 5 }),
    getHasilPentestList({ per_page: 5 }),
    getKerentananList({ per_page: 5 }),
    getMagangList(),
    getProjects(),
    getPerubahanItList(),
  ]);

  const feed: DashboardActivityItem[] = [];

  if (notifRes.status === "fulfilled" && Array.isArray(notifRes.value)) {
    notifRes.value.slice(0, 4).forEach((n: any, idx: number) => {
      const rawDate = n.created_at || n.timestamp;
      feed.push({
        id: `notif-${n.id || idx}`,
        icon: React.createElement(FileText, { size: 18, className: "text-blue-600" }),
        iconBg: "bg-blue-100 dark:bg-blue-950/60",
        title: n.title || "Notifikasi Sistem Baru",
        desc: n.message || n.description || "Pembaruan aktivitas pada layanan APTIKA.",
        time: formatRelativeTimeId(rawDate),
        timestamp: toTimestamp(rawDate, idx * 60000),
        status: n.read ? "info" : "new",
      });
    });
  }

  const ndList = ndRes.status === "fulfilled" ? extractArray(ndRes.value) : [];
  const ndCount =
    ndRes.status === "fulfilled"
      ? Number(ndRes.value?.meta?.total ?? ndList.length) || 0
      : 0;
  ndList.slice(0, 3).forEach((item: any, idx: number) => {
    const rawDate = item.created_at || item.updated_at || item.tanggal_surat;
    feed.push({
      id: `nd-${item.id || idx}`,
      icon: React.createElement(FileText, { size: 18, className: "text-blue-600" }),
      iconBg: "bg-blue-100 dark:bg-blue-950/60",
      title: `Nota Dinas: ${item.perihal || item.nomor_surat || "Dokumen Baru"}`,
      desc: `Tujuan: ${item.tujuan || "Unit Kerja Internal"} (${item.status || "Terkirim"})`,
      time: formatRelativeTimeId(rawDate),
      timestamp: toTimestamp(rawDate, (idx + 1) * 300000),
      status: "new",
    });
  });

  const ptList = ptRes.status === "fulfilled" ? extractArray(ptRes.value) : [];
  const ptCount =
    ptRes.status === "fulfilled"
      ? Number(ptRes.value?.meta?.total ?? ptList.length) || 0
      : 0;
  ptList.slice(0, 2).forEach((item: any, idx: number) => {
    const rawDate = item.created_at || item.updated_at || item.tanggal;
    feed.push({
      id: `pt-${item.id || idx}`,
      icon: React.createElement(ShieldCheck, { size: 18, className: "text-purple-600" }),
      iconBg: "bg-purple-100 dark:bg-purple-950/60",
      title: `Laporan Pentest: ${item.perihal || item.aplikasi || "Uji Keamanan"}`,
      desc: `Tujuan: ${item.tujuan || "Perangkat Daerah"} • Status: ${item.status || "DRAF"}`,
      time: formatRelativeTimeId(rawDate),
      timestamp: toTimestamp(rawDate, (idx + 2) * 600000),
      status: "info",
    });
  });

  const krList = krRes.status === "fulfilled" ? extractArray(krRes.value) : [];
  const krCount =
    krRes.status === "fulfilled"
      ? Number(krRes.value?.meta?.total ?? krList.length) || 0
      : 0;
  krList.slice(0, 2).forEach((item: any, idx: number) => {
    const rawDate = item.created_at || item.updated_at || item.tanggal;
    feed.push({
      id: `kr-${item.id || idx}`,
      icon: React.createElement(AlertTriangle, { size: 18, className: "text-red-500" }),
      iconBg: "bg-red-100 dark:bg-red-950/60",
      title: `Advis Kerentanan: ${item.aplikasi || item.perihal || "Sistem Aplikasi"}`,
      desc: `Tingkat Risiko: ${item.tingkat_kerentanan || "Tinggi"} • Status: ${item.status || "DRAF"}`,
      time: formatRelativeTimeId(rawDate),
      timestamp: toTimestamp(rawDate, (idx + 3) * 900000),
      status: "warning",
    });
  });

  const mgList = mgRes.status === "fulfilled" ? extractArray(mgRes.value) : [];
  const totalMagangCount = mgList.length;
  const activeMagangCount = mgList.filter((m: any) => m.status_magang === "Sedang magang").length;
  mgList.slice(0, 3).forEach((item: any, idx: number) => {
    const rawDate = item.created_at || item.updated_at || item.tgl_mulai_magang || item.tgl_mulai;
    feed.push({
      id: `mg-${item.id || idx}`,
      icon: React.createElement(Users, { size: 18, className: "text-amber-600" }),
      iconBg: "bg-amber-100 dark:bg-amber-950/60",
      title: `Data Magang: ${item.nama || "Peserta Magang"}`,
      desc: `${item.nama_kampus || "Perguruan Tinggi"} • ${item.status_magang || "Terdaftar"}`,
      time: formatRelativeTimeId(rawDate),
      timestamp: toTimestamp(rawDate, (idx + 1) * 450000),
      status: "success",
    });
  });

  const taskList = taskRes.status === "fulfilled" ? extractArray(taskRes.value) : [];
  const totalTaskCount = taskList.length;
  taskList.slice(0, 3).forEach((item: any, idx: number) => {
    const rawDate = item.updated_at || item.created_at || item.due_date;
    feed.push({
      id: `task-${item.id || idx}`,
      icon: React.createElement(Briefcase, { size: 18, className: "text-emerald-600" }),
      iconBg: "bg-emerald-100 dark:bg-emerald-950/60",
      title: `Tugas Digital: ${item.title || item.nama_tugas || "Penugasan Tim"}`,
      desc: item.description || `Status penugasan: ${item.status || "Aktif"}`,
      time: formatRelativeTimeId(rawDate),
      timestamp: toTimestamp(rawDate, (idx + 2) * 500000),
      status: "success",
    });
  });

  const tiList = tiRes.status === "fulfilled" ? extractArray(tiRes.value) : [];
  const tiCount = tiList.length;
  tiList.slice(0, 2).forEach((item: any, idx: number) => {
    const rawDate = item.created_at || item.tanggal_pengajuan;
    feed.push({
      id: `ti-${item.id || idx}`,
      icon: React.createElement(Layers, { size: 18, className: "text-blue-600" }),
      iconBg: "bg-blue-100 dark:bg-blue-950/60",
      title: `Permohonan TI: ${item.nama_aplikasi || item.no_rfc || "Perubahan TI"}`,
      desc: `Pemohon: ${item.nama_perangkat_daerah || item.pemohon || "Perangkat Daerah"}`,
      time: formatRelativeTimeId(rawDate),
      timestamp: toTimestamp(rawDate, (idx + 3) * 700000),
      status: "new",
    });
  });

  feed.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

  // Build real 8-week activity buckets from fetched records' timestamps
  const nowMs = Date.now();
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const bucketCount = 8;
  const weeklySeries: WeeklyActivityPoint[] = Array.from({ length: bucketCount }, (_, i) => ({
    label: `Mg 0${i + 1}`,
    suratRfc: 0,
    tugasMagang: 0,
    keamanan: 0,
  }));

  const addBucket = (rawDate: any, field: "suratRfc" | "tugasMagang" | "keamanan") => {
    if (!rawDate) return;
    const t = new Date(rawDate).getTime();
    if (!t || Number.isNaN(t)) return;
    const weeksAgo = Math.floor((nowMs - t) / weekMs);
    if (weeksAgo >= 0 && weeksAgo < bucketCount) {
      const idx = bucketCount - 1 - weeksAgo;
      weeklySeries[idx][field] += 1;
    }
  };

  ndList.forEach((it: any) => addBucket(it.created_at || it.tanggal_surat, "suratRfc"));
  tiList.forEach((it: any) => addBucket(it.created_at || it.tanggal_pengajuan, "suratRfc"));
  taskList.forEach((it: any) => addBucket(it.created_at || it.updated_at, "tugasMagang"));
  mgList.forEach((it: any) => addBucket(it.created_at || it.tgl_mulai_magang, "tugasMagang"));
  ptList.forEach((it: any) => addBucket(it.created_at || it.tanggal, "keamanan"));
  krList.forEach((it: any) => addBucket(it.created_at || it.tanggal, "keamanan"));

  const todayStr = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return {
    activities: feed.slice(0, 10),
    counts: {
      suratDanRfc: ndCount + tiCount,
      tugasDigital: totalTaskCount,
      pesertaMagang: totalMagangCount,
      keamananSmki: ptCount + krCount,
    },
    weeklySeries,
    moduleStats: {
      "administrasi-surat": `${ndCount + tiCount} dokumen tercatat`,
      magang: `${activeMagangCount} peserta aktif (${totalMagangCount} total)`,
      "manajemen-tugas-digital": `${totalTaskCount} papan tugas aktif`,
      "iki-report": "Rekap kinerja bidang",
      smki: `${ptCount + krCount} laporan uji & advis`,
      "data-master": "Referensi data terpusat",
      "whatsapp-bot": "Layanan bot terhubung",
    },
    announcements: [
      {
        id: 1,
        color: "bg-blue-500",
        title: "Status Layanan Administrasi & Permohonan TI",
        desc: `Tercatat ${ndCount} Nota Dinas dan ${tiCount} Permohonan Perubahan TI yang terdata di dalam sistem APTIKA Tools.`,
        date: todayStr,
      },
      {
        id: 2,
        color: "bg-amber-500",
        title: "Monitoring Peserta Magang Diskominfo Jabar",
        desc: `Saat ini terdapat ${activeMagangCount} peserta sedang aktif magang dari total ${totalMagangCount} data peserta terdaftar.`,
        date: todayStr,
      },
      {
        id: 3,
        color: "bg-emerald-500",
        title: "Manajemen Tugas Digital & Tata Kelola SMKI",
        desc:
          totalTaskCount > 0
            ? `Terdapat ${totalTaskCount} penugasan digital yang sedang dipantau pada papan kerja tim.`
            : "Seluruh modul layanan IKI Report, Manajemen Tugas Digital, dan SMKI beroperasi normal.",
        date: todayStr,
      },
    ],
  };
}
