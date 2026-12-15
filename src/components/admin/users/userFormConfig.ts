import type { SelectOption } from "@/components/ui/CustomSelect";

export const ROLE_FILTER_OPTIONS: SelectOption[] = [
  { value: "", label: "Semua Role" },
  { value: "admin", label: "Admin" },
  { value: "user", label: "User" },
  { value: "magang", label: "Peserta Magang" },
];

export const FORM_ROLE_OPTIONS: SelectOption[] = [
  { value: "user", label: "User" },
  { value: "admin", label: "Admin" },
  { value: "magang", label: "Peserta Magang" },
];

export const FORM_STATUS_OPTIONS: SelectOption[] = [
  { value: "1", label: "Aktif" },
  { value: "0", label: "Nonaktif" },
];

export interface AdminUserFormPayload {
  name: string;
  email: string;
  role: string;
  bidang_id?: number;
  is_active: number;
  position: string;
  phone: string;
  password?: string;
}

/** Ambil pesan error dari respons API bila ada, selain itu pakai fallback. */
export function extractErrorMessage(err: unknown, fallback: string): string {
  if (
    typeof err === "object" &&
    err !== null &&
    "response" in err &&
    typeof (err as { response?: { data?: { message?: unknown } } }).response
      ?.data?.message === "string"
  ) {
    return (err as { response: { data: { message: string } } }).response.data
      .message;
  }
  return fallback;
}
