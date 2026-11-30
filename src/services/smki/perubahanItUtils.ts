import { api } from "@/services/api";

const SPESIMEN_BASE = "/smki/spesimen-tte";

export interface SpesimenTte {
  bytes: Uint8Array;
  type: "png" | "jpg";
  width: number;
  height: number;
}

export interface SpesimenSaya {
  ada: boolean;
  nama_asli: string | null;
  ukuran: number | null;
}

export async function getSpesimenBlob(userId: number | string): Promise<Blob | null> {
  try {
    const res = await api.get(`${SPESIMEN_BASE}/${userId}`, { responseType: "blob" });
    return res.data as Blob;
  } catch (err: any) {
    if (err?.response?.status === 404) return null;
    throw err;
  }
}

export async function getSpesimenSaya(): Promise<SpesimenSaya> {
  const res = await api.get(`${SPESIMEN_BASE}/saya`);
  return res.data.data;
}

export async function unggahSpesimenSaya(file: File): Promise<string> {
  const fd = new FormData();
  fd.append("spesimen", file);
  const res = await api.post(SPESIMEN_BASE, fd);
  return res.data.message;
}

export async function hapusSpesimenSaya(): Promise<string> {
  const res = await api.delete(SPESIMEN_BASE);
  return res.data.message;
}

const SPESIMEN_MAKS_W = 140;
const SPESIMEN_MAKS_H = 70;

export async function muatSpesimen(ids: (number | null | undefined)[]): Promise<Map<number, SpesimenTte>> {
  const unik = [...new Set(ids.filter((n): n is number => typeof n === "number" && n > 0))];
  const out = new Map<number, SpesimenTte>();

  await Promise.all(
    unik.map(async (id) => {
      try {
        const blob = await getSpesimenBlob(id);
        if (!blob) return;

        const bytes = new Uint8Array(await blob.arrayBuffer());
        const type: "png" | "jpg" = bytes[0] === 0x89 ? "png" : "jpg";

        const bmp = await createImageBitmap(blob);
        const skala = Math.min(SPESIMEN_MAKS_W / bmp.width, SPESIMEN_MAKS_H / bmp.height, 1);
        out.set(id, {
          bytes,
          type,
          width: Math.max(1, Math.round(bmp.width * skala)),
          height: Math.max(1, Math.round(bmp.height * skala)),
        });
        bmp.close();
      } catch {
        /* spesimen yang gagal dimuat dilewati; tanda tangan dibiarkan kosong */
      }
    })
  );

  return out;
}

export function extractFieldErrors(err: any): Record<string, string> {
  const raw = err?.response?.data?.errors;
  if (!raw || typeof raw !== "object") return {};
  const out: Record<string, string> = {};
  Object.entries(raw as Record<string, string[] | string>).forEach(([k, v]) => {
    const key = k.startsWith("lampiran") ? "lampiran" : k;
    if (!out[key]) out[key] = Array.isArray(v) ? v[0] : String(v);
  });
  return out;
}

export function extractMessage(err: any, fallback: string): string {
  return err?.response?.data?.message || err?.message || fallback;
}

export function formatTanggal(iso?: string | null): string {
  if (!iso) return "-";
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" });
}

export function formatWaktu(iso?: string | null): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return `${d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })} ${d.toLocaleTimeString(
    "id-ID",
    { hour: "2-digit", minute: "2-digit" }
  )}`;
}

export function formatRupiah(n?: number | null): string {
  return `Rp ${new Intl.NumberFormat("id-ID").format(n ?? 0)}`;
}

const jamTitik = (v: string) => v.slice(0, 5).replace(":", ".");

export function formatRentangJam(mulai?: string | null, selesai?: string | null): string {
  if (!mulai && !selesai) return "";
  if (mulai && selesai) return `${jamTitik(mulai)}–${jamTitik(selesai)} WIB`;
  return `${jamTitik((mulai || selesai) as string)} WIB`;
}

export function formatTanggalPendek(iso?: string | null): string {
  if (!iso) return "-";
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

export function formatUkuran(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
