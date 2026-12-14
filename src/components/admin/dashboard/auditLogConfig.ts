import type { SelectOption } from "@/components/ui/CustomSelect";

export type AdminWorkbenchTab = "audit" | "bidang";

export const ACTION_BADGE_STYLES: Record<string, string> = {
  create: "bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0]",
  update: "bg-[#EEF3FA] text-[#0E2454] border-[#CBD5E1]",
  delete: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
  toggle: "bg-[#F3E8FF] text-[#6B21A8] border-[#E9D5FF]",
  reset_password: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
  impersonate: "bg-[#E0F2FE] text-[#075985] border-[#BAE6FD]",
  force_logout: "bg-[#FFEDD5] text-[#9A3412] border-[#FED7AA]",
};

export const FALLBACK_BADGE_STYLE =
  "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]";

export const ACTION_OPTIONS: SelectOption[] = [
  { value: "", label: "Semua Aksi" },
  { value: "create", label: "CREATE" },
  { value: "update", label: "UPDATE" },
  { value: "delete", label: "DELETE" },
  { value: "toggle", label: "TOGGLE" },
  { value: "reset_password", label: "RESET PASSWORD" },
  { value: "impersonate", label: "IMPERSONATE" },
  { value: "force_logout", label: "FORCE LOGOUT" },
];

export function actionBadgeClass(action: string): string {
  return ACTION_BADGE_STYLES[action] ?? FALLBACK_BADGE_STYLE;
}
