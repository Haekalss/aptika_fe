import type {
  AdminOptionDto,
  JenisKonfigurasiDto,
  NilaiStandarDto,
  NilaiStandarRowPayload,
  ObjekDto,
  OptionDto,
} from "./pemantauanKonfigurasiService.types";
import { clone, delay, genId, mockState, norm } from "./mockPemantauanKonfigurasiSeed";
// â”€â”€â”€ Lookup & master â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const mockJenisOptions = async (): Promise<OptionDto[]> => {
  await delay(100);
  return mockState.jenisList.filter((j) => j.isActive).map((j) => ({ id: j.id, nama: j.nama }));
};
export const mockObjekOptions = async (jenisId: number): Promise<OptionDto[]> => {
  await delay(100);
  return mockState.objekList.filter((o) => o.isActive && o.jenisKonfigurasiId === jenisId).map((o) => ({ id: o.id, nama: o.nama }));
};
export const mockAdminOptions = async (): Promise<AdminOptionDto[]> => {
  await delay(100);
  return [
    { id: 12, name: "Rina Puspita", email: "rina@aptika.jabarprov.go.id", position: "Administrator SMKI" },
    { id: 14, name: "Bambang Sutrisno", email: "bambang@aptika.jabarprov.go.id", position: "Kepala Seksi Infrastruktur" },
    { id: 15, name: "Sari Wulandari", email: "sari@aptika.jabarprov.go.id", position: "Administrator Jaringan" },
  ];
};

export const mockListJenis = async (): Promise<JenisKonfigurasiDto[]> => {
  await delay(100);
  return clone(mockState.jenisList);
};
export const mockSaveJenis = async (payload: { id?: number; nama: string; keterangan?: string | null; isActive?: boolean }): Promise<JenisKonfigurasiDto> => {
  await delay();
  if (!payload.nama.trim()) throw new Error("Nama Jenis Konfigurasi wajib diisi.");
  const dup = mockState.jenisList.find((j) => norm(j.nama) === norm(payload.nama) && j.id !== payload.id);
  if (dup) throw new Error("Nama Jenis Konfigurasi sudah dipakai.");
  if (payload.id) {
    const j = mockState.jenisList.find((x) => x.id === payload.id);
    if (!j) throw new Error("Jenis Konfigurasi tidak ditemukan.");
    j.nama = payload.nama.trim();
    j.keterangan = payload.keterangan ?? null;
    if (payload.isActive !== undefined) j.isActive = payload.isActive;
    return clone(j);
  }
  const j: JenisKonfigurasiDto = { id: genId(), nama: payload.nama.trim(), keterangan: payload.keterangan ?? null, isActive: payload.isActive ?? true };
  mockState.jenisList = [...mockState.jenisList, j];
  return clone(j);
};

export const mockListObjek = async (): Promise<ObjekDto[]> => {
  await delay(100);
  return clone(mockState.objekList);
};
export const mockSaveObjek = async (payload: { id?: number; jenisKonfigurasiId: number; nama: string; isActive?: boolean }): Promise<ObjekDto> => {
  await delay();
  if (!payload.nama.trim()) throw new Error("Nama Objek wajib diisi.");
  if (!payload.jenisKonfigurasiId) throw new Error("Jenis Konfigurasi wajib dipilih.");
  const dup = mockState.objekList.find((o) => norm(o.nama) === norm(payload.nama) && o.id !== payload.id);
  if (dup) throw new Error("Nama Objek sudah dipakai.");
  const jenisNama = mockState.jenisList.find((j) => j.id === payload.jenisKonfigurasiId)?.nama ?? "";
  if (payload.id) {
    const o = mockState.objekList.find((x) => x.id === payload.id);
    if (!o) throw new Error("Objek tidak ditemukan.");
    o.nama = payload.nama.trim();
    o.jenisKonfigurasiId = payload.jenisKonfigurasiId;
    o.jenisKonfigurasiNama = jenisNama;
    if (payload.isActive !== undefined) o.isActive = payload.isActive;
    return clone(o);
  }
  const o: ObjekDto = { id: genId(), jenisKonfigurasiId: payload.jenisKonfigurasiId, jenisKonfigurasiNama: jenisNama, nama: payload.nama.trim(), isActive: payload.isActive ?? true };
  mockState.objekList = [...mockState.objekList, o];
  return clone(o);
};

export const mockGetNilaiStandar = async (objekId?: number): Promise<NilaiStandarDto[]> => {
  await delay(100);
  return clone(mockState.nilaiStandarList.filter((n) => objekId == null || n.objekId === objekId));
};
export const mockSaveNilaiStandar = async (objekId: number, rows: NilaiStandarRowPayload[]): Promise<NilaiStandarDto[]> => {
  await delay();
  if (!objekId) throw new Error("Objek wajib dipilih.");
  const seen = new Set<string>();
  for (const r of rows) {
    if (!r.namaKonfigurasi.trim() || !r.nilaiStandar.trim()) throw new Error("Nama Konfigurasi dan Nilai Standar wajib diisi.");
    const key = norm(r.namaKonfigurasi);
    if (seen.has(key)) throw new Error(`Nama Konfigurasi duplikat: ${r.namaKonfigurasi}`);
    seen.add(key);
  }
  // nilai standar hanya berlaku untuk pemantauan baru â†’ nonaktifkan baris lama objek ini, ganti baru
  mockState.nilaiStandarList = mockState.nilaiStandarList.map((n) => (n.objekId === objekId ? { ...n, isActive: false } : n));
  const created = rows.map((r) => ({
    id: r.id ?? genId(),
    objekId,
    objekNama: mockState.objekList.find((o) => o.id === objekId)?.nama ?? null,
    namaKonfigurasi: r.namaKonfigurasi.trim(),
    nilaiStandar: r.nilaiStandar.trim(),
    isActive: true,
  }));
  mockState.nilaiStandarList = [...mockState.nilaiStandarList, ...created];
  return clone(created);
};
