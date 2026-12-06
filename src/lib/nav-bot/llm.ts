import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText, stepCountIs, streamText, tool } from "ai";
import { z } from "zod";
import { NAV_ROUTE_REGISTRY } from "./route-registry";

const PRIMARY_MODEL = process.env.NAVBOT_MODEL?.trim() || "gemini-3.5-flash-lite";
const FALLBACK_MODELS = [
  PRIMARY_MODEL,
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
].filter((m, idx, arr) => Boolean(m) && arr.indexOf(m) === idx);

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

const GREETING_OR_CASUAL_PATTERN =
  /^(halo|hai|hello|hi|assalamualaikum|permisi|pagi|siang|sore|malam|apa kabar|gimana kabar|makasih|terima kasih|thanks|thank you|nuhun|oke|ok|siap|sip|mantap|siapa kamu|kamu siapa|bantuan|help|tolong|cara pakai|hehe|haha|wkwk|lucu|bercanda|canda)\b/i;

const APTIKA_CONTEXT_PATTERN =
  /\b(aptika|smki|aset|rfc|perubahan|surat|nodin|nota dinas|spd|sppd|iki|magang|tugas|kanban|wa\s*bot|whatsapp|master|profil|dashboard|admin|user|bidang|penyedia|vendor|rekaman|byod|perangkat|insiden|audit|drp|kepatuhan|cctv|hardening|kriptografi|kerentanan|pentest|notulen|backup|restore|risiko|risk|kompetensi|software|hak akses|akses|menu|halaman|form|tambah|buat|input|cari|data|berapa|total|jumlah|status|rekap|statistik|daftar|list|terbaru)\b/i;

const MATH_OR_OFFTOPIC_PATTERN =
  /(\d+\s*[+\-*/×÷^=]\s*\d+)|(\b(berapa hasil|hitung|jumlahkan|kurangkan|kalikan|bagikan|presiden|prabowo|jokowi|menteri|gubernur|politik|pemilu|pensiun|pensi|ibukota|resep|masak|cuaca|ramalan|zodiak|puisi|pantun|cerpen|lirik|chord|film|bola|skor|harga|bitcoin|saham|translate|terjemahkan|coding|buatkan kode|python|javascript)\b)/i;

export function isOffTopicForNavBot(query: string): boolean {
  const q = query.trim();
  if (!q) return true;
  if (MATH_OR_OFFTOPIC_PATTERN.test(q)) return true;
  if (GREETING_OR_CASUAL_PATTERN.test(q)) return false;
  if (APTIKA_CONTEXT_PATTERN.test(q)) return false;
  return true;
}

export const OFF_TOPIC_REPLY =
  "Maaf, saya hanya melayani sapaan ringan serta navigasi & data Aptika Tools. Silakan ketik menu atau pertanyaan data yang ingin dicek.";

const SYSTEM_PROMPT = `Kamu adalah Asisten Navigasi Aptika (Aptika Tools Diskominfo Jabar).
ATURAN KETAT:
1. Kamu boleh merespons:
   a) Sapaan hangat atau bercandaan ringan (balas santai, ramah, dan singkat).
   b) Pertanyaan seputar modul, daftar menu, fungsi fitur (seperti SMKI = Sistem Manajemen Keamanan Informasi, RFC/Perubahan IT, Administrasi Surat, SPD, IKI Report, Aset TI, Magang, Tugas Digital, WA Bot, Data Master), maupun data database di Aptika Tools.
2. Jika pengguna menanyakan jumlah/daftar menu di suatu modul (misal "ada berapa menu di modul smki?"), WAJIB panggil tool getAppMenuCatalog terlebih dahulu.
3. Jika pengguna menanyakan jumlah, statistik, atau status data di database, WAJIB panggil tool getAppDataSummary atau searchAppData terlebih dahulu.
4. DILARANG mengarang angka, jumlah, nama menu, atau status data. Hanya sebutkan fakta dari hasil tool.
5. DILARANG menjawab topik di luar Aptika Tools seperti politik/tokoh publik (misal "prabowo kapan pensi"), matematika ("1+1"), berita, cuaca, resep, atau coding umum. Tolak singkat 1 kalimat.
6. GAYA JAWABAN: Jawab SANGAT SINGKAT dan PADAT (maksimal 1-2 kalimat) agar pengguna nyaman membaca, KECUALI saat menyampaikan info penting seperti daftar menu atau rincian data hasil database.
7. FORMAT TEKS: Jangan gunakan format markdown seperti **teks**, *teks*, atau backtick; tulis teks polos saja.`;

function getGeminiModel(modelName = PRIMARY_MODEL) {
  const apiKey = process.env.NAVBOT_KEY?.trim();
  if (!apiKey) return null;

  const google = createGoogleGenerativeAI({
    apiKey,
  });

  return google(modelName);
}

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

function findMenuContextHint(query: string, role: "user" | "admin"): string {
  const q = query.toLowerCase();
  const matches = NAV_ROUTE_REGISTRY.filter(
    (r) =>
      r.allowedRoles.includes(role) &&
      !/\/(tambah|input|create)(\?|$)|action=create/.test(r.path) &&
      (q.includes(r.title.toLowerCase()) ||
        r.keywords.some((k) => k.length >= 3 && q.includes(k.toLowerCase())))
  ).slice(0, 3);

  if (matches.length === 0) return "";
  const lines = matches.map((m) => `- ${m.title} (${m.category}): ${m.description}`);
  return `\nKonteks menu terkait:\n${lines.join("\n")}`;
}

export function streamNavBotReply(
  query: string,
  role: "user" | "admin",
  authHeader?: string
) {
  const model = getGeminiModel(PRIMARY_MODEL);
  if (!model) return null;

  const menuHint = findMenuContextHint(query, role);

  return streamText({
    model,
    system: SYSTEM_PROMPT,
    prompt: `[Role: ${role}] ${query}${menuHint}`,
    tools: {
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
          const grouped: Record<string, Array<{ title: string; description: string }>> = {};
          for (const item of filtered) {
            if (!grouped[item.category]) grouped[item.category] = [];
            grouped[item.category].push({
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
          "Ambil ringkasan jumlah total data per modul dan 5 data terbaru (Rekaman SMKI & RFC Perubahan IT) dari database.",
        inputSchema: z.object({}),
        execute: async () => fetchBackendJson("/nav-bot/summary", authHeader),
      }),
      searchAppData: tool({
        description:
          "Cari data spesifik di database (daftar rekaman, daftar penyedia, RFC perubahan IT, aset TI) berdasarkan kata kunci.",
        inputSchema: z.object({
          q: z.string().describe("Kata kunci pencarian data, kode RFC, atau nama"),
        }),
        execute: async ({ q }) =>
          fetchBackendJson(`/nav-bot/search?q=${encodeURIComponent(q)}`, authHeader),
      }),
    },
    stopWhen: stepCountIs(3),
    maxOutputTokens: 220,
    temperature: 0.5,
    abortSignal: AbortSignal.timeout(20000),
    onError: ({ error }) => {
      console.error("[nav-bot] Gemini stream error:", error);
    },
  });
}

export async function generateNavSuccessReply(title: string): Promise<string | null> {
  for (const modelName of FALLBACK_MODELS) {
    const model = getGeminiModel(modelName);
    if (!model) return null;

    try {
      const { text } = await generateText({
        model,
        system:
          "Kamu Asisten Navigasi Aptika yang ramah dan santai. Buat 1 kalimat sangat singkat (maksimal 10 kata) dalam Bahasa Indonesia untuk mengantar pengguna ke halaman tujuan. Jangan pakai tanda kutip.",
        prompt: `Antar ke halaman: ${title}`,
        maxOutputTokens: 50,
        temperature: 0.85,
        abortSignal: AbortSignal.timeout(6000),
      });
      const trimmed = text.trim();
      if (trimmed) return trimmed;
    } catch (error) {
      console.error(`[nav-bot] Gemini ${modelName} gagal:`, error);
      // Coba model cadangan berikutnya
    }
  }
  return null;
}
