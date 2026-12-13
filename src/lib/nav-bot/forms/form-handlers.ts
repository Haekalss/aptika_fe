import { daftarPenyediaForm } from "./daftar-penyedia-form";
import { daftarRekamanForm } from "./daftar-rekaman-form";
import { perangkatPribadiForm } from "./perangkat-pribadi-form";
import { softwareStandarForm } from "./software-standar-form";

export interface ShortFormField {
  name: string;
  label: string;
  type: "text" | "select";
  placeholder?: string;
  options?: string[];
  required?: boolean;
}

export interface ShortFormConfig {
  key: string;
  title: string;
  redirectPath: string;
  fields: ShortFormField[];
  loadOptions?: () => Promise<Record<string, string[]>>;
  submit: (values: Record<string, string>) => Promise<void>;
}

export const SHORT_FORM_HANDLERS: Record<string, ShortFormConfig> = {
  "daftar-rekaman": daftarRekamanForm,
  "daftar-penyedia": daftarPenyediaForm,
  "perangkat-pribadi": perangkatPribadiForm,
  "software-standar": softwareStandarForm,
};

const SHORT_FORM_PATHS: Record<string, string> = {
  "/smki/daftar-rekaman": "daftar-rekaman",
  "/smki/daftar-penyedia": "daftar-penyedia",
  "/smki/perangkat-pribadi": "perangkat-pribadi",
  "/smki/software-standar": "software-standar",
};

export function detectShortFormKey(path: string, query?: string): string | null {
  const addIntent = query
    ? /\b(tambah|buat|create|add|input|isi|catat|daftarkan|bikin)\b/i.test(query)
    : true;
  if (!addIntent) return null;

  const basePath = path.split("?")[0].replace(/\/tambah$/, "");
  return SHORT_FORM_PATHS[basePath] ?? null;
}

/**
 * Petakan error submit mini form menjadi pesan ramah pengguna.
 * Error validasi BE (422) berisi { message, errors: { field: [pesan] } } —
 * tampilkan pesan field pertama yang relevan, bukan teks generik axios.
 */
export function getShortFormErrorMessage(err: unknown): string {
  const fallback = "Gagal menyimpan data. Periksa kembali isian Anda.";

  if (err && typeof err === "object" && "response" in err) {
    const response = (err as { response?: { data?: { message?: unknown; errors?: unknown } } }).response;
    const data = response?.data;
    if (data && typeof data === "object") {
      const errors = data.errors;
      if (errors && typeof errors === "object") {
        for (const value of Object.values(errors as Record<string, unknown>)) {
          if (Array.isArray(value) && typeof value[0] === "string" && value[0].trim()) {
            return value[0];
          }
          if (typeof value === "string" && value.trim()) return value;
        }
      }
      if (typeof data.message === "string" && data.message.trim()) return data.message;
    }
    return fallback;
  }

  if (err instanceof Error && err.message.trim() && !/status code/i.test(err.message)) {
    return err.message;
  }
  return fallback;
}
