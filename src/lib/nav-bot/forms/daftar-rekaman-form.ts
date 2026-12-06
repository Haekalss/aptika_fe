import {
  createDaftarRekaman,
  fetchDaftarRekamanLookup,
} from "@/services/smki/daftarRekamanService";
import type { ShortFormConfig } from "../form-handlers";

export const daftarRekamanForm: ShortFormConfig = {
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
      type: "select",
      options: [],
      required: true,
    },
    {
      name: "retensi",
      label: "Retensi",
      type: "select",
      options: [],
      required: true,
    },
    {
      name: "pemilik",
      label: "Pemilik",
      type: "select",
      options: [],
      required: true,
    },
  ],
  loadOptions: async () => {
    const lookup = await fetchDaftarRekamanLookup();
    return {
      klasifikasi: lookup.klasifikasi
        .map((k) => k.nama_klasifikasi ?? "")
        .filter(Boolean),
      retensi: lookup.retensi
        .map((r) => r.nama_retensi ?? "")
        .filter(Boolean),
      pemilik: lookup.pemilik
        .map((p) => p.nama_pemilik ?? "")
        .filter(Boolean),
    };
  },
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
};
