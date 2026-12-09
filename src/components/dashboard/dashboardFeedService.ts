import {
  getNotaDinasList,
  getSpdList,
  getHasilPentestList,
  getKerentananList,
  getMagangList,
  getProjects,
  getPerubahanItList,
} from "@/services/api";
import {
  formatRelativeTimeId,
  type DashboardWorkItem,
  type WorkbenchDomainKey,
} from "./dashboardStaticData";

export * from "./dashboardStaticData";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractArray(val: any): any[] {
  if (Array.isArray(val?.data)) return val.data;
  if (Array.isArray(val)) return val;
  return [];
}

function toTimestamp(rawDate: unknown, fallbackOffsetMs: number): number {
  const ts = new Date(String(rawDate || Date.now())).getTime();
  return ts || Date.now() - fallbackOffsetMs;
}

function resolveStatusTone(rawStatus: string): DashboardWorkItem["statusTone"] {
  const s = rawStatus.toLowerCase();
  if (
    s.includes("kritis") ||
    s.includes("tinggi") ||
    s.includes("high") ||
    s.includes("critical") ||
    s.includes("draf") ||
    s.includes("draft") ||
    s.includes("menunggu")
  ) {
    return "amber";
  }
  if (
    s.includes("aktif") ||
    s.includes("active") ||
    s.includes("sedang") ||
    s.includes("selesai") ||
    s.includes("completed") ||
    s.includes("disetujui") ||
    s.includes("approved")
  ) {
    return "green";
  }
  if (s.includes("terkirim") || s.includes("diajukan") || s.includes("baru")) {
    return "navy";
  }
  return "slate";
}

export interface DashboardDomainCounts {
  prioritas: number;
  surat: number;
  proyek: number;
  keamanan: number;
  magang: number;
  magangAktif: number;
}

export interface WeeklyActivityPoint {
  label: string;
  suratRfc: number;
  tugasMagang: number;
  keamanan: number;
}

export interface DashboardOperationalData {
  itemsByDomain: Record<WorkbenchDomainKey, DashboardWorkItem[]>;
  counts: DashboardDomainCounts;
  weeklySeries: WeeklyActivityPoint[];
}

export async function fetchLiveDashboardFeedData(): Promise<DashboardOperationalData> {
  const [ndRes, spdRes, tiRes, taskRes, ptRes, krRes, mgRes] =
    await Promise.allSettled([
      getNotaDinasList({ per_page: 8 }),
      getSpdList(),
      getPerubahanItList(),
      getProjects(),
      getHasilPentestList({ per_page: 8 }),
      getKerentananList({ per_page: 8 }),
      getMagangList(),
    ]);

  const prioritasItems: DashboardWorkItem[] = [];
  const suratItems: DashboardWorkItem[] = [];
  const proyekItems: DashboardWorkItem[] = [];
  const keamananItems: DashboardWorkItem[] = [];
  const magangItems: DashboardWorkItem[] = [];

  // 1. Nota Dinas
  const ndList = ndRes.status === "fulfilled" ? extractArray(ndRes.value) : [];
  const ndCount =
    ndRes.status === "fulfilled"
      ? Number(ndRes.value?.meta?.total ?? ndList.length) || 0
      : 0;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ndList.slice(0, 6).forEach((item: any, idx: number) => {
    const rawDate = item.created_at || item.updated_at || item.tanggal_surat;
    const statusLabel = String(item.status || "Terkirim");
    const workItem: DashboardWorkItem = {
      id: `nd-${item.id || idx}`,
      domain: "surat",
      tag: "Nota Dinas",
      title: item.perihal || item.nomor_surat || "Nota Dinas Kedinasan",
      subtitle: item.tujuan ? `Tujuan: ${item.tujuan}` : "Komunikasi internal unit kerja",
      statusLabel,
      statusTone: resolveStatusTone(statusLabel),
      timeLabel: formatRelativeTimeId(rawDate),
      timestamp: toTimestamp(rawDate, (idx + 1) * 300000),
      href: "/administrasisurat/nota-dinas",
    };
    suratItems.push(workItem);
    if (statusLabel.toLowerCase().includes("draf")) {
      prioritasItems.push({ ...workItem, id: `prio-${workItem.id}`, domain: "prioritas" });
    }
  });

  // 2. SPD
  const spdList =
    spdRes.status === "fulfilled" ? extractArray(spdRes.value) : [];
  const spdCount =
    spdRes.status === "fulfilled"
      ? Number(spdRes.value?.meta?.total ?? spdList.length) || 0
      : 0;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  spdList.slice(0, 4).forEach((item: any, idx: number) => {
    const src = item?.data && typeof item.data === "object" ? item.data : item;
    const rawDate = src.created_at || src.updated_at || src.start_date || src.tglMulai;
    const statusLabel = String(src.status || "DRAF").toUpperCase();
    const pegawai = src.employee_name || src.nama || "Pegawai Diskominfo";
    const tujuan = src.destination || src.tempatTujuan || "Perjalanan Dinas";
    const workItem: DashboardWorkItem = {
      id: `spd-${src.id || idx}`,
      domain: "surat",
      tag: "SPD",
      title: `${pegawai} ke ${tujuan}`,
      subtitle: src.purpose || src.maksud || "Surat Perjalanan Dinas",
      statusLabel,
      statusTone: resolveStatusTone(statusLabel),
      timeLabel: formatRelativeTimeId(rawDate),
      timestamp: toTimestamp(rawDate, (idx + 2) * 350000),
      href: "/spd",
    };
    suratItems.push(workItem);
  });

  // 3. Permohonan Perubahan TI (RFC)
  const tiList = tiRes.status === "fulfilled" ? extractArray(tiRes.value) : [];
  const tiCount = tiList.length;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  tiList.slice(0, 5).forEach((item: any, idx: number) => {
    const rawDate = item.created_at || item.tanggal_pengajuan;
    const statusLabel = String(item.status || "Diajukan");
    const appName = item.nama_aplikasi || item.no_rfc || "Perubahan Layanan TI";
    const pemohon =
      item.nama_perangkat_daerah || item.pemohon || "Perangkat Daerah";
    const workItem: DashboardWorkItem = {
      id: `ti-${item.id || idx}`,
      domain: "surat",
      tag: "RFC TI",
      title: appName,
      subtitle: `Pemohon: ${pemohon}`,
      statusLabel,
      statusTone: resolveStatusTone(statusLabel),
      timeLabel: formatRelativeTimeId(rawDate),
      timestamp: toTimestamp(rawDate, (idx + 1) * 400000),
      href: "/perubahan-it/dashboard",
    };
    suratItems.push(workItem);
    if (!statusLabel.toLowerCase().includes("selesai")) {
      prioritasItems.push({ ...workItem, id: `prio-${workItem.id}`, domain: "prioritas" });
    }
  });

  // 4. Proyek & Manajemen Tugas Digital
  const taskList =
    taskRes.status === "fulfilled" ? extractArray(taskRes.value) : [];
  const totalTaskCount = taskList.length;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  taskList.slice(0, 8).forEach((item: any, idx: number) => {
    const rawDate = item.updated_at || item.created_at || item.end_date || item.due_date;
    const rawStatus = String(item.status || "active").toLowerCase();
    const isCompleted = rawStatus === "completed" || rawStatus === "selesai";
    const statusLabel = isCompleted ? "Selesai" : "Berjalan";
    const title = item.name || item.title || item.nama_tugas || "Proyek Tim";
    const bidangName = item.bidang?.name || item.bidang_name || "";

    const workItem: DashboardWorkItem = {
      id: `task-${item.id || idx}`,
      domain: "proyek",
      tag: bidangName || "Proyek Digital",
      title,
      subtitle: item.description || "Papan pengelolaan tugas dan sprint tim",
      statusLabel,
      statusTone: isCompleted ? "slate" : "green",
      timeLabel: formatRelativeTimeId(rawDate),
      timestamp: toTimestamp(rawDate, (idx + 1) * 450000),
      href: "/manajementugasdigital",
    };
    proyekItems.push(workItem);
    if (!isCompleted) {
      prioritasItems.push({ ...workItem, id: `prio-${workItem.id}`, domain: "prioritas" });
    }
  });

  // 5. Advis Kerentanan & Hasil Pentest
  const krList = krRes.status === "fulfilled" ? extractArray(krRes.value) : [];
  const krCount =
    krRes.status === "fulfilled"
      ? Number(krRes.value?.meta?.total ?? krList.length) || 0
      : 0;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  krList.slice(0, 6).forEach((item: any, idx: number) => {
    const rawDate = item.created_at || item.updated_at || item.tanggal;
    const riskLevel = String(item.tingkat_kerentanan || "Tinggi");
    const appName = item.aplikasi || item.perihal || "Sistem Aplikasi";
    const workItem: DashboardWorkItem = {
      id: `kr-${item.id || idx}`,
      domain: "keamanan",
      tag: "Advis Kerentanan",
      title: appName,
      subtitle: `Status: ${item.status || "DRAF"}${item.tujuan ? ` · ${item.tujuan}` : ""}`,
      statusLabel: `Risiko ${riskLevel}`,
      statusTone: "amber",
      timeLabel: formatRelativeTimeId(rawDate),
      timestamp: toTimestamp(rawDate, (idx + 1) * 500000),
      href: "/administrasisurat/kerentanan",
    };
    keamananItems.push(workItem);
    prioritasItems.unshift({
      ...workItem,
      id: `prio-${workItem.id}`,
      domain: "prioritas",
    });
  });

  const ptList = ptRes.status === "fulfilled" ? extractArray(ptRes.value) : [];
  const ptCount =
    ptRes.status === "fulfilled"
      ? Number(ptRes.value?.meta?.total ?? ptList.length) || 0
      : 0;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ptList.slice(0, 6).forEach((item: any, idx: number) => {
    const rawDate = item.created_at || item.updated_at || item.tanggal;
    const statusLabel = String(item.status || "DRAF");
    const title = item.perihal || item.aplikasi || "Laporan Uji Keamanan";
    const workItem: DashboardWorkItem = {
      id: `pt-${item.id || idx}`,
      domain: "keamanan",
      tag: "Hasil Pentest",
      title,
      subtitle: item.tujuan ? `Tujuan: ${item.tujuan}` : "Pengujian keamanan aplikasi",
      statusLabel,
      statusTone: resolveStatusTone(statusLabel),
      timeLabel: formatRelativeTimeId(rawDate),
      timestamp: toTimestamp(rawDate, (idx + 2) * 550000),
      href: "/administrasisurat/hasil-pentest",
    };
    keamananItems.push(workItem);
    if (statusLabel.toUpperCase() === "DRAF") {
      prioritasItems.push({ ...workItem, id: `prio-${workItem.id}`, domain: "prioritas" });
    }
  });

  // 6. Magang
  const mgList = mgRes.status === "fulfilled" ? extractArray(mgRes.value) : [];
  const totalMagangCount = mgList.length;
  const activeMagangCount = mgList.filter(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (m: any) => m.status_magang === "Sedang magang"
  ).length;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mgList.slice(0, 8).forEach((item: any, idx: number) => {
    const rawDate =
      item.created_at || item.updated_at || item.tgl_mulai_magang || item.tgl_mulai;
    const statusLabel = String(item.status_magang || "Terdaftar");
    magangItems.push({
      id: `mg-${item.id || idx}`,
      domain: "magang",
      tag: item.jurusan || "Peserta Magang",
      title: item.nama || "Peserta Magang",
      subtitle: item.nama_kampus || "Perguruan Tinggi / Institusi",
      statusLabel,
      statusTone: resolveStatusTone(statusLabel),
      timeLabel: formatRelativeTimeId(rawDate),
      timestamp: toTimestamp(rawDate, (idx + 1) * 400000),
      href: "/magang/dashboard",
    });
  });

  suratItems.sort((a, b) => b.timestamp - a.timestamp);
  proyekItems.sort((a, b) => b.timestamp - a.timestamp);
  keamananItems.sort((a, b) => b.timestamp - a.timestamp);
  magangItems.sort((a, b) => b.timestamp - a.timestamp);

  // Build real 8-week activity buckets
  const nowMs = Date.now();
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const bucketCount = 8;
  const weeklySeries: WeeklyActivityPoint[] = Array.from(
    { length: bucketCount },
    (_, i) => ({
      label: `M${i + 1}`,
      suratRfc: 0,
      tugasMagang: 0,
      keamanan: 0,
    })
  );

  const addBucket = (
    rawDate: unknown,
    field: "suratRfc" | "tugasMagang" | "keamanan"
  ) => {
    if (!rawDate) return;
    const t = new Date(String(rawDate)).getTime();
    if (!t || Number.isNaN(t)) return;
    const weeksAgo = Math.floor((nowMs - t) / weekMs);
    if (weeksAgo >= 0 && weeksAgo < bucketCount) {
      const idx = bucketCount - 1 - weeksAgo;
      weeklySeries[idx][field] += 1;
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ndList.forEach((it: any) => addBucket(it.created_at || it.tanggal_surat, "suratRfc"));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  spdList.forEach((it: any) => addBucket(it?.data?.created_at || it.created_at, "suratRfc"));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  tiList.forEach((it: any) => addBucket(it.created_at || it.tanggal_pengajuan, "suratRfc"));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  taskList.forEach((it: any) => addBucket(it.created_at || it.updated_at, "tugasMagang"));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mgList.forEach((it: any) => addBucket(it.created_at || it.tgl_mulai_magang, "tugasMagang"));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ptList.forEach((it: any) => addBucket(it.created_at || it.tanggal, "keamanan"));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  krList.forEach((it: any) => addBucket(it.created_at || it.tanggal, "keamanan"));

  const finalPrioritas = prioritasItems.slice(0, 8);

  return {
    itemsByDomain: {
      prioritas: finalPrioritas,
      surat: suratItems.slice(0, 8),
      proyek: proyekItems.slice(0, 8),
      keamanan: keamananItems.slice(0, 8),
      magang: magangItems.slice(0, 8),
    },
    counts: {
      prioritas: finalPrioritas.length,
      surat: ndCount + spdCount + tiCount,
      proyek: totalTaskCount,
      keamanan: ptCount + krCount,
      magang: totalMagangCount,
      magangAktif: activeMagangCount,
    },
    weeklySeries,
  };
}
