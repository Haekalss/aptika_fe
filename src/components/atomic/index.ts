// Atomic Design System Barrel — APTIKA Tools (Diskominfo Provinsi Jawa Barat)

// 1. Atoms
export { TriColorBar, type TriColorBarProps } from "./atoms/TriColorBar";
export {
  AptikaBrandMark,
  type AptikaBrandMarkProps,
} from "./atoms/AptikaBrandMark";
export {
  SurfaceCard,
  FilterPillButton,
  type SurfaceCardProps,
  type FilterPillButtonProps,
} from "./atoms/FilterAndSurfaceAtoms";

// 2. Molecules
export {
  SearchInputBox,
  type SearchInputBoxProps,
} from "./molecules/SearchInputBox";
export {
  KpiMetricCard,
  type KpiMetricCardProps,
} from "./molecules/KpiMetricCard";
export {
  ModuleSubpageBanner,
  type ModuleSubpageBannerProps,
} from "./molecules/ModuleSubpageBanner";
export {
  UserProfileTrigger,
  ActivityFeedRow,
  type UserProfileTriggerProps,
  type ActivityFeedRowProps,
} from "./molecules/ProfileAndActivityMolecules";

// 1b. Atoms baru (refactor dashboard & ringkasan SMKI)
export {
  IconBadge,
  type IconBadgeProps,
  type IconBadgeTone,
} from "./atoms/IconBadge";
export { SectionHeading, type SectionHeadingProps } from "./atoms/SectionHeading";
export {
  ArrowCircleButton,
  type ArrowCircleButtonProps,
} from "./atoms/ArrowCircleButton";
export {
  HeroSearchPill,
  type HeroSearchPillProps,
} from "./atoms/HeroSearchPill";
export {
  SmkiShieldIllustration,
  type SmkiShieldIllustrationProps,
} from "./atoms/SmkiShieldIllustration";

// 2b. Molecules baru (refactor dashboard & ringkasan SMKI)
export { TrendDelta, type TrendDeltaProps } from "./molecules/TrendDelta";
export { StatKpiCard, type StatKpiCardProps } from "./molecules/StatKpiCard";
export {
  ModuleListRow,
  type ModuleListRowProps,
} from "./molecules/ModuleListRow";
export {
  QuickAccessTile,
  type QuickAccessTileProps,
} from "./molecules/QuickAccessTile";
export {
  InfoPentingItem,
  type InfoPentingItemProps,
  type InfoPentingTone,
} from "./molecules/InfoPentingItem";
