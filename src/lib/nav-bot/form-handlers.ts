import { daftarRekamanForm } from "./forms/daftar-rekaman-form";
import { perangkatPribadiForm } from "./forms/perangkat-pribadi-form";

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
  "perangkat-pribadi": perangkatPribadiForm,
};

const SHORT_FORM_PATHS: Record<string, string> = {
  "/smki/daftar-rekaman": "daftar-rekaman",
  "/smki/perangkat-pribadi": "perangkat-pribadi",
};

export function detectShortFormKey(path: string, query?: string): string | null {
  const addIntent = query
    ? /\b(tambah|buat|create|add|input|isi|catat|daftarkan|bikin)\b/i.test(query)
    : true;
  if (!addIntent) return null;

  const basePath = path.split("?")[0].replace(/\/tambah$/, "");
  return SHORT_FORM_PATHS[basePath] ?? null;
}
