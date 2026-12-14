// Atomic Design Barrel — Panel Admin APTIKA Tools

// Types & config
export type {
  AdminStats,
  AdminAuditEntry,
  AdminUser,
  AdminBidang,
  AdminSession,
  AdminMatrixService,
  AdminBidangMatrix,
} from "./adminTypes";
export {
  ADMIN_QUICK_ACCESS,
  resolveAdminQuickAccessItems,
  type AdminQuickAccessItem,
  type AdminQuickAccessFilter,
} from "./config/adminHeroConfig";
export {
  buildAdminKpis,
  type AdminKpiCardModel,
} from "./config/adminKpiViewModel";

// Atoms
export {
  AdminHeroSurface,
  type AdminHeroSurfaceProps,
} from "./atoms/AdminHeroSurface";

// Molecules
export {
  AdminPageHeader,
  type AdminPageHeaderProps,
} from "./molecules/AdminPageHeader";

// Organisms
export { AdminHero, type AdminHeroProps } from "./organisms/AdminHero";
export { AdminKpiGrid, type AdminKpiGridProps } from "./organisms/AdminKpiGrid";
export {
  AdminActivityPanel,
  type AdminActivityPanelProps,
} from "./organisms/AdminActivityPanel";
export {
  AdminTrendPanel,
  type AdminTrendPanelProps,
} from "./organisms/AdminTrendPanel";
export {
  AdminQuickAccessPanel,
  type AdminQuickAccessPanelProps,
} from "./organisms/AdminQuickAccessPanel";

// Users (molecules & organisms)
export * from "./users";

// Matrix (molecules & organisms)
export * from "./matrix";

// Dashboard admin (molecules, organisms & hook)
export * from "./dashboard";

// Templates
export {
  AdminOverviewTemplate,
  type AdminOverviewTemplateProps,
} from "./templates/AdminOverviewTemplate";
