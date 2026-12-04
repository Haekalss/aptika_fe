import { api } from './client';

// ─── Status Mapping Constants ──────────────────────────────
const STATUS_MAP: Record<string, string> = {
  draf: "draft",
  draft: "draft",
  diajukan: "submitted",
  submitted: "submitted",
  disetujui: "approved",
  approved: "approved",
  "dalam proses": "in_progress",
  in_progress: "in_progress",
  "in progress": "in_progress",
  selesai: "completed",
  completed: "completed",
};

const DISPLAY_STATUS_MAP: Record<string, string> = {
  draft: "DRAF",
  submitted: "DIAJUKAN",
  approved: "DISETUJUI",
  completed: "SELESAI",
  in_progress: "DALAM PROSES",
};

export const normalizeSpdStatus = (status?: string): string => {
  const normalized = (status || "").toLowerCase();
  return STATUS_MAP[normalized] || "draft";
};

// ─── Safe Property Fallback Helper ──────────────────────────
const getFirstString = (obj: any, keys: string[], fallback = ""): string => {
  if (!obj) return fallback;
  for (let i = 0; i < keys.length; i++) {
    const v = obj[keys[i]];
    if (v !== undefined && v !== null && v !== "") return String(v);
  }
  return fallback;
};

export const fromApiSpdItem = (item: any) => {
  const source = item?.data && typeof item.data === "object" && !Array.isArray(item.data) ? item.data : item;
  const status = String(source?.status || "draft");
  const displayStatus = DISPLAY_STATUS_MAP[status] || status.toUpperCase();

  const followers = Array.isArray(source?.followers) ? source.followers : Array.isArray(source?.pengikut) ? source.pengikut : [];
  const mappedPengikut = followers.map((follower: any) => ({
    nama: follower?.name || follower?.nama || "",
    tglLahir: follower?.nip || follower?.tglLahir || "",
    keterangan: follower?.position || follower?.keterangan || "",
  }));

  return {
    id: source?.id,
    pejabatPemberi: getFirstString(source, ["orderer_name", "pejabatPemberi"]),
    ordererNip: getFirstString(source, ["orderer_nip", "ordererNip"]),
    ordererPosition: getFirstString(source, ["orderer_position", "ordererPosition"]),
    nama: getFirstString(source, ["employee_name", "nama"]),
    nip: getFirstString(source, ["employee_nip", "nip"]),
    pangkat: getFirstString(source, ["employee_rank", "pangkat"]),
    jabatan: getFirstString(source, ["employee_position", "jabatan"]),
    maksud: getFirstString(source, ["purpose", "maksud"]),
    angkutan: getFirstString(source, ["transportation", "angkutan"]),
    tempatBerangkat: getFirstString(source, ["departure_place", "tempatBerangkat"]),
    tempatTujuan: getFirstString(source, ["destination", "tempatTujuan"]),
    tujuan: getFirstString(source, ["destination", "tempatTujuan"]),
    tglMulai: getFirstString(source, ["start_date", "tglMulai"]),
    tglSelesai: getFirstString(source, ["end_date", "tglSelesai"]),
    durasi: source?.durasi || source?.duration || 0,
    pengikut: mappedPengikut,
    anggaran: source?.budget_estimate ?? source?.anggaran ?? 0,
    status: displayStatus,
    rawStatus: source?.status || "draft",
    raw: source,
  };
};

export const toApiSpdPayload = (payload: any) => {
  const result: any = {};
  const mapping: Array<[string, string[], boolean?]> = [
    ["orderer_name", ["pejabatPemberi", "orderer_name"]],
    ["orderer_nip", ["ordererNip", "orderer_nip"]],
    ["orderer_position", ["ordererPosition", "orderer_position"]],
    ["employee_name", ["nama", "employee_name"]],
    ["employee_nip", ["nip", "employee_nip"]],
    ["employee_rank", ["pangkat", "employee_rank"]],
    ["employee_position", ["jabatan", "employee_position"]],
    ["purpose", ["maksud", "purpose"]],
    ["transportation", ["angkutan", "transportation"]],
    ["departure_place", ["tempatBerangkat", "departure_place"]],
    ["destination", ["tempatTujuan", "destination"]],
    ["start_date", ["tglMulai", "start_date"]],
    ["end_date", ["tglSelesai", "end_date"]],
  ];

  const pickFirstValue = (sourceKeys: string[]) => {
    for (const sk of sourceKeys) {
      if (payload[sk] !== undefined) return payload[sk] ?? "";
    }
    return undefined;
  };

  for (const [targetKey, sourceKeys] of mapping) {
    const val = pickFirstValue(sourceKeys);
    if (val !== undefined) {
      result[targetKey] = val;
      if (targetKey === "destination") {
        result.tempatTujuan = val;
      }
    }
  }

  if (payload.anggaran !== undefined || payload.budget_estimate !== undefined) {
    result.budget_estimate = Number(payload.anggaran ?? payload.budget_estimate ?? 0);
  }
  if (payload.pengikut !== undefined || payload.followers !== undefined) {
    const list = payload.pengikut ?? payload.followers ?? [];
    result.followers = list.map((follower: any) => ({
      name: follower?.name || follower?.nama || "",
      nip: follower?.nip || follower?.tglLahir || "",
      position: follower?.position || follower?.keterangan || "",
    }));
  }
  if (payload.status !== undefined) {
    result.status = normalizeSpdStatus(payload.status);
  }

  return result;
};

export const getSpdList = async (params?: { search?: string; status?: string }) => {
  const res = await api.get("/spd", { params });
  return res.data;
};

export const getSpdById = async (id: number) => {
  const res = await api.get(`/spd/${id}`);
  return res.data;
};

export const createSpd = async (payload: any) => {
  const res = await api.post("/spd", toApiSpdPayload(payload));
  return res.data;
};

export const updateSpd = async (id: number, payload: any) => {
  const res = await api.put(`/spd/${id}`, toApiSpdPayload(payload));
  return res.data;
};

export const deleteSpd = async (id: number) => {
  const res = await api.post(`/spd/${id}`, { _method: "DELETE" });
  return res.data;
};

export const getSpdStats = async () => {
  const res = await api.get("/spd/stats");
  return res.data;
};

// ─── SPD DETAIL PERJALANAN (API Baru) ──────────────────────
export const getDetailPerjalananList = async (params?: { search?: string }) => {
  const res = await api.get("/spd/detail-perjalanan", { params });
  return res.data;
};

export const getDetailPerjalananById = async (id: number) => {
  const res = await api.get(`/spd/detail-perjalanan/${id}`);
  return res.data;
};

export const fromApiDetailPerjalanan = (item: any) => {
  const source =
    item?.data && typeof item.data === "object" && !Array.isArray(item.data)
      ? item.data
      : item;

  const pesertaList = Array.isArray(source?.peserta) ? source.peserta : [];

  const isKabidObj = (p: any) => {
    const role = p?.pegawai?.role;
    const jab = p?.pegawai?.jabatan || "";
    return role === "kabid" || /kepala\s+bidang/i.test(jab) || /kabid/i.test(jab);
  };

  const kabidItem = pesertaList.find(isKabidObj);
  const staffItems = pesertaList.filter((p: any) => !isKabidObj(p));
  const orderedPesertaList = kabidItem ? [kabidItem, ...staffItems] : staffItems;

  const mainPeserta = (kabidItem || orderedPesertaList[0])?.pegawai || {};

  const followers = (kabidItem ? staffItems : orderedPesertaList.slice(1)).map((p: any) => ({
    nama: p?.pegawai?.nama || "",
    nip: p?.pegawai?.nip || "",
    pangkat: p?.pegawai?.pangkat || "",
    jabatan: p?.pegawai?.jabatan || "",
    role: p?.pegawai?.role || "staff",
    nomorSpd: p?.nomor_spd || "",
    tglLahir: p?.pegawai?.tanggal_lahir || "",
    keterangan: p?.pegawai?.nip || "",
  }));

  const participants = orderedPesertaList.map((p: any) => ({
    id: p?.id,
    nomorSpd: p?.nomor_spd || source?.travel_code || "",
    nama: p?.pegawai?.nama || "",
    nip: p?.pegawai?.nip || "",
    pangkat: p?.pegawai?.pangkat || "",
    jabatan: p?.pegawai?.jabatan || "",
    role: p?.pegawai?.role || (isKabidObj(p) ? "kabid" : "staff"),
    tglLahir: p?.pegawai?.tanggal_lahir || "",
    keterangan: p?.pegawai?.nip || "",
  }));

  const statusLabel =
    source?.status === "selesai"
      ? "SELESAI"
      : source?.status === "belum_selesai"
        ? "BELUM SELESAI"
        : (source?.status || "").toUpperCase();

  return {
    id: source?.id,
    travelCode: getFirstString(source, ["travel_code", "travelCode"]),
    noSpd: source?.peserta?.[0]?.nomor_spd || source?.travel_code || "",
    tujuan: getFirstString(source, ["tujuan", "destination"]),
    tempatTujuan: getFirstString(source, ["tujuan", "destination"]),
    deskripsi: getFirstString(source, ["deskripsi", "description"]),
    maksud: getFirstString(source, ["deskripsi", "description"]),
    tempatBerangkat: getFirstString(source, ["tempat_berangkat", "departure_place", "tempatBerangkat"], "Bandung"),
    tglMulai: getFirstString(source, ["tanggal_berangkat", "tanggal_mulai", "start_date", "tglMulai"]),
    tglSelesai: getFirstString(source, ["tanggal_kembali", "tanggal_selesai", "end_date", "tglSelesai"]),
    status: statusLabel,
    rawStatus: source?.status,
    nama: mainPeserta?.nama || "",
    nip: mainPeserta?.nip || "",
    pangkat: mainPeserta?.pangkat || "",
    jabatan: mainPeserta?.jabatan || "",
    role: kabidItem ? "kabid" : (mainPeserta?.role || "staff"),
    hasKabid: Boolean(kabidItem),
    pengikut: followers,
    participants: participants,
    kegiatan: source?.kegiatan || "",
    subKegiatan: source?.sub_kegiatan || "",
    kodeRekening: source?.rekening?.kode_rekening || "",
    pejabatPemberi: source?.rekening?.nama_rekening || "Sekretaris Dinas Komunikasi dan Informatika Provinsi Jawa Barat",
    angkutan: source?.alat_angkutan || "Kendaraan Dinas",
    raw: source,
  };
};

export const createDetailPerjalanan = async (payload: any) => {
  const res = await api.post("/spd/detail-perjalanan", payload);
  return res.data;
};

export const updateDetailPerjalanan = async (id: number, payload: any) => {
  const res = await api.put(`/spd/detail-perjalanan/${id}`, payload);
  return res.data;
};

export const updateDetailPerjalananStatus = async (id: number, status: "belum_selesai" | "selesai") => {
  const res = await api.patch(`/spd/detail-perjalanan/${id}/status`, { status });
  return res.data;
};

export const deleteDetailPerjalanan = async (id: number) => {
  const res = await api.delete(`/spd/detail-perjalanan/${id}`);
  return res.data;
};

export const getPegawaiList = async () => {
  const res = await api.get("/master/pegawai");
  return res.data;
};

export const createPegawai = async (payload: any) => {
  const res = await api.post("/master/pegawai", payload);
  return res.data;
};

export const updatePegawai = async (id: number, payload: any) => {
  const res = await api.put(`/master/pegawai/${id}`, payload);
  return res.data;
};

export const deletePegawai = async (id: number) => {
  const res = await api.delete(`/master/pegawai/${id}`);
  return res.data;
};

export const createSpdPeserta = async (payload: { detail_perjalanan_id: number; pegawai_id: number[] }) => {
  const res = await api.post("/spd/spd-peserta", payload);
  return res.data;
};

export const getRekeningList = async () => {
  const res = await api.get("/master/rekening");
  return res.data;
};

export const createRekening = async (payload: {
  kode_rekening: string;
  nomor_rekening: string;
  nama_rekening: string;
}) => {
  const res = await api.post("/master/rekening", payload);
  return res.data;
};

export const updateRekening = async (
  id: number,
  payload: {
    kode_rekening: string;
    nomor_rekening: string;
    nama_rekening: string;
  }
) => {
  const res = await api.put(`/master/rekening/${id}`, payload);
  return res.data;
};

export const deleteRekening = async (id: number) => {
  const res = await api.delete(`/master/rekening/${id}`);
  return res.data;
};

export const getAlatAngkutanList = async () => {
  const res = await api.get("/master/alat-angkutan");
  return res.data;
};

export const createAlatAngkutan = async (payload: {
  nama: string;
  deskripsi?: string;
}) => {
  const res = await api.post("/master/alat-angkutan", payload);
  return res.data;
};

export const updateAlatAngkutan = async (
  id: number,
  payload: {
    nama: string;
    deskripsi?: string;
  }
) => {
  const res = await api.put(`/master/alat-angkutan/${id}`, payload);
  return res.data;
};

export const deleteAlatAngkutan = async (id: number) => {
  const res = await api.delete(`/master/alat-angkutan/${id}`);
  return res.data;
};

// ─── MASTER NDA ───────────────────────────────────────────
export const getMasterNdaList = async () => {
  const res = await api.get("/master/nda");
  return res.data;
};

export const createMasterNda = async (payload: {
  judul: string;
  nama_pihak_pertama: string;
  nip_pihak_pertama?: string;
  jabatan_pihak_pertama?: string;
  instansi_pihak_pertama?: string;
  klausul_perjanjian?: string;
  is_active?: boolean;
}) => {
  const res = await api.post("/master/nda", payload);
  return res.data;
};

export const updateMasterNda = async (
  id: number,
  payload: {
    judul: string;
    nama_pihak_pertama: string;
    nip_pihak_pertama?: string;
    jabatan_pihak_pertama?: string;
    instansi_pihak_pertama?: string;
    klausul_perjanjian?: string;
    is_active?: boolean;
  }
) => {
  const res = await api.put(`/master/nda/${id}`, payload);
  return res.data;
};

export const deleteMasterNda = async (id: number) => {
  const res = await api.delete(`/master/nda/${id}`);
  return res.data;
};

// ─── REPORTS ──────────────────────────────────────────────
export const getReports = async (team: string, year?: number) => {
  const res = await api.get("/reports", {
    params: { team, year },
  });
  return res.data;
};

export const getReportByMonth = async (
  team: string,
  year: number,
  month: number
) => {
  const res = await api.get("/reports", {
    params: { team, year, month },
  });
  return res.data;
};

export const createReport = async (payload: any) => {
  const res = await api.post("/reports", payload);
  return res.data;
};

export const updateReport = async (id: number, payload: any) => {
  const res = await api.put(`/reports/${id}`, payload);
  return res.data;
};

export const deleteReport = async (id: number) => {
  const res = await api.delete(`/reports/${id}`);
  return res.data;
};

// ─── EXPORT ───────────────────────────────────────────────
export const exportReport = async (team: string, year: number) => {
  const res = await api.get("/export", {
    params: { team, year },
    responseType: "blob",
  });
  return res.data;
};

export const exportIntopReport = async (year: number, month?: number) => {
  const res = await api.get("/intop/export", {
    params: { year, month },
    responseType: "blob",
  });
  return res.data;
};

export const exportRekayasaReport = async (year: number, month?: number) => {
  const res = await api.get("/rekayasa/export", {
    params: { year, month },
    responseType: "blob",
  });
  return res.data;
};

export const exportSmartjabarReport = async (year: number, month?: number) => {
  const res = await api.get("/smartjabar/export", {
    params: { year, month },
    responseType: "blob",
  });
  return res.data;
};

export const exportSidebarReport = async (year: number, month?: number) => {
  const res = await api.get("/sidebar/export", {
    params: { year, month },
    responseType: "blob",
  });
  return res.data;
};

export const exportAppmanReport = async (year: number, month?: number) => {
  const res = await api.get("/appman/export", {
    params: { year, month },
    responseType: "blob",
  });
  return res.data;
};

// ─── REKAYASA APLIKASI ────────────────────────────────────
export const getAppReplicationsSummary = async (year?: number) => {
  const res = await api.get("/rekayasa/application-replications/summary", { params: { year } });
  return res.data;
};

export const getAppReplications = async (year?: number) => {
  const res = await api.get("/rekayasa/application-replications", { params: { year } });
  return res.data;
};

export const createAppReplication = async (payload: any) => {
  const res = await api.post("/rekayasa/application-replications", payload);
  return res.data;
};

export const updateAppReplication = async (id: number, payload: any) => {
  const res = await api.put(`/rekayasa/application-replications/${id}`, payload);
  return res.data;
};

export const deleteAppReplication = async (id: number) => {
  const res = await api.delete("/rekayasa/application-replications/" + id);
  return res.data;
};

export const getMentoringPerformances = async (year?: number) => {
  const res = await api.get("/rekayasa/mentoring-performances", { params: { year } });
  return res.data;
};

export const createMentoringPerformance = async (payload: any) => {
  const res = await api.post("/rekayasa/mentoring-performances", payload);
  return res.data;
};

export const updateMentoringPerformance = async (id: number, payload: any) => {
  const res = await api.put(`/rekayasa/mentoring-performances/${id}`, payload);
  return res.data;
};

export const deleteMentoringPerformance = async (id: number) => {
  const res = await api.delete(`/rekayasa/mentoring-performances/${id}`);
  return res.data;
};
