import { tool } from "ai";
import { z } from "zod";
import { getNavRouteId, NAV_ROUTE_REGISTRY, validateNavRouteTarget } from "../routing/route-registry";
import type { UserRole } from "../routing/route-registry";

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

async function fetchBackendJson(path: string, authHeader?: string) {
  if (!BACKEND_API_URL) {
    return { error: "Konfigurasi NEXT_PUBLIC_API_URL belum diatur." };
  }
  if (!authHeader) {
    return { error: "Autentikasi pengguna tidak ditemukan." };
  }
  try {
    const res = await fetch(`${BACKEND_API_URL}${path}`, {
      headers: {
        Authorization: authHeader,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) {
      return { error: `Gagal mengambil data (${res.status})` };
    }
    return await res.json();
  } catch {
    return { error: "Koneksi ke server data gagal atau timeout." };
  }
}

export function createNavBotTools(role: UserRole, authHeader?: string) {
  return {
    navigateTo: tool({
      description:
        "Validasi halaman tujuan navigasi berdasarkan routeId dari katalog menu. Mengembalikan judul & path resmi bila routeId terdaftar dan boleh diakses role pengguna; bila tidak valid, kembalikan penjelasan itu — jangan mengarang path lain.",
      inputSchema: z.object({
        routeId: z.string().describe("routeId resmi dari hasil getAppMenuCatalog"),
        param: z
          .string()
          .optional()
          .describe("Parameter opsional untuk route dinamis, mis. kode RFC"),
      }),
      execute: async ({ routeId, param }) => {
        const target = validateNavRouteTarget(routeId, role, param);
        if (!target) {
          return { valid: false, error: "Route tidak dikenal atau tidak boleh diakses role ini." };
        }
        return {
          valid: true,
          routeId: getNavRouteId(target),
          title: target.title,
          path: target.path,
          category: target.category,
        };
      },
    }),
    getAppMenuCatalog: tool({
      description:
        "Ambil daftar menu resmi dan jumlah menu per kategori/modul di Aptika Tools (SMKI, Administrasi Surat, Perubahan IT, SPD, IKI Report, Magang, dll).",
      inputSchema: z.object({
        category: z
          .string()
          .optional()
          .describe("Opsional: filter nama kategori/modul, misal SMKI"),
      }),
      execute: async ({ category }) => {
        const allowed = NAV_ROUTE_REGISTRY.filter(
          (r) =>
            r.allowedRoles.includes(role) &&
            !/\/(tambah|input|create)(\?|$)|action=create/.test(r.path)
        );
        const filtered = category
          ? allowed.filter((r) =>
              r.category.toLowerCase().includes(category.toLowerCase())
            )
          : allowed;
        const grouped: Record<
          string,
          Array<{ routeId: string; title: string; description: string }>
        > = {};
        for (const item of filtered) {
          if (!grouped[item.category]) grouped[item.category] = [];
          grouped[item.category].push({
            routeId: getNavRouteId(item),
            title: item.title,
            description: item.description,
          });
        }
        return {
          total_menu: filtered.length,
          menu_per_kategori: grouped,
        };
      },
    }),
    getAppDataSummary: tool({
      description:
        "Ambil ringkasan jumlah total data per modul (terbatas bidang pengguna) dan 5 data terbaru Rekaman SMKI & RFC Perubahan IT dari database.",
      inputSchema: z.object({}),
      execute: async () => fetchBackendJson("/nav-bot/summary", authHeader),
    }),
    searchAppData: tool({
      description:
        "Cari data spesifik di database berdasarkan kata kunci: daftar rekaman, daftar penyedia, RFC perubahan IT, aset TI, SPD, nota dinas, peserta magang, tugas digital, dan laporan insiden SMKI (hasil terbatas bidang pengguna).",
      inputSchema: z.object({
        q: z.string().describe("Kata kunci pencarian data, kode RFC, atau nama"),
      }),
      execute: async ({ q }) =>
        fetchBackendJson(`/nav-bot/search?q=${encodeURIComponent(q)}`, authHeader),
    }),
  };
}
