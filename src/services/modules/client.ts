import axios from "axios";

const normalizeApiBaseUrl = (rawUrl: string): string => {
  const trimmed = rawUrl.trim().replace(/\/+$/, "");
  if (!trimmed) return "https://aptikabe-production.up.railway.app/api";
  if (trimmed.endsWith("/api") || trimmed.includes("/api/")) return trimmed;
  return `${trimmed}/api`;
};

const REMOTE_API_URL = normalizeApiBaseUrl(
  process.env.NEXT_PUBLIC_API_URL || "https://aptikabe-production.up.railway.app/api"
);
const LOCAL_API_URL = normalizeApiBaseUrl(
  process.env.NEXT_PUBLIC_API_URL_LOCAL || "http://localhost:8000/api"
);

export const resolveBaseUrl = () => {
  if (typeof window !== "undefined") {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") return LOCAL_API_URL;
  }
  return REMOTE_API_URL;
};

export const api = axios.create({
  baseURL: resolveBaseUrl(),
});

api.interceptors.request.use((config) => {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const PUBLIC_ROUTE_PREFIXES = ["/login", "/form-perubahan-it"];

const isPublicRoute = (pathname: string) =>
  pathname === "/" ||
  pathname === "/login" ||
  PUBLIC_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      // Simpan status token SEBELUM dihapus. Request anonim (tanpa token) yang
      // gagal 401 tidak boleh memicu redirect/reload sama sekali.
      const hadToken =
        typeof window !== "undefined" && Boolean(localStorage.getItem("token"));

      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }
      try {
        if (typeof document !== "undefined") {
          document.cookie = "token=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
        }
      } catch {
        // ignore
      }

      // Hanya redirect jika sebelumnya memang ada sesi DAN kita tidak sedang
      // berada di halaman publik. Ini mencegah loop reload di landing page.
      if (hadToken && typeof window !== "undefined") {
        const { pathname } = window.location;
        if (!isPublicRoute(pathname)) {
          window.location.href = "/";
        }
      }
    }
    return Promise.reject(error);
  }
);
export default api;
