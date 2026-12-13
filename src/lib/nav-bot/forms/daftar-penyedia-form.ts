import { createPenyedia } from "@/services/smki/daftarPenyediaService";
import type { ShortFormConfig } from "./form-handlers";

/**
 * Mini form Daftar Penyedia (FR-020).
 * Field mengikuti validasi BE SmkiPenyediaBarangJasaController:
 * nama_perusahaan, alamat, contact_person, no_telp, berita_acara wajib;
 * no_kontrak opsional. Kategori/ruang lingkup bersifat opsional di BE dan
 * sengaja tidak ditanyakan di chat (bisa dilengkapi di halaman daftar).
 */
export const daftarPenyediaForm: ShortFormConfig = {
  key: "daftar-penyedia",
  title: "Tambah Daftar Penyedia",
  redirectPath: "/smki/daftar-penyedia",
  fields: [
    {
      name: "nama_perusahaan",
      label: "Nama Perusahaan",
      type: "text",
      placeholder: "Contoh: PT Maju Bersama",
      required: true,
    },
    {
      name: "alamat",
      label: "Alamat",
      type: "text",
      placeholder: "Contoh: Jl. Asia Afrika No. 8, Bandung",
      required: true,
    },
    {
      name: "no_kontrak",
      label: "Nomor Kontrak (opsional)",
      type: "text",
      placeholder: "Contoh: KTR-2026-001",
      required: false,
    },
    {
      name: "contact_person",
      label: "Contact Person",
      type: "text",
      placeholder: "Contoh: Budi Santoso",
      required: true,
    },
    {
      name: "no_telp",
      label: "No. Telepon",
      type: "text",
      placeholder: "Contoh: 081234567890",
      required: true,
    },
    {
      name: "berita_acara",
      label: "Berita Acara",
      type: "select",
      options: ["Tersedia", "Tidak Ada"],
      required: true,
    },
  ],
  submit: async (values: Record<string, string>) => {
    const nama_perusahaan = (values.nama_perusahaan ?? "").trim();
    const alamat = (values.alamat ?? "").trim();
    const no_kontrak = (values.no_kontrak ?? "").trim();
    const contact_person = (values.contact_person ?? "").trim();
    const no_telp = (values.no_telp ?? "").trim();
    const berita_acara = (values.berita_acara ?? "Tidak Ada").trim();

    if (!nama_perusahaan || !alamat || !contact_person || !no_telp) {
      throw new Error("Semua field wajib diisi (selain nomor kontrak).");
    }
    if (berita_acara !== "Tersedia" && berita_acara !== "Tidak Ada") {
      throw new Error("Berita acara harus dipilih: Tersedia atau Tidak Ada.");
    }

    await createPenyedia({
      nama_perusahaan,
      alamat,
      no_kontrak: no_kontrak || null,
      contact_person,
      no_telp,
      berita_acara,
    });
  },
};
