import { api } from "@/services/api";
import type { PemantauanDetailDto } from "@/services/smki/pemantauanKonfigurasiService.types";
import { KESESUAIAN_MAP } from "../constants";

const fileSafe = (s: string) => s.replace(/[^A-Za-z0-9._-]+/g, "-");
const firstObjek = (p: PemantauanDetailDto) => p.objekList[0]?.objekNama ?? "Pemantauan";

export const baseFilename = (p: PemantauanDetailDto) =>
  `FR-048_${fileSafe(firstObjek(p))}_${(p.tanggalPemantauan ?? "").slice(0, 10)}_${p.status.toUpperCase()}`;

const rowsOf = (p: PemantauanDetailDto) =>
  p.objekList.flatMap((o) => o.items.map((item) => ({ objekNama: o.objekNama, item })));

export const itemsRows = (p: PemantauanDetailDto) =>
  rowsOf(p).map(({ item }, i) => ({
    no: i + 1,
    namaKonfigurasi: item.namaKonfigurasi,
    nilaiAktual: item.nilaiAktual,
    kesesuaianLabel: item.kesesuaian ? KESESUAIAN_MAP[item.kesesuaian].label : "Belum",
    keterangan: item.keterangan || "â€”",
  }));

export const belumFinal = (p: PemantauanDetailDto) => p.status !== "selesai";

/** Nama penanda tangan untuk resolver spesimen: snapshot saat ttd, fallback akun live. */
const signerName = (snapshot?: string | null, live?: string | null) =>
  snapshot?.trim() || live?.trim() || null;

export const pelaksanaSigner = (p: PemantauanDetailDto) =>
  signerName(p.ttdPelaksanaNama, p.pelaksanaNama);
export const mengetahuiSigner = (p: PemantauanDetailDto) =>
  signerName(p.ttdAdminNama, p.adminNama);

// â”€â”€â”€ Ambil gambar logo & spesimen TTE sebagai bytes â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export async function fetchBytes(url: string): Promise<Uint8Array | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return new Uint8Array(await res.arrayBuffer());
  } catch {
    return null;
  }
}

export async function fetchTteBytes(nama?: string | null): Promise<Uint8Array | null> {
  if (!nama) return null;
  try {
    const res = await api.get("/tte/resolve/image", {
      params: { nama, include_qr: 0 },
      responseType: "blob",
    });
    const blob = res.data as Blob;
    if (!blob || blob.size === 0) return null;
    return new Uint8Array(await blob.arrayBuffer());
  } catch {
    return null;
  }
}

export function pngDimensions(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.length < 24 || bytes[0] !== 0x89 || bytes[1] !== 0x50) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return { width: view.getUint32(16, false), height: view.getUint32(20, false) };
}
