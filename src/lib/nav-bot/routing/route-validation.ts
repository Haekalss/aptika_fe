import { NAV_ROUTE_REGISTRY } from "./route-data";
import type { NavRouteItem, UserRole } from "./route-types";

export function getNavRouteId(route: NavRouteItem): string {
  return route.routeId ?? route.path;
}

export interface DynamicNavRouteTemplate {
  routeId: string;
  buildPath: (param: string) => string;
  buildTitle: (param: string) => string;
  description: string;
  category: string;
  allowedRoles: UserRole[];
}

/** Template route berparameter yang boleh dibuat dari input tervalidasi. */
export const DYNAMIC_NAV_ROUTE_TEMPLATES: DynamicNavRouteTemplate[] = [
  {
    routeId: "form-perubahan-it-detail",
    buildPath: (rfc) => `/form-perubahan-it/${rfc}`,
    buildTitle: (rfc) => `Tiket RFC ${rfc}`,
    description: "Detail pengajuan perubahan IT",
    category: "Perubahan IT",
    allowedRoles: ["user", "admin"],
  },
  {
    routeId: "form-perubahan-it-pengerjaan",
    buildPath: (rfc) => `/form-perubahan-it/pengerjaan/${rfc}`,
    buildTitle: (rfc) => `Pengerjaan RFC ${rfc}`,
    description: "Halaman pengerjaan tiket perubahan IT",
    category: "Perubahan IT",
    allowedRoles: ["user", "admin"],
  },
  {
    routeId: "admin-form-perubahan-it-detail",
    buildPath: (rfc) => `/admin/form-perubahan-it/${rfc}`,
    buildTitle: (rfc) => `Admin RFC ${rfc}`,
    description: "Detail admin perubahan IT",
    category: "Admin",
    allowedRoles: ["admin"],
  },
];

const RFC_PARAM_PATTERN = /^[A-Za-z0-9][A-Za-z0-9-]{0,31}$/;

function normalizeDynamicParam(param: string): string | null {
  const trimmed = param.trim().toUpperCase();
  return RFC_PARAM_PATTERN.test(trimmed) ? trimmed : null;
}

/**
 * Validasi target navigasi dari sumber mana pun (matcher/LLM): route harus
 * terdaftar dan boleh diakses role tersebut. Path bebas dari LLM tidak
 * pernah diteruskan mentah-mentah ke client.
 */
export function validateNavRouteTarget(
  routeId: string,
  role: UserRole,
  param?: string
): NavRouteItem | null {
  const staticRoute = NAV_ROUTE_REGISTRY.find(
    (route) => getNavRouteId(route) === routeId && route.allowedRoles.includes(role)
  );
  if (staticRoute) return staticRoute;

  if (!param) return null;
  const normalizedParam = normalizeDynamicParam(param);
  if (!normalizedParam) return null;

  const template = DYNAMIC_NAV_ROUTE_TEMPLATES.find(
    (item) => item.routeId === routeId && item.allowedRoles.includes(role)
  );
  if (!template) return null;

  return {
    routeId: template.routeId,
    path: template.buildPath(normalizedParam),
    title: template.buildTitle(normalizedParam),
    description: template.description,
    category: template.category,
    allowedRoles: template.allowedRoles,
    keywords: [],
  };
}
