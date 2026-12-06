import {
  createPerangkatPribadi,
  JenisPerangkat,
} from "@/services/smki/perangkatPribadiService";
import type { ShortFormConfig } from "../form-handlers";

export const perangkatPribadiForm: ShortFormConfig = {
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
};
