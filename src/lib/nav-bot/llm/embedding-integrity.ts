import { createHash } from "node:crypto";
import { getNavRouteId, type NavRouteItem } from "../routing/route-registry";

/** Teks kanonik satu rute yang di-embed (dipakai generator & runtime). */
export function buildRouteEmbeddingText(route: NavRouteItem): string {
  return `${route.title}. ${route.category}. ${route.description}. Kata kunci: ${route.keywords.join(", ")}`;
}

/**
 * Integritas aset embeddings (Fase 4): hash teks rute yang dipakai untuk
 * menghasilkan vektor disimpan di aset; entri yang hash-nya tidak cocok
 * dengan teks rute saat ini dianggap basi dan tidak dipakai.
 */
export function computeRouteTextHash(text: string): string {
  return createHash("sha256").update(text).digest("hex").slice(0, 16);
}

export interface RouteEmbeddingEntry {
  routeId: string;
  vector: number[];
  textHash?: string;
}

/** Entri tanpa textHash (aset legacy) dianggap masih berlaku. */
export function isRouteEmbeddingCurrent(
  route: NavRouteItem,
  entry: Pick<RouteEmbeddingEntry, "textHash">
): boolean {
  if (!entry.textHash) return true;
  return entry.textHash === computeRouteTextHash(buildRouteEmbeddingText(route));
}

/** Saring entri embedding yang rute-nya sudah berubah teksnya (basi). */
export function filterCurrentEmbeddings(
  entries: RouteEmbeddingEntry[],
  routes: NavRouteItem[]
): RouteEmbeddingEntry[] {
  const byId = new Map(routes.map((route) => [getNavRouteId(route), route]));
  return entries.filter((entry) => {
    const route = byId.get(entry.routeId);
    return route !== undefined && isRouteEmbeddingCurrent(route, entry);
  });
}
