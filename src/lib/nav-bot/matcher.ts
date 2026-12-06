import { NAV_KEYWORDS } from "./keywords";
import { detectShortFormKey } from "./form-handlers";
import { NAV_ROUTE_REGISTRY, NavRouteItem, UserRole } from "./route-registry";
import {
  isGibberishOrAmbiguous,
  normalizeText,
  similarity,
  tokenize,
} from "./text-utils";
import {
  getRandomAmbiguousReply,
  matchDynamicRoute,
  matchSmallTalk,
  matchSmkiGroup,
} from "./dynamic-matcher";

export { isGibberishOrAmbiguous };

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

function computeBestTokenSimilarity(qt: string, targetTokens: Set<string>): number {
  if (targetTokens.has(qt)) return 1;

  let bestTokenSim = 0;
  for (const tt of targetTokens) {
    if (tt.includes(qt) && qt.length >= 4 && qt.length / tt.length >= 0.75) {
      bestTokenSim = Math.max(bestTokenSim, 0.8);
      continue;
    }
    const sim = similarity(qt, tt);
    if (sim >= 0.8) bestTokenSim = Math.max(bestTokenSim, sim);
  }
  return bestTokenSim;
}

function computeTokenScore(queryTokens: string[], routeTitle: string, allKeywords: string[]): number {
  if (queryTokens.length === 0) return 0;

  const targetTokens = new Set([
    ...tokenize(routeTitle),
    ...allKeywords.flatMap((k) => tokenize(k)),
  ]);

  let tokenHits = 0;
  for (const qt of queryTokens) {
    tokenHits += computeBestTokenSimilarity(qt, targetTokens);
  }
  return (tokenHits / queryTokens.length) * 0.9;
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

  return Math.max(bestScore, computeTokenScore(queryTokens, route.title, allKeywords));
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
    .map((route) => {
      let score = scoreRoute(queryNorm, queryTokens, route);
      const isCreateRoute = /\/(tambah|input|create)(\?|$)|action=create/.test(route.path);
      if (hasAddIntent && isCreateRoute && score >= 0.65) score += 0.1;
      else if (!hasAddIntent && isCreateRoute) score -= 0.15;
      return { route, score };
    })
    .filter((item) => item.score >= 0.72)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return { status: "chat", reply: getRandomAmbiguousReply(), suggestions: [] };
  }

  const topRoute = scored[0].route;
  const shortFormKey = detectShortFormKey(topRoute.path, query);
  if (shortFormKey) {
    return { status: "short_form", target: topRoute, shortFormKey, suggestions: [] };
  }

  return { status: "matched", target: topRoute, suggestions: [] };
}
