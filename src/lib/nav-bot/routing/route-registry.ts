/**
 * Barrel kompatibilitas: semua import lama dari
 * "@/lib/nav-bot/routing/route-registry" tetap bekerja setelah pemecahan file
 * (route-types, route-data, route-validation) pada cleaning Fase 6+.
 */
export type {
  MainModuleItem,
  NavAction,
  NavRouteItem,
  UserRole,
} from "./route-types";
export {
  MAIN_MODULES,
  NAV_AUTO_NAVIGATE_MIN_SCORE,
  NAV_LLM_AUTO_NAVIGATE_MIN_CONFIDENCE,
} from "./route-types";
export { NAV_ROUTE_REGISTRY } from "./route-data";
export type { DynamicNavRouteTemplate } from "./route-validation";
export {
  DYNAMIC_NAV_ROUTE_TEMPLATES,
  getNavRouteId,
  validateNavRouteTarget,
} from "./route-validation";
