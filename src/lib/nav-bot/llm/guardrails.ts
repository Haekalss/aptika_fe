/**
 * Guardrail topik NavBot (Fase 6) — modul murni tanpa dependensi LLM/SDK
 * agar bisa diuji deterministik lewat dataset evaluasi.
 *
 * Urutan keputusan:
 * 1. Matematika murni selalu di luar topik.
 * 2. Sapaan/casual selalu boleh.
 * 3. Ada konteks Aptika -> boleh (LLM + tool tetap dibatasi system prompt).
 * 4. Kata kategori umum di luar Aptika -> ditolak.
 * 5. Default ditolak.
 *
 * Daftar nama orang/jabatan spesifik (tokoh publik, pejabat) sengaja
 * TIDAK dipelihara di sini: nama-nama itu mudah basi dan menimbulkan
 * false-positive. Penolakan topik di luar kategori Aptika cukup ditangani
 * oleh default poin 5 + system prompt LLM.
 */

const GREETING_OR_CASUAL_PATTERN =
  /^(halo|hai|hello|hi|assalamualaikum|permisi|pagi|siang|sore|malam|apa kabar|gimana kabar|makasih|terima kasih|thanks|thank you|nuhun|oke|ok|siap|sip|mantap|siapa kamu|kamu siapa|bantuan|help|tolong|cara pakai|hehe|haha|wkwk|lucu|bercanda|canda)\b/i;

const APTIKA_CONTEXT_PATTERN =
  /\b(aptika|smki|aset|rfc|perubahan|surat|nodin|nota dinas|spd|sppd|iki|magang|tugas|kanban|wa\s*bot|whatsapp|master|profil|dashboard|admin|user|bidang|penyedia|vendor|rekaman|byod|perangkat|insiden|audit|drp|kepatuhan|cctv|hardening|kriptografi|kerentanan|pentest|notulen|backup|restore|risiko|risk|kompetensi|software|hak akses|akses|menu|halaman|form|tambah|buat|input|cari|data|berapa|total|jumlah|status|rekap|statistik|daftar|list|terbaru)\b/i;

function containsPureMathExpression(query: string): boolean {
  const isDigit = (character: string | undefined) =>
    character !== undefined && character >= "0" && character <= "9";
  const isOperator = (character: string | undefined) =>
    character !== undefined && "+-*/×÷^=".includes(character);

  let index = 0;
  while (index < query.length) {
    if (!isDigit(query[index])) {
      index += 1;
      continue;
    }

    while (isDigit(query[index])) index += 1;
    while (query[index] !== undefined && /\s/.test(query[index])) index += 1;
    if (!isOperator(query[index])) continue;

    index += 1;
    while (query[index] !== undefined && /\s/.test(query[index])) index += 1;
    if (isDigit(query[index])) return true;
  }

  return false;
}

const GENERAL_OFFTOPIC_PATTERN =
  /\b(politik|pemilu|ibukota|resep|masak|cuaca|ramalan|zodiak|puisi|pantun|cerpen|lirik|chord|film|bola|skor|bitcoin|saham|translate|terjemahkan|coding|buatkan kode|python|javascript)\b/i;

/** Sapaan/casual ringan (regex GREETING_OR_CASUAL_PATTERN). */
export function isGreetingOrCasualQuery(query: string): boolean {
  return GREETING_OR_CASUAL_PATTERN.test(query.trim());
}

export function isOffTopicForNavBot(query: string): boolean {
  const q = query.trim();
  if (!q) return true;
  if (containsPureMathExpression(q)) return true;
  if (GREETING_OR_CASUAL_PATTERN.test(q)) return false;
  if (APTIKA_CONTEXT_PATTERN.test(q)) return false;
  if (GENERAL_OFFTOPIC_PATTERN.test(q)) return true;
  return true;
}

export const OFF_TOPIC_REPLY =
  "Maaf, saya hanya melayani sapaan ringan serta navigasi & data Aptika Tools. Silakan ketik menu atau pertanyaan data yang ingin dicek.";
