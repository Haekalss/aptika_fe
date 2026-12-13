import { detectShortFormKey } from "../forms/form-handlers";
import { isGreetingOrCasualQuery, isOffTopicForNavBot } from "../llm/guardrails";
import {
  getNavRouteId,
  NAV_AUTO_NAVIGATE_MIN_SCORE,
  NAV_ROUTE_REGISTRY,
  NavAction,
  NavRouteItem,
  UserRole,
} from "./route-registry";
import { applyCreateRouteAdjustment, scoreRoute } from "./route-scoring";
import {
  isGibberishOrAmbiguous,
  normalizeText,
  tokenize,
} from "./text-utils";
import {
  getRandomAmbiguousReply,
  matchDynamicRoute,
  matchSmallTalk,
  matchSmkiGroup,
} from "./dynamic-matcher";

export { isGibberishOrAmbiguous };
export { getNavRouteCandidates } from "./matcher-candidates";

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
  /** Keputusan terstruktur untuk client: navigasi langsung, buka form, tampilkan saran, atau chat. */
  action?: NavAction;
  /** Identifier route tujuan (dari registry), untuk divalidasi ulang di client/server. */
  routeId?: string;
  /** Skor matcher 0–1 bila tersedia. */
  confidence?: number;
  /** Bila true, client harus menampilkan saran (tombol) dan tidak auto-navigate. */
  needsConfirmation?: boolean;
  /**
   * Balasan deterministik final (mis. smalltalk sapaan): jangan dieskalasi
   * ke usulan navigasi LLM/semantik — tampilkan reply apa adanya.
   */
  terminalReply?: boolean;
}

/**
 * Classifier pertanyaan tunggal (Fase 5): dipakai matcher, gerbang
 * eskalasi suggestion, dan alert detector agar tidak ada definisi
 * "pertanyaan" yang berbeda antar-layer. Kata tanya/bertanya termasuk —
 * query seperti "aku hanya bertanya soal aset" adalah pertanyaan, bukan
 * intent navigasi, meski tidak memuat kata "berapa".
 */
export function isQuestionLikeQuery(query: string): boolean {
  const queryNorm = normalizeText(query);
  return /(\?|\b(ada berapa|berapa|apa itu|apa saja|menu apa|fitur apa|jelaskan|fungsi|kegunaan|tentang|gimana cara|cara pakai|list menu|tampilkan data|cari data|rekap|statistik|status data|bertanya|tanya)\b)/i.test(
    queryNorm
  );
}

const EXPLICIT_ACTION_PATTERN =
  /\b(buka|membuka|pergi|arahkan|tambah|buat|create|add|input|isi|catat|daftarkan|bikin)\b/i;

/**
 * Gerbang tunggal eskalasi ke suggestion LLM/semantik (WS3).
 * Hasil terminal, gibberish, off-topic, pertanyaan data, dan sapaan murni
 * tidak boleh pernah dieskalasi menjadi usulan navigasi.
 */
export function canEscalateToSuggestion(
  result: Pick<NavMatchResult, "terminalReply">,
  query: string
): boolean {
  if (result.terminalReply) return false;
  if (isGibberishOrAmbiguous(query)) return false;
  if (isOffTopicForNavBot(query)) return false;
  if (isQuestionLikeQuery(query)) return false;

  const tokenCount = query.trim().split(/\s+/).filter(Boolean).length;
  if (tokenCount <= 3 && isGreetingOrCasualQuery(query) && !EXPLICIT_ACTION_PATTERN.test(query)) {
    return false;
  }
  return true;
}

export function matchNavigationIntent(query: string, role: UserRole): NavMatchResult {
  const queryNorm = normalizeText(query);
  if (!queryNorm) return { status: "not_found", suggestions: [] };

  if (isGibberishOrAmbiguous(queryNorm)) {
    return { status: "chat", reply: getRandomAmbiguousReply(), suggestions: [] };
  }

  const queryTokens = tokenize(query);
  const hasExplicitAction = /\b(buka|membuka|pergi|arahkan|tambah|buat|create|add|input|isi|catat|daftarkan|bikin)\b/i.test(
    queryNorm
  );
  const isQuestionQuery = isQuestionLikeQuery(queryNorm) && !hasExplicitAction;

  if (isQuestionQuery) return { status: "chat", suggestions: [] };

  const smallTalk = matchSmallTalk(queryNorm);
  if (smallTalk) return smallTalk;

  const dynamicMatch = matchDynamicRoute(queryNorm, role);
  if (dynamicMatch) return dynamicMatch;

  const groupMatch = matchSmkiGroup(queryNorm, role);
  if (groupMatch) return groupMatch;

  const allowedRoutes = NAV_ROUTE_REGISTRY.filter((r) => r.allowedRoles.includes(role));
  const hasAddIntent = /\b(tambah|buat|create|add|input|isi|catat|daftarkan|bikin)\b/i.test(query);

  const scored: NavMatchCandidate[] = allowedRoutes
    .map((route) => ({
      route,
      score: applyCreateRouteAdjustment(scoreRoute(queryNorm, queryTokens, route), route, hasAddIntent),
    }))
    .filter((item) => item.score >= 0.72)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return { status: "chat", reply: getRandomAmbiguousReply(), suggestions: [] };
  }

  const topRoute = scored[0].route;
  const confidence = scored[0].score;
  const routeId = getNavRouteId(topRoute);
  const shortFormKey = detectShortFormKey(topRoute.path, query);
  if (shortFormKey) {
    return {
      status: "short_form",
      target: topRoute,
      shortFormKey,
      suggestions: [],
      action: "open_form",
      routeId,
      confidence,
      needsConfirmation: false,
    };
  }

  const needsConfirmation = confidence < NAV_AUTO_NAVIGATE_MIN_SCORE;
  return {
    status: "matched",
    target: topRoute,
    suggestions: needsConfirmation ? [topRoute] : [],
    action: needsConfirmation ? "suggest" : "navigate",
    routeId,
    confidence,
    needsConfirmation,
  };
}

