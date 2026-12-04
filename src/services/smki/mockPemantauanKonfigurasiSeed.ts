// Mock in-memory store untuk preview UI FR-048 tanpa backend.
// Aktif bila NEXT_PUBLIC_FR048_MOCK_API=true. Data hilang saat refresh penuh (by design).
import type {
  AdminOptionDto,
  AjukanPayload,
  IdentifikasiPayload,
  JenisKonfigurasiDto,
  KonfigurasiItemDto,
  NilaiStandarDto,
  NilaiStandarRowPayload,
  ObjekDto,
  OptionDto,
  PaginatedDto,
  PemantauanDetailDto,
  PemantauanListItemDto,
  PemantauanStatus,
  PemantauanSummaryDto,
  RiwayatItemDto,
} from "./pemantauanKonfigurasiService.types";

const today = () => new Date().toISOString().slice(0, 10);
const nowIso = () => new Date().toISOString();
const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms));
const norm = (s: string | null | undefined) => (s ?? "").trim().toLowerCase();

let nextId = 90000;
const genId = () => nextId++;

let jenisList: JenisKonfigurasiDto[] = [
  { id: 1, nama: "Server", keterangan: "Server fisik & virtual (VM)", isActive: true },
  { id: 2, nama: "Jaringan", keterangan: "Perangkat jaringan & keamanan", isActive: true },
  { id: 3, nama: "Komputer / Laptop", keterangan: "Perangkat endpoint pengguna", isActive: true },
  { id: 4, nama: "Aplikasi", keterangan: "Aplikasi & sistem informasi", isActive: false },
];
let objekList: ObjekDto[] = [
  { id: 101, jenisKonfigurasiId: 1, jenisKonfigurasiNama: "Server", nama: "SRV-PROD-01", isActive: true },
  { id: 102, jenisKonfigurasiId: 1, jenisKonfigurasiNama: "Server", nama: "SRV-DB-01", isActive: true },
  { id: 103, jenisKonfigurasiId: 2, jenisKonfigurasiNama: "Jaringan", nama: "SW-CORE-01", isActive: true },
  { id: 104, jenisKonfigurasiId: 2, jenisKonfigurasiNama: "Jaringan", nama: "FW-EDGE-01", isActive: true },
  { id: 105, jenisKonfigurasiId: 3, jenisKonfigurasiNama: "Komputer / Laptop", nama: "PC-APTIKA-01", isActive: true },
];
let nilaiStandarList: NilaiStandarDto[] = [
  { id: 1001, objekId: 101, objekNama: "SRV-PROD-01", namaKonfigurasi: "Sistem Operasi", nilaiStandar: "Ubuntu 22.04 LTS", isActive: true },
  { id: 1002, objekId: 101, objekNama: "SRV-PROD-01", namaKonfigurasi: "SSH Root Login", nilaiStandar: "disabled", isActive: true },
  { id: 1003, objekId: 101, objekNama: "SRV-PROD-01", namaKonfigurasi: "Min Password Length", nilaiStandar: "12", isActive: true },
  { id: 1004, objekId: 101, objekNama: "SRV-PROD-01", namaKonfigurasi: "Firewall Aktif", nilaiStandar: "ya", isActive: true },
  { id: 1005, objekId: 102, objekNama: "SRV-DB-01", namaKonfigurasi: "DBMS", nilaiStandar: "PostgreSQL 15", isActive: true },
  { id: 1006, objekId: 102, objekNama: "SRV-DB-01", namaKonfigurasi: "Backup Terjadwal", nilaiStandar: "harian", isActive: true },
  { id: 1007, objekId: 103, objekNama: "SW-CORE-01", namaKonfigurasi: "NTP Server", nilaiStandar: "aktif", isActive: true },
  { id: 1008, objekId: 103, objekNama: "SW-CORE-01", namaKonfigurasi: "Banner Login", nilaiStandar: "aktif", isActive: true },
];

const mkItems = (objekId: number, aktual: Record<string, string>): KonfigurasiItemDto[] =>
  nilaiStandarList
    .filter((n) => n.objekId === objekId && n.isActive)
    .map((n, i) => ({
      id: 5000 + objekId * 10 + i,
      objekId,
      namaKonfigurasi: n.namaKonfigurasi,
      nilaiStandar: n.nilaiStandar,
      nilaiStandarId: n.id,
      nilaiAktual: aktual[n.namaKonfigurasi] ?? "",
      kesesuaian: null,
      isStandar: true,
      keterangan: "",
    }));

export const riw = (aksi: RiwayatItemDto["aksi"], pelaku: string, siklus: number, waktu: string, catatan: string | null, hasil: RiwayatItemDto["hasil"]): RiwayatItemDto =>
  ({ id: genId(), aksi, pelaku, siklus, waktu, catatan, hasil });

const seedPemantauan: PemantauanDetailDto[] = [
  {
    id: 48001, noFormulir: "FR-048/KOM.03.05/SANDIKAMI", noRevisi: "0.0", tanggalBerlaku: "2022-11-25", tanggalPemantauan: "2026-11-10", periode: 4,
    jenisKonfigurasiId: 1, jenisKonfigurasiNama: "Server", status: "selesai",
    hasil: "sesuai_seluruhnya", jumlahSesuai: 6, jumlahTidakSesuai: 0,
    catatanTindakLanjut: "", catatanAdmin: null,
    pelaksanaId: 11, pelaksanaNama: "Andi Pratama", adminId: 12, adminNama: "Rina Puspita",
    tanggalTtdPelaksana: "2026-11-11T09:12:00", tanggalTtdAdmin: "2026-11-12T14:03:00", siklus: 1,
    objekList: [
      { id: 7001, objekId: 101, objekNama: "SRV-PROD-01", items: mkItems(101, { "Sistem Operasi": "Ubuntu 22.04 LTS", "SSH Root Login": "disabled", "Min Password Length": "12", "Firewall Aktif": "ya" }).map((i) => ({ ...i, kesesuaian: "sesuai" as const })) },
      { id: 7002, objekId: 102, objekNama: "SRV-DB-01", items: mkItems(102, { "DBMS": "PostgreSQL 15", "Backup Terjadwal": "harian" }).map((i) => ({ ...i, kesesuaian: "sesuai" as const })) },
    ],
    riwayat: [
      riw("dibuat", "Andi Pratama", 1, "2026-11-10T10:00:00", null, null),
      riw("diajukan", "Andi Pratama", 1, "2026-11-11T09:12:00", "Pemantauan triwulan 4", "sesuai_seluruhnya"),
      riw("disetujui", "Rina Puspita", 1, "2026-11-12T14:03:00", null, "sesuai_seluruhnya"),
    ],
    createdAt: "2026-11-10T10:00:00", updatedAt: "2026-11-12T14:03:00",
  },
  {
    id: 48002, noFormulir: "FR-048/KOM.03.05/SANDIKAMI", noRevisi: "0.0", tanggalBerlaku: "2022-11-25", tanggalPemantauan: "2026-11-14", periode: 4,
    jenisKonfigurasiId: 2, jenisKonfigurasiNama: "Jaringan", status: "diajukan",
    hasil: "ada_ketidaksesuaian", jumlahSesuai: 1, jumlahTidakSesuai: 1,
    catatanTindakLanjut: "Banner login SW-CORE-01 belum aktif, akan dikerjakan sebelum 30 Nov 2026.",
    catatanAdmin: null,
    pelaksanaId: 11, pelaksanaNama: "Andi Pratama", adminId: 12, adminNama: "Rina Puspita",
    tanggalTtdPelaksana: "2026-11-14T16:20:00", tanggalTtdAdmin: null, siklus: 1,
    objekList: [
      { id: 7003, objekId: 103, objekNama: "SW-CORE-01", items: mkItems(103, { "NTP Server": "aktif", "Banner Login": "nonaktif" }).map((i) => ({ ...i, kesesuaian: i.nilaiAktual === i.nilaiStandar ? ("sesuai" as const) : ("tidak_sesuai" as const), keterangan: i.nilaiAktual === i.nilaiStandar ? "" : "Banner belum dikonfigurasi" })) },
    ],
    riwayat: [
      riw("dibuat", "Andi Pratama", 1, "2026-11-14T08:30:00", null, null),
      riw("diajukan", "Andi Pratama", 1, "2026-11-14T16:20:00", "Menunggu peninjauan", "ada_ketidaksesuaian"),
    ],
    createdAt: "2026-11-14T08:30:00", updatedAt: "2026-11-14T16:20:00",
  },
  {
    id: 48003, noFormulir: "FR-048/KOM.03.05/SANDIKAMI", noRevisi: "0.0", tanggalBerlaku: "2022-11-25", tanggalPemantauan: "2026-11-05", periode: 4,
    jenisKonfigurasiId: 3, jenisKonfigurasiNama: "Komputer / Laptop", status: "revisi",
    hasil: "ada_ketidaksesuaian", jumlahSesuai: 0, jumlahTidakSesuai: 1,
    catatanTindakLanjut: "Antivirus belum update di PC-APTIKA-01.",
    catatanAdmin: "Mohon lengkapi keterangan baris Antivirus dan periksa ulang sebelum diajukan kembali.",
    pelaksanaId: 13, pelaksanaNama: "Dedi Kurnia", adminId: 12, adminNama: "Rina Puspita",
    tanggalTtdPelaksana: "2026-11-06T09:00:00", tanggalTtdAdmin: null, siklus: 1,
    objekList: [
      {
        id: 7004, objekId: 105, objekNama: "PC-APTIKA-01",
        items: [
          { id: 5001, objekId: 105, namaKonfigurasi: "Antivirus", nilaiAktual: "tidak aktif", nilaiStandar: "aktif", nilaiStandarId: null, kesesuaian: "tidak_sesuai", isStandar: false, keterangan: "" },
        ],
      },
    ],
    riwayat: [
      riw("dibuat", "Dedi Kurnia", 1, "2026-11-05T09:00:00", null, null),
      riw("diajukan", "Dedi Kurnia", 1, "2026-11-06T09:00:00", null, "ada_ketidaksesuaian"),
      riw("dikembalikan", "Rina Puspita", 1, "2026-11-07T10:15:00", "Mohon lengkapi keterangan baris Antivirus dan periksa ulang sebelum diajukan kembali.", "ada_ketidaksesuaian"),
    ],
    createdAt: "2026-11-05T09:00:00", updatedAt: "2026-11-07T10:15:00",
  },
  {
    id: 48004, noFormulir: "", noRevisi: "0.0", tanggalBerlaku: today(), tanggalPemantauan: today(), periode: 4,
    jenisKonfigurasiId: 2, jenisKonfigurasiNama: "Jaringan", status: "draft",
    hasil: null, jumlahSesuai: 0, jumlahTidakSesuai: 0,
    catatanTindakLanjut: "", catatanAdmin: null,
    pelaksanaId: 11, pelaksanaNama: "Andi Pratama", adminId: null, adminNama: null,
    tanggalTtdPelaksana: null, tanggalTtdAdmin: null, siklus: 1,
    objekList: [
      { id: 7005, objekId: 104, objekNama: "FW-EDGE-01", items: [] },
    ],
    riwayat: [riw("dibuat", "Andi Pratama", 1, nowIso(), null, null)],
    createdAt: nowIso(), updatedAt: nowIso(),
  },
];

const store: PemantauanDetailDto[] = [...seedPemantauan];

// â”€â”€â”€ helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const findIdx = (id: number) => store.findIndex((p) => p.id === id);
const requireP = (id: number): PemantauanDetailDto => {
  const idx = findIdx(id);
  if (idx < 0) throw new Error("Pemantauan tidak ditemukan.");
  return store[idx];
};
const applyKesesuaian = (items: KonfigurasiItemDto[]) => {
  for (const it of items) {
    if (it.isStandar && it.nilaiStandar != null) {
      it.kesesuaian = norm(it.nilaiAktual) === norm(it.nilaiStandar) ? "sesuai" : "tidak_sesuai";
    }
  }
};
const recalc = (p: PemantauanDetailDto) => {
  const all = p.objekList.flatMap((o) => o.items);
  p.jumlahSesuai = all.filter((i) => i.kesesuaian === "sesuai").length;
  p.jumlahTidakSesuai = all.filter((i) => i.kesesuaian === "tidak_sesuai").length;
  p.hasil = all.length === 0 ? null : p.jumlahTidakSesuai === 0 ? "sesuai_seluruhnya" : "ada_ketidaksesuaian";
};
const toListItem = (p: PemantauanDetailDto): PemantauanListItemDto => ({
  id: p.id,
  noFormulir: p.noFormulir,
  objekRingkas: p.objekList.map((o) => o.objekNama).join(", ") || "-",
  tanggalPemantauan: p.tanggalPemantauan,
  periode: p.periode,
  jenisKonfigurasiNama: p.jenisKonfigurasiNama,
  status: p.status,
  hasil: p.hasil,
  siklus: p.siklus,
  pelaksanaNama: p.pelaksanaNama,
  adminNama: p.adminNama,
  updatedAt: p.updatedAt,
});
const pushRiwayat = (p: PemantauanDetailDto, aksi: RiwayatItemDto["aksi"], pelaku: string, catatan: string | null) => {
  p.riwayat = [...p.riwayat, riw(aksi, pelaku, p.siklus, nowIso(), catatan, p.hasil)];
};

export const mockState = {
  get jenisList() { return jenisList; },
  set jenisList(v: JenisKonfigurasiDto[]) { jenisList = v; },
  get objekList() { return objekList; },
  set objekList(v: ObjekDto[]) { objekList = v; },
  get nilaiStandarList() { return nilaiStandarList; },
  set nilaiStandarList(v: NilaiStandarDto[]) { nilaiStandarList = v; },
  store,
};

export { today, nowIso, delay, norm, genId, clone, findIdx, requireP, applyKesesuaian, recalc, toListItem, pushRiwayat };
