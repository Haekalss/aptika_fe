import { detectShortFormKey } from "../forms/form-handlers";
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
}

/** Query berbentuk pertanyaan/permintaan data — dijawab chat, bukan navigasi. */
export function isQuestionLikeQuery(query: string): boolean {
  const queryNorm = normalizeText(query);
  return /(\?|\b(ada berapa|berapa|apa itu|apa saja|menu apa|fitur apa|jelaskan|fungsi|kegunaan|tentang|gimana cara|cara pakai|list menu|tampilkan data|cari data|rekap|statistik|status data)\b)/i.test(
    queryNorm
  );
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
  const isQuestionQuery =
    /\?|\b(apa itu|apa saja|ada berapa|berapa|menu apa|fitur apa|jelaskan|fungsi|kegunaan|tentang|gimana cara|list menu|bertanya|tanya)\b/i.test(
      queryNorm
    ) && !hasExplicitAction;

  if (isQuestionQuery) return { status: "chat", suggestions: [] };

  const smallTalk = matchSmallTalk(queryNorm, queryTokens.length);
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

