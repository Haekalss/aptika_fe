import { HardeningChecklistItem } from "@/services/api";
import { HardeningFormData } from "@/components/smki/hardening/HardeningFormModal";

export const DEFAULT_CHECKLIST_TEMPLATE: HardeningChecklistItem[] = [
  { kategori: "Sistem Operasi", item_pengecekan: "Sistem operasi telah diperbarui ke versi terbaru", urutan: 1, checklist: "Pass", keterangan: "" },
  { kategori: "Sistem Operasi", item_pengecekan: "Patch keamanan terkini sudah diinstal", urutan: 2, checklist: "Pass", keterangan: "" },
  { kategori: "Sistem Operasi", item_pengecekan: "Firewall telah aktif dan dikonfigurasi dengan benar", urutan: 3, checklist: "Pass", keterangan: "" },
  { kategori: "Perlindungan Kata Sandi", item_pengecekan: "Menggunakan kata sandi yang kuat (panjang, kombinasi huruf besar, kecil, angka, simbol)", urutan: 4, checklist: "Pass", keterangan: "" },
  { kategori: "Perlindungan Kata Sandi", item_pengecekan: "Kata sandi admin dan akun pengguna default telah diubah", urutan: 5, checklist: "Pass", keterangan: "" },
  { kategori: "Perangkat Lunak", item_pengecekan: "Perangkat lunak yang diinstal telah sesuai dengan whitelist software yang dimiliki", urutan: 6, checklist: "Pass", keterangan: "" },
  { kategori: "Perangkat Lunak", item_pengecekan: "Antivirus dan anti-malware telah diinstal dan diperbarui", urutan: 7, checklist: "Pass", keterangan: "" },
  { kategori: "Perangkat Lunak", item_pengecekan: "Pengaturan pembaruan otomatis untuk aplikasi telah diaktifkan", urutan: 8, checklist: "Pass", keterangan: "" },
  { kategori: "Kontrol Akses", item_pengecekan: "Hak akses pengguna dibatasi (tidak semua pengguna memiliki hak admin) sesuai dengan matriks akses yang dimiliki", urutan: 9, checklist: "Pass", keterangan: "" },
  { kategori: "Keamanan Fisik", item_pengecekan: "Layar dikunci otomatis setelah 10 menit tidak digunakan", urutan: 10, checklist: "Pass", keterangan: "" },
  { kategori: "Penyimpanan", item_pengecekan: "Batas maksimal penyimpanan 90% dari total ruang (storage) yang tersedia", urutan: 11, checklist: "Pass", keterangan: "" },
];

export function createInitialHardeningFormData(
  checklists: HardeningChecklistItem[] = []
): HardeningFormData {
  return {
    no_dokumen: "",
    no_revisi: "0.0",
    tanggal_terbit: new Date().toISOString().split("T")[0],
    aset_id: null,
    nomor_aset: "",
    jenis_aset: "",
    merek_tipe: "",
    lokasi: "",
    tanggal_check: "",
    status: "",
    kota: "",
    tanggal_pengesahan: "",
    nama_auditor: "",
    checklists,
    is_auto_filled: false,
  };
}

export function buildHardeningPayload(formData: HardeningFormData): any {
  const payload: any = {
    nomor_aset: formData.nomor_aset.trim(),
    no_revisi: formData.no_revisi?.trim() || undefined,
    tanggal_terbit: formData.tanggal_terbit || undefined,
    aset_id: formData.aset_id || undefined,
    jenis_aset: formData.jenis_aset?.trim() || undefined,
    merek_tipe: formData.merek_tipe?.trim() || undefined,
    lokasi: formData.lokasi?.trim() || undefined,
    tanggal_check: formData.tanggal_check || undefined,
    status: formData.status || undefined,
    kota: formData.kota?.trim() || undefined,
    tanggal_pengesahan: formData.tanggal_pengesahan || undefined,
    nama_auditor: formData.nama_auditor?.trim() || undefined,
    checklists: formData.checklists.map((c, i) => ({
      id: c.id || undefined,
      kategori: c.kategori,
      item_pengecekan: c.item_pengecekan,
      urutan: c.urutan ?? i + 1,
      checklist: c.checklist || "Pass",
      keterangan: c.keterangan || null,
    })),
  };

  if (formData.no_dokumen && formData.no_dokumen.trim()) {
    payload.no_dokumen = formData.no_dokumen.trim();
  }
  return payload;
}

export function extractHardeningErrorMessage(err: any): string {
  const errData = err?.response?.data;
  if (errData?.errors) {
    return Object.entries(errData.errors)
      .map(([field, msgs]) => `${field}: ${(msgs as string[]).join(", ")}`)
      .join(" | ");
  }
  if (errData?.message) return errData.message;
  return "Terjadi kesalahan saat menyimpan formulir.";
}

export function downloadHardeningBlob(blob: Blob, noDokumen: string) {
  const url = window.URL.createObjectURL(new Blob([blob]));
  const link = document.createElement("a");
  link.href = url;
  const cleanNo = noDokumen.replace(/[^a-zA-Z0-9_\-]/g, "_");
  link.setAttribute("download", `FR-047_Hardening_${cleanNo}.docx`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
