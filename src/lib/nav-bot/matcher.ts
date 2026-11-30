import { NAV_KEYWORDS } from "./keywords";
import { detectShortFormKey } from "./form-handlers";
import { NAV_ROUTE_REGISTRY, NavRouteItem, UserRole } from "./route-registry";

export interface NavMatchCandidate {
  route: NavRouteItem;
  score: number;
}

export interface NavMatchResult {
  status: "matched" | "short_form" | "ambiguous" | "chat" | "not_found";
  target?: NavRouteItem;
  shortFormKey?: string;
  reply?: string;
  suggestions: NavRouteItem[];
}

const STOPWORDS = new Set([
  "mau",
  "ingin",
  "ke",
  "halaman",
  "page",
  "menu",
  "buka",
  "membuka",
  "pergi",
  "cari",
  "tolong",
  "arahkan",
  "di",
  "yang",
  "untuk",
  "dan",
  "atau",
  "saya",
  "aku",
  "hai",
  "halo",
  "hi",
  "dong",
  "ya",
  "nih",
  "bikin",
  "gimana",
  "caranya",
]);

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s/-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(text: string): string[] {
  return normalizeText(text)
    .split(" ")
    .filter((t) => t.length > 0 && !STOPWORDS.has(t));
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

function similarity(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - levenshtein(a, b) / maxLen;
}

function scoreRoute(queryNorm: string, queryTokens: string[], route: NavRouteItem): number {
  const titleNorm = normalizeText(route.title);
  const pathNorm = normalizeText(route.path);

  if (queryNorm === titleNorm || queryNorm === pathNorm) return 1.0;

  let bestScore = 0;

  const allKeywords = [...route.keywords, ...(NAV_KEYWORDS[route.path] ?? [])];

  for (const kw of allKeywords) {
    const kwNorm = normalizeText(kw);
    if (queryNorm === kwNorm) return 0.98;
    if (queryNorm.includes(kwNorm) && kwNorm.length >= 4) {
      const lengthBonus = Math.min(kwNorm.length, 30) * 0.002;
      bestScore = Math.max(bestScore, 0.9 + lengthBonus);
    } else if (kwNorm.includes(queryNorm) && queryNorm.length >= 4) {
      bestScore = Math.max(bestScore, 0.84);
    }
    bestScore = Math.max(bestScore, similarity(queryNorm, kwNorm) * 0.85);
  }

  if (queryTokens.length > 0) {
    const targetTokens = new Set([
      ...tokenize(route.title),
      ...allKeywords.flatMap((k) => tokenize(k)),
    ]);

    let tokenHits = 0;
    for (const qt of queryTokens) {
      let bestTokenSim = 0;
      for (const tt of targetTokens) {
        if (qt === tt) {
          bestTokenSim = 1;
          break;
        }
        if (tt.includes(qt) && qt.length >= 4 && qt.length / tt.length >= 0.75) {
          bestTokenSim = Math.max(bestTokenSim, 0.8);
        } else {
          const sim = similarity(qt, tt);
          if (sim >= 0.8) bestTokenSim = Math.max(bestTokenSim, sim);
        }
      }
      tokenHits += bestTokenSim;
    }

    const tokenScore = (tokenHits / queryTokens.length) * 0.9;
    bestScore = Math.max(bestScore, tokenScore);
  }

  return bestScore;
}

function matchDynamicRoute(queryNorm: string, role: UserRole): NavMatchResult | null {
  // 1. Tiket / RFC: "rfc 123", "tiket rfc-001", "pengerjaan rfc 123", "admin rfc 123"
  const rfcMatch = queryNorm.match(/\b(?:tiket|ticket|rfc|pengerjaan)\s+(?:rfc[-\s]?)?([a-z0-9-]+)\b/i);
  if (rfcMatch && rfcMatch[1]) {
    const rfcCode = rfcMatch[1].toUpperCase();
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
        path: `/form-perubahan-it/ticket/${rfcCode}`,
        title: `Tiket RFC ${rfcCode}`,
        description: `Detail tiket perubahan IT ${rfcCode}`,
        category: "Perubahan IT",
        allowedRoles: ["user", "admin"],
        keywords: [],
      },
      suggestions: [],
    };
  }

  // 2. SPD dengan ID: "edit spd 45", "print spd 45", "summary spd 45"
  const spdMatch = queryNorm.match(/\b(edit|print|cetak|summary)\s+spd\s+(\d+)\b/i);
  if (spdMatch && spdMatch[2]) {
    const action = spdMatch[1] === "cetak" ? "print" : spdMatch[1];
    const id = spdMatch[2];
    return {
      status: "matched",
      target: {
        path: `/spd/${action}/${id}`,
        title: `${action.toUpperCase()} SPD #${id}`,
        description: `Halaman ${action} SPD nomor ${id}`,
        category: "SPD",
        allowedRoles: ["user", "admin"],
        keywords: [],
      },
      suggestions: [],
    };
  }

  // 3. Board Tugas Digital: "board 12"
  const boardMatch = queryNorm.match(/\bboard\s+(\d+)\b/i);
  if (boardMatch && boardMatch[1]) {
    const id = boardMatch[1];
    return {
      status: "matched",
      target: {
        path: `/manajementugasdigital/board/${id}`,
        title: `Board Tugas #${id}`,
        description: `Papan manajemen tugas digital #${id}`,
        category: "Tugas & Proyek",
        allowedRoles: ["user", "admin"],
        keywords: [],
      },
      suggestions: [],
    };
  }

  return null;
}

const SMKI_GROUP_ALIASES: Record<string, string[]> = {
  "Aset & Inventarisasi": [
    "/smki/aset-informasi",
    "/smki/aset-sistem-informasi",
    "/smki/daftar-aset-sdm",
    "/smki/daftar-aset-ti",
    "/smki/formulir-daftar-aset-virtualisasi",
    "/smki/daftar-penyedia",
    "/smki/daftar-rekaman",
    "/smki/evaluasi-penyedia",
    "/smki/removable-media",
    "/smki/software-standar",
  ],
  "Kontrol Akses": [
    "/smki/hak-akses-fisik",
    "/smki/hak-akses-ti",
    "/smki/perangkat-pribadi",
    "/smki/review-hak-akses",
    "/smki/screening-karyawan",
    "/smki/user-access-matrix",
  ],
  "Audit & Kepatuhan": [
    "/smki/evaluasi-drp",
    "/smki/evaluasi-kepatuhan",
    "/smki/laporan-audit",
    "/smki/laporan-audit-tahunan",
    "/smki/rencana-audit",
    "/smki/tindakan-perbaikan",
  ],
  "Operasional & Keamanan": [
    "/smki/backup-restore",
    "/smki/capacity-planning",
    "/smki/formulir-hardening",
    "/smki/pelaporan-insiden",
    "/smki/pemantauan-konfigurasi",
    "/smki/review-log",
    "/smki/risk-register",
  ],
};

function matchSmkiGroup(queryNorm: string, role: UserRole): NavMatchResult | null {
  for (const [groupName, paths] of Object.entries(SMKI_GROUP_ALIASES)) {
    const groupNorm = normalizeText(groupName);
    if (
      queryNorm === groupNorm ||
      queryNorm.includes(groupNorm) ||
      (groupNorm.includes(queryNorm) && queryNorm.length >= 5)
    ) {
      const routes = NAV_ROUTE_REGISTRY.filter(
        (r) => paths.includes(r.path) && r.allowedRoles.includes(role)
      );
      if (routes.length > 0) {
        return {
          status: "ambiguous",
          suggestions: routes,
        };
      }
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

function getRandomAmbiguousReply(): string {
  return AMBIGUOUS_REPLIES[Math.floor(Math.random() * AMBIGUOUS_REPLIES.length)];
}

function isGibberishOrAmbiguous(queryNorm: string): boolean {
  if (/^(tes|test|testing|asdf|qwer|zxcv|wkwk|haha|hehe|apaan|gabut|bingung|hmm+|coba|cek)$/i.test(queryNorm)) {
    return true;
  }
  // Huruf sama berulang 3x+ (misal "aaa", "wkwwkw")
  if (/(.)\1{2,}/i.test(queryNorm)) {
    return true;
  }
  // Kata acak dengan 4+ konsonan berturut-turut (misal "kdwakdoa")
  if (/[bcdfghjklmnpqrstvwxyz]{4,}/i.test(queryNorm)) {
    return true;
  }
  return false;
}

function matchSmallTalk(queryNorm: string, tokenCount: number): NavMatchResult | null {
  // Jika kalimat panjang (> 3 kata inti), kemungkinan user sedang meminta navigasi, bukan sekadar menyapa
  if (tokenCount > 2) return null;

  if (/^(halo|hai|hello|hi|assalamualaikum|permisi|pagi|siang|sore|malam)\b/.test(queryNorm)) {
    return {
      status: "chat",
      reply: "Halo! Ada yang bisa saya bantu? Ketik saja nama halaman atau form yang ingin Anda buka.",
      suggestions: [],
    };
  }
  if (/apa kabar|gimana kabar/.test(queryNorm)) {
    return {
      status: "chat",
      reply: "Kabar baik! Saya selalu siap bantu mengarahkan Anda ke halaman atau form di Aptika Tools.",
      suggestions: [],
    };
  }
  if (/siapa kamu|kamu siapa|tentang bot/.test(queryNorm)) {
    return {
      status: "chat",
      reply: "Saya Asisten Navigasi Aptika. Saya bisa membantu Anda melompat ke halaman tujuan atau langsung membuka form input data.",
      suggestions: [],
    };
  }
  if (/^(makasih|terima kasih|thanks|thank you|nuhun)/.test(queryNorm)) {
    return {
      status: "chat",
      reply: "Sama-sama! Kabari lagi ya kalau butuh pindah ke halaman lain.",
      suggestions: [],
    };
  }
  if (/^(bantuan|help|tolong|cara pakai)/.test(queryNorm)) {
    return {
      status: "chat",
      reply: "Cukup ketik tujuan Anda, misalnya: 'tambah aset', 'lapor insiden', 'nota dinas', atau 'buat spd'.",
      suggestions: [],
    };
  }
  if (/^(oke|ok|siap|sip|mantap|bagus)$/.test(queryNorm)) {
    return {
      status: "chat",
      reply: "Siap! Silakan ketik halaman berikutnya jika masih ada yang ingin dibuka.",
      suggestions: [],
    };
  }
  return null;
}

export function matchNavigationIntent(query: string, role: UserRole): NavMatchResult {
  const queryNorm = normalizeText(query);
  if (!queryNorm) {
    return { status: "not_found", suggestions: [] };
  }

  if (isGibberishOrAmbiguous(queryNorm)) {
    return {
      status: "chat",
      reply: getRandomAmbiguousReply(),
      suggestions: [],
    };
  }

  const queryTokens = tokenize(query);
  const smallTalk = matchSmallTalk(queryNorm, queryTokens.length);
  if (smallTalk) {
    return smallTalk;
  }

  const dynamicMatch = matchDynamicRoute(queryNorm, role);
  if (dynamicMatch) {
    return dynamicMatch;
  }

  const groupMatch = matchSmkiGroup(queryNorm, role);
  if (groupMatch) {
    return groupMatch;
  }

  const allowedRoutes = NAV_ROUTE_REGISTRY.filter((r) => r.allowedRoles.includes(role));
  const hasAddIntent = /\b(tambah|buat|create|add|input|isi|catat|daftarkan|bikin)\b/i.test(query);

  const scored: NavMatchCandidate[] = allowedRoutes
    .map((route) => {
      let score = scoreRoute(queryNorm, queryTokens, route);
      const isCreateRoute = /\/(tambah|input|create)(\?|$)|action=create/.test(route.path);
      if (hasAddIntent && isCreateRoute && score >= 0.65) {
        score += 0.1;
      } else if (!hasAddIntent && isCreateRoute) {
        score -= 0.15;
      }
      return { route, score };
    })
    .filter((item) => item.score >= 0.72)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return {
      status: "chat",
      reply: getRandomAmbiguousReply(),
      suggestions: [],
    };
  }

  const topRoute = scored[0].route;
  const shortFormKey = detectShortFormKey(topRoute.path, query);
  if (shortFormKey) {
    return {
      status: "short_form",
      target: topRoute,
      shortFormKey,
      suggestions: [],
    };
  }

  return {
    status: "matched",
    target: topRoute,
    suggestions: [],
  };
}
