import type {
  AjukanPayload,
  IdentifikasiPayload,
  KonfigurasiItemDto,
  PaginatedDto,
  PemantauanDetailDto,
  PemantauanListItemDto,
  PemantauanStatus,
  PemantauanSummaryDto,
} from "./pemantauanKonfigurasiService.types";
import {
  applyKesesuaian, clone, delay, findIdx, genId, mockState, norm, nowIso, pushRiwayat, recalc, requireP, riw, today, toListItem,
} from "./mockPemantauanKonfigurasiSeed";
import { mockAdminOptions } from "./mockPemantauanKonfigurasiMaster";
// â”€â”€â”€ API mock â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const mockSummary = async (): Promise<PemantauanSummaryDto> => {
  await delay(150);
  return {
    total: mockState.store.length,
    draft: mockState.store.filter((p) => p.status === "draft").length,
    diajukan: mockState.store.filter((p) => p.status === "diajukan").length,
    revisi: mockState.store.filter((p) => p.status === "revisi").length,
    selesai: mockState.store.filter((p) => p.status === "selesai").length,
  };
};

type MockListQuery = {
  q?: string;
  periode?: number | "";
  jenisId?: number | "";
  status?: PemantauanStatus | "";
  page?: number;
  perPage?: number;
};

const matchesListQuery = (item: PemantauanDetailDto, query: MockListQuery, search: string): boolean => {
  const searchableObjects = norm(item.objekList.map((objek: any) => objek.objekNama).join(" "));
  const matchesSearch = !search || searchableObjects.includes(search) || norm(item.noFormulir).includes(search);
  const matchesPeriod = query.periode == null || query.periode === "" || item.periode === query.periode;
  const matchesType = query.jenisId == null || query.jenisId === "" || item.jenisKonfigurasiId === query.jenisId;
  const matchesStatus = query.status == null || query.status === "" || item.status === query.status;

  return matchesSearch && matchesPeriod && matchesType && matchesStatus;
};

export const mockGetList = async (query: MockListQuery): Promise<PaginatedDto<PemantauanListItemDto>> => {
  await delay();
  const page = Math.max(1, query.page ?? 1);
  const perPage = Math.max(1, query.perPage ?? 10);
  const search = norm(query.q);
  const rows = mockState.store
    .filter((item) => matchesListQuery(item, query, search))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const data = rows.slice((page - 1) * perPage, page * perPage).map(toListItem);

  return { data, meta: { page, perPage, total, totalPages } };
};

export const mockGetDetail = async (id: number): Promise<PemantauanDetailDto> => {
  await delay();
  return clone(requireP(id));
};

export const mockCreateDraft = async (actor: { id: number; name: string }): Promise<PemantauanDetailDto> => {
  await delay();
  const p: PemantauanDetailDto = {
    id: genId(), noFormulir: "", noRevisi: "0.0", tanggalBerlaku: today(), tanggalPemantauan: today(), periode: 4,
    jenisKonfigurasiId: 0, jenisKonfigurasiNama: "", status: "draft",
    hasil: null, jumlahSesuai: 0, jumlahTidakSesuai: 0,
    catatanTindakLanjut: "", catatanAdmin: null,
    pelaksanaId: actor.id, pelaksanaNama: actor.name, adminId: null, adminNama: null,
    tanggalTtdPelaksana: null, tanggalTtdAdmin: null, siklus: 1,
    objekList: [],
    riwayat: [riw("dibuat", actor.name, 1, nowIso(), null, null)],
    createdAt: nowIso(), updatedAt: nowIso(),
  };
  mockState.store.push(p);
  return clone(p);
};

export const mockUpdateIdentifikasi = async (id: number, payload: IdentifikasiPayload): Promise<PemantauanDetailDto> => {
  await delay();
  const idx = findIdx(id);
  if (idx < 0) throw new Error("Pemantauan tidak ditemukan.");
  const p = mockState.store[idx];
  if (p.status !== "draft") throw new Error("Identifikasi hanya dapat diubah selama status Draft.");
  if (!payload.noFormulir.trim()) throw new Error("No. Dokumen wajib diisi.");
  if (!payload.noRevisi.trim()) throw new Error("No. Revisi wajib diisi.");
  if (!payload.tanggalBerlaku) throw new Error("Tanggal Berlaku wajib diisi.");
  if (!payload.jenisKonfigurasiId) throw new Error("Jenis Konfigurasi wajib dipilih.");
  if (payload.objekIds.length === 0) throw new Error("Pilih minimal 1 objek.");
  const jenis = mockState.jenisList.find((j) => j.id === payload.jenisKonfigurasiId);
  const objeks = payload.objekIds.map((oid) => mockState.objekList.find((o) => o.id === oid)!).filter(Boolean);
  // pertahankan items existing per objek, siapkan standar untuk objek baru
  const existing = new Map(p.objekList.map((o: any) => [o.objekId, o]));
  p.noFormulir = payload.noFormulir.trim();
  p.noRevisi = payload.noRevisi.trim();
  p.tanggalBerlaku = payload.tanggalBerlaku;
  p.tanggalPemantauan = payload.tanggalPemantauan;
  p.periode = payload.periode;
  p.jenisKonfigurasiId = payload.jenisKonfigurasiId;
  p.jenisKonfigurasiNama = jenis?.nama ?? "";
  p.objekList = objeks.map((o) => {
    const keep = existing.get(o.id);
    if (keep) return { ...keep, objekNama: o.nama };
    const standar = mockState.nilaiStandarList.filter((n) => n.objekId === o.id && n.isActive);
    return {
      id: genId(), objekId: o.id, objekNama: o.nama,
      items: standar.map((n, i) => ({
        id: genId() + i, objekId: o.id, namaKonfigurasi: n.namaKonfigurasi,
        nilaiStandar: n.nilaiStandar, nilaiStandarId: n.id, nilaiAktual: "",
        kesesuaian: null, isStandar: true, keterangan: "",
      })),
    };
  });
  p.updatedAt = nowIso();
  return clone(p);
};

export const mockSaveKonfigurasi = async (id: number, items: KonfigurasiItemDto[]): Promise<PemantauanDetailDto> => {
  await delay();
  const p = requireP(id);
  if (p.status !== "draft" && p.status !== "revisi") throw new Error("Daftar konfigurasi hanya dapat diubah pada status Draft / Revisi.");
  // validasi minimal: setiap baris punya nama & nilai
  for (const it of items) {
    if (!it.namaKonfigurasi.trim()) throw new Error("Semua baris wajib memiliki Nama Konfigurasi.");
    if (!String(it.nilaiAktual).trim()) throw new Error("Semua baris wajib memiliki Nilai aktual.");
  }
  // regroup ke objekList berdasarkan objekId (pertahankan urutan pilihan identifikasi)
  const grouped = new Map<number, KonfigurasiItemDto[]>();
  for (const it of items) {
    const arr = grouped.get(it.objekId) ?? [];
    arr.push(clone(it));
    grouped.set(it.objekId, arr);
  }
  p.objekList = p.objekList.map((o: any) => ({ ...o, items: grouped.get(o.objekId) ?? [] }));
  recalc(p);
  p.updatedAt = nowIso();
  return clone(p);
};

export const mockPeriksaKesesuaian = async (id: number): Promise<PemantauanDetailDto> => {
  await delay();
  const p = requireP(id);
  if (p.status !== "draft" && p.status !== "revisi") throw new Error("Pemeriksaan hanya dapat dilakukan pada status Draft / Revisi.");
  const all = p.objekList.flatMap((o: any) => o.items);
  if (all.length === 0) throw new Error("Belum ada baris konfigurasi.");
  for (const it of all) {
    if (!it.isStandar && !it.kesesuaian) throw new Error("Tandai Kesesuaian (Sesuai / Tidak Sesuai) pada semua baris tanpa nilai standar.");
  }
  for (const o of p.objekList) applyKesesuaian(o.items);
  recalc(p);
  p.updatedAt = nowIso();
  return clone(p);
};

export const mockAjukan = async (id: number, payload: AjukanPayload, actor: { id: number; name: string }): Promise<PemantauanDetailDto> => {
  await delay();
  const p = requireP(id);
  if (p.status !== "draft" && p.status !== "revisi") throw new Error("Pemantauan sudah diajukan / selesai.");
  if (!payload.adminId) throw new Error("Admin wajib dipilih.");
  const adminOpt = (await mockAdminOptions()).find((a) => a.id === payload.adminId);
  if (!adminOpt) throw new Error("Admin yang dipilih tidak valid.");
  const all = p.objekList.flatMap((o: any) => o.items);
  const tidakSesuai = all.filter((i: any) => i.kesesuaian === "tidak_sesuai");
  for (const it of tidakSesuai) {
    if (!it.keterangan.trim()) throw new Error(`Keterangan wajib diisi pada baris Tidak Sesuai: ${it.namaKonfigurasi}.`);
  }
  if (tidakSesuai.length > 0 && !payload.catatanTindakLanjut.trim()) {
    throw new Error("Catatan Tindak Lanjut wajib diisi karena terdapat baris Tidak Sesuai.");
  }
  const isResubmit = p.status === "revisi";
  if (isResubmit) p.siklus += 1;
  p.adminId = adminOpt.id;
  p.adminNama = adminOpt.name;
  p.catatanTindakLanjut = payload.catatanTindakLanjut.trim();
  p.tanggalTtdPelaksana = nowIso();
  p.tanggalTtdAdmin = null;
  p.catatanAdmin = null;
  p.status = "diajukan";
  p.updatedAt = nowIso();
  pushRiwayat(p, isResubmit ? "diajukan_ulang" : "diajukan", actor.name, p.catatanTindakLanjut || null);
  return clone(p);
};

export const mockKembalikan = async (id: number, catatan: string, actor: { id: number; name: string }): Promise<PemantauanDetailDto> => {
  await delay();
  const p = requireP(id);
  if (p.status !== "diajukan") throw new Error("Hanya pemantauan berstatus Menunggu Persetujuan yang dapat dikembalikan.");
  if (!catatan.trim()) throw new Error("Catatan tinjauan wajib diisi saat mengembalikan pemantauan.");
  p.status = "revisi";
  p.catatanAdmin = catatan.trim();
  p.updatedAt = nowIso();
  pushRiwayat(p, "dikembalikan", actor.name, catatan.trim());
  return clone(p);
};

export const mockSelesaikan = async (id: number, actor: { id: number; name: string }): Promise<PemantauanDetailDto> => {
  await delay();
  const p = requireP(id);
  if (p.status !== "diajukan") throw new Error("Hanya pemantauan berstatus Menunggu Persetujuan yang dapat diselesaikan.");
  p.status = "selesai";
  p.tanggalTtdAdmin = nowIso();
  p.updatedAt = nowIso();
  pushRiwayat(p, "disetujui", actor.name, null);
  return clone(p);
};

export const mockHapusDraft = async (id: number): Promise<void> => {
  await delay();
  const idx = findIdx(id);
  if (idx < 0) throw new Error("Pemantauan tidak ditemukan.");
  if (mockState.store[idx].status !== "draft") throw new Error("Hanya pemantauan berstatus Draft yang dapat dihapus.");
  mockState.store.splice(idx, 1);
};

export * from "./mockPemantauanKonfigurasiMaster";

