import {
  createDaftarRekaman,
  fetchDaftarRekamanLookup,
} from "@/services/smki/daftarRekamanService";
import {
  createPerangkatPribadi,
  JenisPerangkat,
} from "@/services/smki/perangkatPribadiService";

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
  submit: (values: Record<string, string>) => Promise<void>;
}

export const SHORT_FORM_HANDLERS: Record<string, ShortFormConfig> = {
  "daftar-rekaman": {
    key: "daftar-rekaman",
    title: "Tambah Daftar Rekaman",
    redirectPath: "/smki/daftar-rekaman",
    fields: [
      {
        name: "judul",
        label: "Judul Rekaman",
        type: "text",
        placeholder: "Contoh: Rekaman Audit Internal 2026",
        required: true,
      },
      {
        name: "klasifikasi",
        label: "Klasifikasi",
        type: "text",
        placeholder: "Contoh: Umum / Terbatas / Rahasia",
        required: true,
      },
      {
        name: "retensi",
        label: "Retensi",
        type: "text",
        placeholder: "Contoh: 5 Tahun / 10 Tahun",
        required: true,
      },
      {
        name: "pemilik",
        label: "Pemilik",
        type: "text",
        placeholder: "Contoh: Seksi Sandikami",
        required: true,
      },
    ],
    submit: async (values: Record<string, string>) => {
      const judul = (values.judul ?? "").trim();
      const klasifikasiName = (values.klasifikasi ?? "").trim();
      const retensiName = (values.retensi ?? "").trim();
      const pemilikName = (values.pemilik ?? "").trim();

      if (!judul || !klasifikasiName || !retensiName || !pemilikName) {
        throw new Error("Semua field wajib diisi.");
      }

      const lookup = await fetchDaftarRekamanLookup();
      const klasifikasiMatch = lookup.klasifikasi.find(
        (k) => k.nama_klasifikasi?.toLowerCase() === klasifikasiName.toLowerCase()
      );
      const retensiMatch = lookup.retensi.find(
        (r) => r.nama_retensi?.toLowerCase() === retensiName.toLowerCase()
      );
      const pemilikMatch = lookup.pemilik.find(
        (p) => p.nama_pemilik?.toLowerCase() === pemilikName.toLowerCase()
      );

      await createDaftarRekaman({
        judul,
        klasifikasi_id: klasifikasiMatch?.id ?? null,
        retensi_id: retensiMatch?.id ?? null,
        pemilik_id: pemilikMatch?.id ?? null,
        nama_klasifikasi: klasifikasiMatch ? undefined : klasifikasiName,
        nama_retensi: retensiMatch ? undefined : retensiName,
        nama_pemilik: pemilikMatch ? undefined : pemilikName,
      });
    },
  },
  "perangkat-pribadi": {
    key: "perangkat-pribadi",
    title: "Tambah Perangkat Pribadi (BYOD)",
    redirectPath: "/smki/perangkat-pribadi",
    fields: [
      {
        name: "nama",
        label: "Nama Pemilik",
        type: "text",
        placeholder: "Contoh: Budi Santoso",
        required: true,
      },
      {
        name: "jabatan",
        label: "Jabatan",
        type: "text",
        placeholder: "Contoh: Staff TI",
        required: true,
      },
      {
        name: "unit_kerja",
        label: "Unit Kerja",
        type: "text",
        placeholder: "Contoh: Bidang Aptika",
        required: true,
      },
      {
        name: "jenis_perangkat",
        label: "Jenis Perangkat",
        type: "select",
        options: ["Laptop", "PC", "Tab"],
        required: true,
      },
      {
        name: "merek_tipe",
        label: "Merek & Tipe",
        type: "text",
        placeholder: "Contoh: Lenovo ThinkPad",
        required: true,
      },
      {
        name: "nomor_seri",
        label: "Nomor Seri",
        type: "text",
        placeholder: "Contoh: SN12345",
        required: true,
      },
    ],
    submit: async (values: Record<string, string>) => {
      const nama = (values.nama ?? "").trim();
      const jabatan = (values.jabatan ?? "").trim();
      const unit_kerja = (values.unit_kerja ?? "").trim();
      const jenisRaw = (values.jenis_perangkat ?? "Laptop").trim();
      const merek_tipe = (values.merek_tipe ?? "").trim();
      const nomor_seri = (values.nomor_seri ?? "").trim();

      if (!nama || !jabatan || !unit_kerja || !merek_tipe || !nomor_seri) {
        throw new Error("Semua field wajib diisi.");
      }

      const jenisNormalized: JenisPerangkat =
        jenisRaw.toLowerCase() === "pc"
          ? "PC"
          : jenisRaw.toLowerCase() === "tab"
          ? "Tab"
          : "Laptop";

      await createPerangkatPribadi({
        nama,
        jabatan,
        unit_kerja,
        perangkat: [
          {
            nama,
            nip: null,
            jenis_perangkat: jenisNormalized,
            merek_tipe,
            nomor_seri,
          },
        ],
      });
    },
  },
};

// Map base path → short form key (tidak pakai suffix)
const SHORT_FORM_PATHS: Record<string, string> = {
  "/smki/daftar-rekaman": "daftar-rekaman",
  "/smki/perangkat-pribadi": "perangkat-pribadi",
};

export function detectShortFormKey(path: string, query?: string): string | null {
  const addIntent = query
    ? /\b(tambah|buat|create|add|input|isi|catat|daftarkan)\b/i.test(query)
    : true;
  if (!addIntent) return null;

  const basePath = path.split("?")[0].replace(/\/tambah$/, "");
  return SHORT_FORM_PATHS[basePath] ?? null;
}
