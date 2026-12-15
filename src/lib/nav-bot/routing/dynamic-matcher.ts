import type { NavMatchResult } from "./matcher";
import { NAV_ROUTE_REGISTRY, UserRole } from "./route-registry";
import { normalizeText } from "./text-utils";

export function matchDynamicRoute(queryNorm: string, role: UserRole): NavMatchResult | null {
  const rfcMatch = queryNorm.match(/\b(?:tiket|ticket|rfc|pengerjaan)\s+(rfc[-\s]?)?([a-z0-9-]+)\b/i);
  if (!rfcMatch?.[2]) return null;

  // Format no_rfc sebenarnya RFC-YYYY-NNNN (PermohonanTi::generateNoRfc).
  // Prefiks "RFC-" yang ikut tertulis pengguna tidak boleh hilang, dan
  // kode tahun-sekuens polos (2026-0042) perlu dipulihkan ke format itu.
  const captured = `${rfcMatch[1] ? "RFC-" : ""}${rfcMatch[2]}`.toUpperCase();
  const rfcCode = /^\d{4}-/.test(captured) ? `RFC-${captured}` : captured;
  if (queryNorm.includes("admin") && role === "admin") {
    return {
      status: "matched",
      target: {
        path: `/admin/form-perubahan-it/${rfcCode}`,
        title: `Admin RFC ${rfcCode}`,
        description: `Detail admin perubahan IT ${rfcCode}`,
        category: "Admin",
        allowedRoles: ["admin"],
        keywords: [],
      },
      suggestions: [],
    };
  }
  if (queryNorm.includes("pengerjaan")) {
    return {
      status: "matched",
      target: {
        path: `/form-perubahan-it/pengerjaan/${rfcCode}`,
        title: `Pengerjaan RFC ${rfcCode}`,
        description: `Halaman pengerjaan tiket ${rfcCode}`,
        category: "Perubahan IT",
        allowedRoles: ["user", "admin"],
        keywords: [],
      },
      suggestions: [],
    };
  }
  return {
    status: "matched",
    target: {
      path: `/form-perubahan-it/${rfcCode}`,
      title: `Tiket RFC ${rfcCode}`,
      description: `Detail pengajuan perubahan IT ${rfcCode}`,
      category: "Perubahan IT",
      allowedRoles: ["user", "admin"],
      keywords: [],
    },
    suggestions: [],
  };
}

const SMKI_GROUP_ALIASES: Record<string, string[]> = {
  "aset smki": [
    "/smki/aset-informasi",
    "/smki/aset-sistem-informasi",
    "/smki/daftar-aset-sdm",
    "/smki/daftar-aset-ti",
    "/smki/formulir-daftar-aset-virtualisasi",
  ],
  "audit smki": [
    "/smki/laporan-audit",
    "/smki/laporan-audit-tahunan",
    "/smki/rencana-audit",
    "/smki/evaluasi-kepatuhan",
    "/smki/evaluasi-drp",
  ],
  "akses smki": [
    "/smki/hak-akses-fisik",
    "/smki/hak-akses-ti",
    "/smki/review-hak-akses",
    "/smki/user-access-matrix",
  ],
  "keamanan smki": [
    "/smki/kerentanan-web",
    "/smki/daftar-kriptografi",
    "/smki/rekomendasi-keamanan",
    "/smki/formulir-hardening",
    "/smki/pemantauan-konfigurasi",
    "/smki/review-log",
    "/smki/risk-register",
  ],
};

export function matchSmkiGroup(queryNorm: string, role: UserRole): NavMatchResult | null {
  for (const [groupName, paths] of Object.entries(SMKI_GROUP_ALIASES)) {
    const groupNorm = normalizeText(groupName);
    const isMatch =
      queryNorm === groupNorm ||
      queryNorm.includes(groupNorm) ||
      (groupNorm.includes(queryNorm) && queryNorm.length >= 5);
    if (!isMatch) continue;

    const routes = NAV_ROUTE_REGISTRY.filter(
      (r) => paths.includes(r.path) && r.allowedRoles.includes(role)
    );
    if (routes.length > 0) {
      return { status: "ambiguous", suggestions: routes };
    }
  }
  return null;
}

const AMBIGUOUS_REPLIES = [
  "lau siape mpruy?",
  "waduh, ketik yang jelas dong mau ke halaman mana 😅",
  "bentar, itu bahasa planet mana ya? coba ketik nama menunya.",
  "hmm, kurang paham nih. Coba ketik misalnya 'aset ti' atau 'nota dinas'.",
];

export function getRandomAmbiguousReply(): string {
  return AMBIGUOUS_REPLIES[Math.floor(Math.random() * AMBIGUOUS_REPLIES.length)];
}

export function matchSmallTalk(queryNorm: string): NavMatchResult | null {
  // Hitung kata mentah, bukan token hasil stopword-filter: "halo buka nota
  // dinas" adalah 4 kata (tidak boleh tertelan sebagai sapaan), meski
  // tokenize() membuang "halo"/"buka" sehingga tersisa 2 token.
  const wordCount = queryNorm.trim().split(/\s+/).filter(Boolean).length;
  if (wordCount > 2) return null;

  if (/^(halo|hai|hello|hi|assalamualaikum|permisi|pagi|siang|sore|malam)\b/.test(queryNorm)) {
    return { status: "chat", reply: "Halo! Ada yang bisa saya bantu? Ketik saja nama halaman atau form yang ingin Anda buka.", suggestions: [], terminalReply: true };
  }
  if (/apa kabar|gimana kabar/.test(queryNorm)) {
    return { status: "chat", reply: "Kabar baik! Saya selalu siap bantu mengarahkan Anda ke halaman atau form di Aptika Tools.", suggestions: [], terminalReply: true };
  }
  if (/siapa kamu|kamu siapa|tentang bot/.test(queryNorm)) {
    return { status: "chat", reply: "Saya Asisten Navigasi Aptika. Saya bisa membantu Anda melompat ke halaman tujuan atau langsung membuka form input data.", suggestions: [], terminalReply: true };
  }
  if (/^(makasih|terima kasih|thanks|thank you|nuhun)/.test(queryNorm)) {
    return { status: "chat", reply: "Sama-sama! Kabari lagi ya kalau butuh pindah ke halaman lain.", suggestions: [], terminalReply: true };
  }
  if (/^(bantuan|help|tolong|cara pakai)/.test(queryNorm)) {
    return { status: "chat", reply: "Cukup ketik tujuan Anda. Contoh: pindah halaman ('nota dinas', 'tambah aset'), isi form langsung ('tambah daftar penyedia'), atau tanya data ('berapa total aset ti?').", suggestions: [], terminalReply: true };
  }
  if (/^(oke|ok|siap|sip|mantap|bagus)$/.test(queryNorm)) {
    return { status: "chat", reply: "Siap! Silakan ketik halaman berikutnya jika masih ada yang ingin dibuka.", suggestions: [], terminalReply: true };
  }
  return null;
}
