"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { ChevronLeft, Save, X, CheckCircle2, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import {
  getScreeningKaryawanDetail,
  getScreeningKaryawanLookup,
  updateScreeningKaryawan,
  ScreeningKaryawanItem,
  ScreeningKaryawanLookupData,
} from "@/services/api";
import ScreeningChecklistTable, { ChecklistRow } from "@/components/smki/screening-karyawan/ScreeningChecklistTable";
import ScreeningVerifikatorFields from "@/components/smki/screening-karyawan/ScreeningVerifikatorFields";
import ScreeningEditInfoCard from "@/components/smki/screening-karyawan/ScreeningEditInfoCard";

const DEFAULT_ITEMS = [
  { id_item: 1, nama_item: "Data identitas (KTP, NPWP, KK)" },
  { id_item: 2, nama_item: "Tingkat pendidikan (Ijazah & sertifikat)" },
  { id_item: 3, nama_item: "Pemberi referensi" },
  { id_item: 4, nama_item: "Pengalaman kerja sebelumnya" },
  { id_item: 5, nama_item: "Catatan lain yang diperlukan" },
];

export default function EditScreeningKaryawanPage() {
  const router = useRouter();
  const params = useParams();
  const id = Number(params?.id);

  const [lookup, setLookup] = useState<ScreeningKaryawanLookupData>({
    jabatan: [],
    bidang: [],
    items: [],
    tahun_options: [2026, 2025, 2024],
    kesimpulan_options: ["Perlu melengkapi administrasi", "Administrasi Lengkap"],
  });

  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const [tahun, setTahun] = useState<number>(2026);
  const [namaKaryawan, setNamaKaryawan] = useState<string>("");
  const [idJabatan, setIdJabatan] = useState<string>("");
  const [idBidang, setIdBidang] = useState<string>("");
  const [tanggalScreening, setTanggalScreening] = useState<string>("");
  const [kesimpulan, setKesimpulan] = useState<string>("Administrasi Lengkap");
  const [catatan, setCatatan] = useState<string>("");
  const [namaVerifikator, setNamaVerifikator] = useState<string>("");
  const [nipVerifikator, setNipVerifikator] = useState<string>("");
  const [ditandatanganiDi, setDitandatanganiDi] = useState<string>("Bandung");
  const [tanggalTtd, setTanggalTtd] = useState<string>("");

  const [itemsChecklist, setItemsChecklist] = useState<ChecklistRow[]>([
    { id_item: 1, status: "Ada", keterangan: "" },
    { id_item: 2, status: "Ada", keterangan: "" },
    { id_item: 3, status: "Ada", keterangan: "" },
    { id_item: 4, status: "Ada", keterangan: "" },
    { id_item: 5, status: "Tidak", keterangan: "" },
  ]);

  useEffect(() => {
    async function init() {
      setLoading(true);
      try {
        const [lookupRes, detailRes] = await Promise.all([
          getScreeningKaryawanLookup(),
          getScreeningKaryawanDetail(id),
        ]);
        if (lookupRes?.data) setLookup(lookupRes.data);
        if (detailRes?.data) {
          const d: ScreeningKaryawanItem = detailRes.data;
          setNamaKaryawan(d.nama_karyawan);
          setIdJabatan(String(d.id_jabatan));
          setIdBidang(String(d.id_bidang));
          setTahun(d.tahun || 2026);
          setTanggalScreening(d.tanggal_screening ? d.tanggal_screening.split("T")[0] : "");
          setKesimpulan(d.kesimpulan);
          setCatatan(d.catatan || "");
          setNamaVerifikator((d as any).nama_verifikator || "");
          setNipVerifikator((d as any).nip_verifikator || "");
          setDitandatanganiDi((d as any).ditandatangani_di || "Bandung");
          setTanggalTtd((d as any).tanggal_ttd ? String((d as any).tanggal_ttd).split("T")[0] : "");
          if (d.details && d.details.length > 0) {
            setItemsChecklist(
              d.details.map((dt) => ({
                id_item: dt.id_item,
                status: (dt.status as "Ada" | "Tidak") || "Ada",
                keterangan: dt.keterangan || "",
              }))
            );
          }
        }
      } catch (err: any) {
        console.error("Gagal memuat detail screening:", err);
        toast.error("Gagal memuat data screening karyawan");
      } finally {
        setLoading(false);
      }
    }

    if (id) init();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaKaryawan.trim()) return toast.error("Nama Karyawan wajib diisi");
    if (!idJabatan) return toast.error("Jabatan wajib dipilih");
    if (!idBidang) return toast.error("Bidang penempatan wajib dipilih");
    if (!tanggalScreening) return toast.error("Tanggal screening wajib diisi");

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

      const res = await updateScreeningKaryawan(id, payload);
      if (res?.success) {
        toast.success(res.message || "Data screening berhasil diperbarui!");
        router.push(`/smki/screening-karyawan/${id}`);
      }
    } catch (err: any) {
      console.error("Gagal update:", err);
      toast.error(err?.response?.data?.message || "Terjadi kesalahan saat memperbarui data");
    } finally {
      setSubmitting(false);
    }
  };

  const itemNames = lookup.items?.length > 0 ? lookup.items : DEFAULT_ITEMS;

  if (loading) {
    return (
      <ServiceRouteGuard requiredService="SMKI">
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-slate-400">
          <Loader2 size={32} className="animate-spin text-emerald-600 mb-3" />
          <span>Memuat data screening...</span>
        </div>
      </ServiceRouteGuard>
    );
  }

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="max-w-5xl mx-auto flex flex-col gap-6 pb-16 text-slate-800 dark:text-slate-100">
        <div>
          <Link
            href="/smki/screening-karyawan"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-700 transition-colors"
          >
            <ChevronLeft size={16} />
            <span>Kembali ke Daftar</span>
          </Link>
        </div>

        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Edit Data Screening Karyawan Outsourcing
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Perbarui informasi hasil pemeriksaan dan data karyawan yang telah masuk dalam sistem.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <ScreeningEditInfoCard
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
            kesimpulan={kesimpulan}
            onKesimpulanChange={setKesimpulan}
            catatan={catatan}
            onCatatanChange={setCatatan}
            lookup={lookup}
          />

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col gap-4">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 border-b border-slate-100 dark:border-slate-800 pb-3">
              <CheckCircle2 size={18} />
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">Hasil Pemeriksaan Dokumen</h2>
            </div>

            <ScreeningChecklistTable
              itemNames={itemNames}
              itemsChecklist={itemsChecklist}
              radioPrefix="edit_status"
              keteranganPlaceholder="Keterangan dokumen..."
              onStatusChange={(id_item, status) =>
                setItemsChecklist((prev) => prev.map((r) => (r.id_item === id_item ? { ...r, status } : r)))
              }
              onKeteranganChange={(id_item, keterangan) =>
                setItemsChecklist((prev) => prev.map((r) => (r.id_item === id_item ? { ...r, keterangan } : r)))
              }
            />
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col gap-3">
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">Analisis Akhir & Rekomendasi</h3>
            <textarea
              rows={4}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Karyawan atas nama ... menunjukkan kualifikasi yang sangat baik. Dokumen identitas dan riwayat kerja telah dikonfirmasi valid oleh tim internal. Direkomendasikan untuk melanjutkan ke tahap onboarding operasional."
              className="w-full p-3.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm">
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-1">
              Petugas Verifikator (Tanda Tangan Berita Acara)
            </h3>
            <p className="text-[11px] text-slate-500 mb-3">Nama dan NIP dipakai untuk spesimen TTE pada dokumen cetak.</p>
            <ScreeningVerifikatorFields
              namaVerifikator={namaVerifikator}
              onNamaChange={setNamaVerifikator}
              nipVerifikator={nipVerifikator}
              onNipChange={setNipVerifikator}
              ditandatanganiDi={ditandatanganiDi}
              onDitandatanganiDiChange={setDitandatanganiDi}
              tanggalTtd={tanggalTtd}
              onTanggalTtdChange={setTanggalTtd}
              showLabels={false}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => router.push(`/smki/screening-karyawan/${id}`)}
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
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </form>
      </div>
    </ServiceRouteGuard>
  );
}
