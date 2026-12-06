const STOPWORDS = new Set([
  "mau", "ingin", "ke", "halaman", "page", "menu", "buka", "membuka",
  "pergi", "cari", "tolong", "arahkan", "di", "yang", "untuk", "dan",
  "atau", "saya", "aku", "hai", "halo", "hi", "dong", "ya", "nih",
  "lihat", "tampilkan", "tunjukin", "bantuin", "mohon", "gimana", "caranya",
]);

export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s/-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(text: string): string[] {
  return normalizeText(text)
    .split(" ")
    .filter((t) => t.length > 0 && !STOPWORDS.has(t));
}

export function levenshtein(a: string, b: string): number {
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

export function similarity(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - levenshtein(a, b) / maxLen;
}

export function isGibberishOrAmbiguous(queryNorm: string): boolean {
  const cleaned = queryNorm.trim();
  if (!cleaned) return true;
  if (/^(tes|test|testing|asdf|qwer|zxcv|apaan|gabut|bingung|hmm+|coba|cek)$/i.test(cleaned)) {
    return true;
  }
  if (/(.)\1{2,}/i.test(cleaned)) {
    return true;
  }
  if (/[bcdfghjklmnpqrstvwxyz]{4,}/i.test(cleaned)) {
    return true;
  }
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (
    words.length >= 2 &&
    words.every((w) => w.length >= 5 && !/[aiueo]{2,}/i.test(w) && /[bcdfghjklmnpqrstvwxyz]{3,}/i.test(w))
  ) {
    return true;
  }
  return false;
}
