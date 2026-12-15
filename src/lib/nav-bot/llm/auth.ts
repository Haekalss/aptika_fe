import { createHash } from "node:crypto";
import { getBackendApiUrl } from "./llm-model";

/**
 * Verifikasi token pengguna untuk endpoint NavBot (Fase 1).
 * Role selalu diturunkan dari BE (`GET /nav-bot/me`), tidak pernah dari
 * body request. Hasil sukses di-cache 60 dtk per hash token (per instance);
 * kegagalan tidak di-cache.
 */
export interface NavBotAuthUser {
  id: number;
  name: string;
  role: "user" | "admin";
  bidangId: number | null;
}

const CACHE_TTL_MS = 60_000;

const authCache = new Map<string, { user: NavBotAuthUser; expiresAt: number }>();

/** Kunci cache/rate-limit dari header Authorization — hash, bukan token mentah. */
export function getBearerTokenKey(authHeader?: string | null): string | null {
  const token = authHeader?.replace(/^Bearer\s+/i, "").trim();
  if (!token) return null;
  return createHash("sha256").update(token).digest("hex").slice(0, 32);
}

function parseAuthUser(payload: unknown): NavBotAuthUser | null {
  if (!payload || typeof payload !== "object") return null;
  const data = payload as {
    id?: unknown;
    name?: unknown;
    role?: unknown;
    bidang_id?: unknown;
  };
  if (typeof data.id !== "number" || !Number.isFinite(data.id)) return null;
  if (typeof data.name !== "string" || !data.name.trim()) return null;
  return {
    id: data.id,
    name: data.name,
    role: data.role === "admin" ? "admin" : "user",
    bidangId: typeof data.bidang_id === "number" ? data.bidang_id : null,
  };
}

export async function verifyNavBotUser(
  authHeader?: string | null
): Promise<NavBotAuthUser | null> {
  const key = getBearerTokenKey(authHeader);
  if (!key || !authHeader) return null;

  const cached = authCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.user;

  try {
    const res = await fetch(`${getBackendApiUrl()}/nav-bot/me`, {
      headers: {
        Authorization: authHeader,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) {
      console.warn(`[nav-bot] verifikasi token gagal: HTTP ${res.status} dari BE`);
      return null;
    }

    const user = parseAuthUser(await res.json());
    if (!user) return null;

    if (authCache.size > 1000) {
      const now = Date.now();
      for (const [existingKey, entry] of authCache) {
        if (entry.expiresAt <= now) authCache.delete(existingKey);
      }
    }
    authCache.set(key, { user, expiresAt: Date.now() + CACHE_TTL_MS });
    return user;
  } catch (error) {
    console.warn(
      "[nav-bot] verifikasi token gagal (jaringan):",
      error instanceof Error ? error.message.slice(0, 160) : error
    );
    return null;
  }
}

export function resetNavBotAuthCache(): void {
  authCache.clear();
}
