import { NAV_KEYWORDS } from "./keywords";
import type { NavRouteItem } from "./route-types";
import { normalizeText, similarity, tokenize } from "./text-utils";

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

export function scoreRoute(queryNorm: string, queryTokens: string[], route: NavRouteItem): number {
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

/** Penyesuaian skor intent tambah untuk route create, dipakai matcher & kandidat. */
export function applyCreateRouteAdjustment(
  score: number,
  route: NavRouteItem,
  hasAddIntent: boolean
): number {
  const isCreateRoute = /\/(tambah|input|create)(\?|$)|action=create/.test(route.path);
  if (hasAddIntent && isCreateRoute && score >= 0.65) return score + 0.1;
  if (!hasAddIntent && isCreateRoute) return score - 0.15;
  return score;
}
