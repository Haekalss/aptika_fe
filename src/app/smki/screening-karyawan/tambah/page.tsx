"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Save, X, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import {
  getScreeningKaryawanLookup,
  createScreeningKaryawan,
  ScreeningKaryawanLookupData,
} from "@/services/api";
import { ChecklistRow } from "@/components/smki/screening-karyawan/ScreeningChecklistTable";
import ScreeningDataKaryawanSection from "@/components/smki/screening-karyawan/ScreeningDataKaryawanSection";
import ScreeningHasilPemeriksaanSection from "@/components/smki/screening-karyawan/ScreeningHasilPemeriksaanSection";

const DEFAULT_ITEMS = [
  { id_item: 1, nama_item: "Data identitas (KTP, NPWP, KK)" },
  { id_item: 2, nama_item: "Tingkat pendidikan (Ijazah & sertifikat)" },
  { id_item: 3, nama_item: "Pemberi referensi" },
  { id_item: 4, nama_item: "Pengalaman kerja sebelumnya" },
  { id_item: 5, nama_item: "Catatan lain yang diperlukan" },
];

export default function TambahScreeningKaryawanPage() {
  const router = useRouter();

  const [lookup, setLookup] = useState<ScreeningKaryawanLookupData>({
    jabatan: [],
    bidang: [],
    items: [],
    tahun_options: [2026, 2025, 2024],
    kesimpulan_options: ["Perlu melengkapi administrasi", "Administrasi Lengkap"],
  });

  const [tahun, setTahun] = useState<number>(2026);
  const [namaKaryawan, setNamaKaryawan] = useState<string>("");
  const [idJabatan, setIdJabatan] = useState<string>("");
  const [idBidang, setIdBidang] = useState<string>("");
  const [tanggalScreening, setTanggalScreening] = useState<string>(
    new Date().toISOString().split("T")[0]
  );

  const [itemsChecklist, setItemsChecklist] = useState<ChecklistRow[]>([
    { id_item: 1, status: "", keterangan: "" },
    { id_item: 2, status: "", keterangan: "" },
    { id_item: 3, status: "", keterangan: "" },
    { id_item: 4, status: "", keterangan: "" },
    { id_item: 5, status: "", keterangan: "" },
  ]);

  const [kesimpulan, setKesimpulan] = useState<string>("");
  const [catatan, setCatatan] = useState<string>("");
  const [namaVerifikator, setNamaVerifikator] = useState<string>("");
  const [nipVerifikator, setNipVerifikator] = useState<string>("");
  const [ditandatanganiDi, setDitandatanganiDi] = useState<string>("Bandung");
  const [tanggalTtd, setTanggalTtd] = useState<string>("");
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await getScreeningKaryawanLookup();
        if (!res?.data) return;
        setLookup(res.data);
        if (res.data.items?.length > 0) {
          setItemsChecklist(
            res.data.items.map((it: any) => ({ id_item: it.id_item, status: "", keterangan: "" }))
          );
        }
      } catch (err) {
        console.error("Gagal memuat master lookup:", err);
      }
    }
    loadData();
  }, []);

  useEffect(() => {
    const allChecked = itemsChecklist.every((r) => r.status !== "");
    if (!allChecked || kesimpulan) return;
    const essentialMissing = itemsChecklist.slice(0, 4).some((r) => r.status === "Tidak");
    setKesimpulan(essentialMissing ? "Perlu melengkapi administrasi" : "Administrasi Lengkap");
  }, [itemsChecklist]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaKaryawan.trim()) return toast.error("Nama Karyawan wajib diisi");
    if (!idJabatan) return toast.error("Jabatan wajib dipilih");
    if (!idBidang) return toast.error("Bidang penempatan wajib dipilih");
    if (!tanggalScreening) return toast.error("Tanggal screening wajib diisi");
    if (itemsChecklist.find((it) => it.status === "")) {
      return toast.error("Semua 5 item pemeriksaan harus dipilih statusnya (Ada / Tidak)");
    }
    if (!kesimpulan) return toast.error("Kesimpulan akhir wajib dipilih");

    setSubmitting(true);
    try {
      const payload = {
        nama_karyawan: namaKaryawan.trim(),
        id_jabatan: Number(idJabatan),
        id_bidang: Number(idBidang),
        tahun: Number(tahun),
        tanggal_screening: tanggalScreening,
        kesimpulan,
        catatan: catatan.trim(),
        nama_verifikator: namaVerifikator.trim() || null,
        nip_verifikator: nipVerifikator.trim() || null,
        ditandatangani_di: ditandatanganiDi.trim() || null,
        tanggal_ttd: tanggalTtd || null,
        details: itemsChecklist.map((it) => ({
          id_item: it.id_item,
          status: it.status as "Ada" | "Tidak",
          keterangan: it.keterangan?.trim() || null,
        })),
      };

      const res = await createScreeningKaryawan(payload);
      if (res?.success) {
        toast.success(res.message || "Data screening berhasil disimpan!");
        router.push("/smki/screening-karyawan");
      }
    } catch (err: any) {
      console.error("Gagal simpan:", err);
      toast.error(err?.response?.data?.message || "Terjadi kesalahan saat menyimpan data screening");
    } finally {
      setSubmitting(false);
    }
  };

  const itemNames = lookup.items?.length > 0 ? lookup.items : DEFAULT_ITEMS;

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="max-w-5xl mx-auto flex flex-col gap-6 pb-16 text-slate-800 dark:text-slate-100">
        <div>
          <Link
            href="/smki/screening-karyawan"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-700 transition-colors"
          >
            <ChevronLeft size={16} />
            <span>Kembali ke Daftar Screening</span>
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Tambah Data Screening Karyawan
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Masukkan data baru untuk proses screening karyawan outsourcing.
            </p>
          </div>
          <span className="self-start sm:self-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            Status Baru
          </span>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <ScreeningDataKaryawanSection
            lookup={lookup}
            tahun={tahun}
            onTahunChange={setTahun}
            namaKaryawan={namaKaryawan}
            onNamaKaryawanChange={setNamaKaryawan}
            idJabatan={idJabatan}
            onIdJabatanChange={setIdJabatan}
            idBidang={idBidang}
            onIdBidangChange={setIdBidang}
            tanggalScreening={tanggalScreening}
            onTanggalScreeningChange={setTanggalScreening}
          />

          <ScreeningHasilPemeriksaanSection
            itemNames={itemNames}
            itemsChecklist={itemsChecklist}
            onStatusChange={(id_item, status) =>
              setItemsChecklist((prev) => prev.map((r) => (r.id_item === id_item ? { ...r, status } : r)))
            }
            onKeteranganChange={(id_item, keterangan) =>
              setItemsChecklist((prev) => prev.map((r) => (r.id_item === id_item ? { ...r, keterangan } : r)))
            }
            kesimpulan={kesimpulan}
            onKesimpulanChange={setKesimpulan}
            catatan={catatan}
            onCatatanChange={setCatatan}
            namaVerifikator={namaVerifikator}
            onNamaVerifikatorChange={setNamaVerifikator}
            nipVerifikator={nipVerifikator}
            onNipVerifikatorChange={setNipVerifikator}
            ditandatanganiDi={ditandatanganiDi}
            onDitandatanganiDiChange={setDitandatanganiDi}
            tanggalTtd={tanggalTtd}
            onTanggalTtdChange={setTanggalTtd}
          />

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => router.push("/smki/screening-karyawan")}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X size={15} />
              <span>Batal</span>
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#064e3b] hover:bg-[#047857] text-white text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
            >
              {submitting ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              <span>Simpan Data</span>
            </button>
          </div>
        </form>

        <div className="text-center text-[11px] text-slate-400 pt-4">
          ● SISTEM SCREENING KARYAWAN OUTSOURCING — INPUT DATA BARU
        </div>
      </div>
    </ServiceRouteGuard>
  );
}
