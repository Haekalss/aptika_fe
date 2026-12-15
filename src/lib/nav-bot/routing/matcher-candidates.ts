import type { NavMatchCandidate } from "./matcher";
import { NAV_ROUTE_REGISTRY, UserRole } from "./route-registry";
import { applyCreateRouteAdjustment, scoreRoute } from "./route-scoring";
import { normalizeText, tokenize } from "./text-utils";

/**
 * Kandidat route teratas untuk query tertentu, meskipun di bawah ambang
 * auto-match. Dipakai sebagai bahan pertimbangan usulan navigasi LLM —
 * kandidat tetap harus melewati validasi registry + role.
 */
export function getNavRouteCandidates(
  query: string,
  role: UserRole,
  limit = 10
): NavMatchCandidate[] {
  const queryNorm = normalizeText(query);
  if (!queryNorm) return [];

  const queryTokens = tokenize(query);
  const hasAddIntent = /\b(tambah|buat|create|add|input|isi|catat|daftarkan|bikin)\b/i.test(queryNorm);

  return NAV_ROUTE_REGISTRY.filter((r) => r.allowedRoles.includes(role))
    .map((route) => ({
      route,
      score: applyCreateRouteAdjustment(scoreRoute(queryNorm, queryTokens, route), route, hasAddIntent),
    }))
    .filter((item) => item.score >= 0.35)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
