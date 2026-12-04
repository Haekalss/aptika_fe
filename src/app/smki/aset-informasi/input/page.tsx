"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Plus, Layers, Sparkles, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import {
  createAsetInformasi,
  UnitKerjaDetailItem,
  IntangibleDetailItem,
} from "@/services/smki/asetInformasiService";
import FormulirHeaderCard from "@/components/smki/aset-informasi/FormulirHeaderCard";
import UnitKerjaAssetCard from "@/components/smki/aset-informasi/UnitKerjaAssetCard";
import IntangibleAssetCard from "@/components/smki/aset-informasi/IntangibleAssetCard";

export default function AsetInformasiInputPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<"unit_kerja" | "intangible">("unit_kerja");

  const [noFormulir, setNoFormulir] = useState("FR-028-SMKI");
  const [revisi, setRevisi] = useState("0");
  const [tanggal, setTanggal] = useState(new Date().toISOString().split("T")[0]);
  const [bidangNama, setBidangNama] = useState("APTIKA");
  const [klasifikasiDokumen] = useState("Dokumen Terbatas");

  const [unitKerjaList, setUnitKerjaList] = useState<UnitKerjaDetailItem[]>([
    {
      kode_aset: "DOC-001",
      nama_aset: "",
      klasifikasi: "Internal",
      tahun_pembuatan: new Date().getFullYear().toString(),
      tahun_update: new Date().getFullYear().toString(),
      deskripsi: "",
      format_penyimpanan: "Softcopy",
      masa_simpan: "5 Tahun",
      lokasi_penyimpanan: "Server APTIKA / Cloud Jabar",
      pemilik_aset: "Bidang APTIKA",
      keterangan: "Aktif",
    },
  ]);

  const [intangibleList, setIntangibleList] = useState<IntangibleDetailItem[]>([
    {
      kode_aset: "INT-001",
      layanan: "Aplikasi Layanan APTIKA",
      nama_aset: "",
      sub_klasifikasi: "Reputasi Layanan",
      pemilik_aset: "Bidang APTIKA",
      kerahasiaan: 3,
      integritas: 3,
      ketersediaan: 3,
      nilai: 3,
      keterangan: "Tinggi",
    },
  ]);

  const addUnitKerjaCard = () => {
    const nextNum = unitKerjaList.length + 1;
    setUnitKerjaList([
      ...unitKerjaList,
      {
        kode_aset: `DOC-00${nextNum}`,
        nama_aset: "",
        klasifikasi: "Internal",
        tahun_pembuatan: new Date().getFullYear().toString(),
        tahun_update: new Date().getFullYear().toString(),
        deskripsi: "",
        format_penyimpanan: "Softcopy",
        masa_simpan: "5 Tahun",
        lokasi_penyimpanan: "Server APTIKA",
        pemilik_aset: "Bidang APTIKA",
        keterangan: "Aktif",
      },
    ]);
  };

  const removeUnitKerjaCard = (index: number) => {
    if (unitKerjaList.length <= 1) {
      toast.error("Minimal harus ada 1 kartu aset informasi");
      return;
    }
    setUnitKerjaList(unitKerjaList.filter((_, i) => i !== index));
  };

  const updateUnitKerjaCard = (index: number, field: keyof UnitKerjaDetailItem, value: any) => {
    const updated = [...unitKerjaList];
    updated[index] = { ...updated[index], [field]: value };
    setUnitKerjaList(updated);
  };

  const addIntangibleCard = () => {
    const nextNum = intangibleList.length + 1;
    setIntangibleList([
      ...intangibleList,
      {
        kode_aset: `INT-00${nextNum}`,
        layanan: "Layanan APTIKA",
        nama_aset: "",
        sub_klasifikasi: "Reputasi & SDM",
        pemilik_aset: "Bidang APTIKA",
        kerahasiaan: 2,
        integritas: 2,
        ketersediaan: 2,
        nilai: 2,
        keterangan: "Sedang",
      },
    ]);
  };

  const removeIntangibleCard = (index: number) => {
    if (intangibleList.length <= 1) {
      toast.error("Minimal harus ada 1 kartu aset intangible");
      return;
    }
    setIntangibleList(intangibleList.filter((_, i) => i !== index));
  };

  const updateIntangibleCard = (index: number, field: keyof IntangibleDetailItem, value: any) => {
    const updated = [...intangibleList];
    const item = { ...updated[index], [field]: value };

    if (field === "kerahasiaan" || field === "integritas" || field === "ketersediaan") {
      const c = Number(field === "kerahasiaan" ? value : item.kerahasiaan);
      const i = Number(field === "integritas" ? value : item.integritas);
      const a = Number(field === "ketersediaan" ? value : item.ketersediaan);
      const maxVal = Math.max(c, i, a);
      item.nilai = maxVal;
      item.keterangan = maxVal >= 3 ? "Tinggi" : maxVal === 2 ? "Sedang" : "Rendah";
    }

    updated[index] = item;
    setIntangibleList(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noFormulir || !tanggal) {
      toast.error("Nomor formulir dan tanggal wajib diisi");
      return;
    }

    const validUnitKerja = unitKerjaList.filter((r) => r.nama_aset.trim() !== "");
    const validIntangible = intangibleList.filter((r) => r.nama_aset.trim() !== "");

    if (validUnitKerja.length === 0 && validIntangible.length === 0) {
      toast.error("Minimal salah satu tab harus memiliki setidaknya 1 nama aset terisi");
      return;
    }

    setSubmitting(true);
    try {
      await createAsetInformasi({
        no_formulir: noFormulir,
        revisi,
        tanggal,
        bidang_nama: bidangNama,
        klasifikasi_dokumen: klasifikasiDokumen,
        unit_kerja_details: validUnitKerja,
        intangible_details: validIntangible,
      });
      toast.success("Dokumen Formulir FR-028 berhasil disimpan!");
      router.push("/smki/aset-informasi");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Gagal menyimpan formulir");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="flex flex-col gap-6 pb-16 max-w-5xl mx-auto p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.push("/smki/aset-informasi")}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-700 transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Kembali ke Daftar Formulir</span>
          </button>
          <div className="text-xs text-slate-400 font-mono">Formulir Aset Informasi</div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <FormulirHeaderCard
            title="Dokumen Formulir Aset Informasi"
            subtitle="Data dasar formulir inventarisasi aset informasi"
            noFormulir={noFormulir}
            onNoFormulirChange={setNoFormulir}
            revisi={revisi}
            onRevisiChange={setRevisi}
            tanggal={tanggal}
            onTanggalChange={setTanggal}
            bidangNama={bidangNama}
            onBidangNamaChange={setBidangNama}
          />

          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("unit_kerja")}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                  activeTab === "unit_kerja"
                    ? "bg-[#065f46] text-white shadow-md shadow-emerald-900/20"
                    : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Layers size={16} />
                <span>Sheet 1: Aset Informasi ({unitKerjaList.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("intangible")}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
                  activeTab === "intangible"
                    ? "bg-purple-700 text-white shadow-md shadow-purple-900/20"
                    : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Sparkles size={16} />
                <span>Sheet 2: Aset Intangible &amp; CIA ({intangibleList.length})</span>
              </button>
            </div>
          </div>

          {activeTab === "unit_kerja" && (
            <div className="space-y-4">
              {unitKerjaList.map((item, idx) => (
                <UnitKerjaAssetCard
                  key={idx}
                  item={item}
                  index={idx}
                  onUpdate={updateUnitKerjaCard}
                  onRemove={removeUnitKerjaCard}
                />
              ))}
              <button
                type="button"
                onClick={addUnitKerjaCard}
                className="w-full py-3.5 border-2 border-dashed border-emerald-300 dark:border-emerald-800 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 font-bold text-xs rounded-2xl transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus size={16} />
                <span>Tambah Kartu Aset Informasi Berikutnya</span>
              </button>
            </div>
          )}

          {activeTab === "intangible" && (
            <div className="space-y-4">
              {intangibleList.map((item, idx) => (
                <IntangibleAssetCard
                  key={idx}
                  item={item}
                  index={idx}
                  onUpdate={updateIntangibleCard}
                  onRemove={removeIntangibleCard}
                />
              ))}
              <button
                type="button"
                onClick={addIntangibleCard}
                className="w-full py-3.5 border-2 border-dashed border-purple-300 dark:border-purple-800 hover:bg-purple-50/50 dark:hover:bg-purple-950/20 text-purple-700 dark:text-purple-400 font-bold text-xs rounded-2xl transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus size={16} />
                <span>Tambah Kartu Aset Intangible Berikutnya</span>
              </button>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => router.push("/smki/aset-informasi")}
              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#065f46] hover:bg-[#047857] text-white rounded-xl text-sm font-bold shadow-md transition-all cursor-pointer disabled:opacity-50"
            >
              {submitting ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              <span>Simpan Formulir</span>
            </button>
          </div>
        </form>
      </div>
    </ServiceRouteGuard>
  );
}
