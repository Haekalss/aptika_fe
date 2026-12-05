"use client";

import { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, CheckCircle2, GraduationCap } from "lucide-react";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { createMagang, getBidangs } from "@/services/api";

interface BidangOption {
  id: number | string;
  name: string;
  code: string;
}

interface MagangRegistrationPanelProps {
  isOpen: boolean;
  onBack: () => void;
}

const computeStatusMagang = (tglMulai: string, tglSelesai: string) => {
  if (!tglMulai || !tglSelesai) return "Belum ditentukan";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(tglMulai);
  start.setHours(0, 0, 0, 0);
  const end = new Date(tglSelesai);
  end.setHours(0, 0, 0, 0);

  if (today < start) return "Belum mulai";
  if (today > end) return "Selesai magang";
  return "Sedang magang";
};

export function MagangRegistrationPanel({
  isOpen,
  onBack,
}: MagangRegistrationPanelProps) {
  const [bidangs, setBidangs] = useState<BidangOption[]>([]);
  const [bidangsLoading, setBidangsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    nama: "",
    nama_kampus: "",
    bidang_id: "3",
    tgl_mulai_magang: "",
    tgl_selesai_magang: "",
    sertifikat: "Belum menerima",
    keterangan: "",
  });

  const loadBidangs = () => {
    setBidangsLoading(true);
    getBidangs()
      .then((res) => {
        const list: BidangOption[] = Array.isArray(res)
          ? res
          : Array.isArray(res?.data)
          ? res.data
          : [];
        if (list.length > 0) {
          setBidangs(list);
          setFormData((prev) => ({
            ...prev,
            bidang_id: prev.bidang_id || String(list[0].id),
          }));
        }
      })
      .catch((err) => console.error("Gagal memuat bidang:", err))
      .finally(() => setBidangsLoading(false));
  };

  useEffect(() => {
    loadBidangs();
  }, []);

  useEffect(() => {
    if (isOpen && bidangs.length === 0) {
      loadBidangs();
    }
  }, [isOpen]);

  // Auto-redirect back to Login smoothly 5 seconds after successful registration
  useEffect(() => {
    if (!success || !isOpen) return;
    const timer = window.setTimeout(() => {
      resetForm();
      onBack();
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [success, isOpen]);

  const resetForm = () => {
    setFormData({
      nama: "",
      nama_kampus: "",
      bidang_id: bidangs.length > 0 ? String(bidangs[0].id) : "3",
      tgl_mulai_magang: "",
      tgl_selesai_magang: "",
      sertifikat: "Belum menerima",
      keterangan: "",
    });
    setCvFile(null);
    setSuccess(false);
    setError("");
  };

  const handleBack = () => {
    resetForm();
    onBack();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (cvFile && cvFile.size > 2 * 1024 * 1024) {
      setError("Ukuran file CV Magang tidak boleh melebihi 2MB.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append("nama", formData.nama);
      payload.append("nama_kampus", formData.nama_kampus);
      payload.append("bidang_id", formData.bidang_id);
      payload.append("tgl_mulai_magang", formData.tgl_mulai_magang);
      payload.append("tgl_selesai_magang", formData.tgl_selesai_magang);
      payload.append("sertifikat", formData.sertifikat);
      if (formData.keterangan) payload.append("keterangan", formData.keterangan);
      if (cvFile) payload.append("cv_magang", cvFile);

      await createMagang(payload);
      setSuccess(true);
    } catch (err: any) {
      if (err?.response?.status === 413) {
        setError("Gagal menyimpan data: Ukuran file terlalu besar (Maksimal 2MB).");
      } else if (err?.response?.data?.message) {
        setError(`Gagal menyimpan data: ${err.response.data.message}`);
      } else {
        setError("Gagal menyimpan data. Pastikan semua kolom wajib telah diisi dengan benar.");
      }
      console.error("Error submitting magang application:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const currentStatus = computeStatusMagang(
    formData.tgl_mulai_magang,
    formData.tgl_selesai_magang
  );

  return (
    <section
      aria-label="Formulir Pendaftaran Magang"
      aria-hidden={!isOpen}
      className={`absolute inset-0 bg-white rounded-[28px] p-6 sm:p-8 lg:px-10 lg:py-7 flex flex-col justify-between overflow-y-auto transition-opacity duration-300 ${
        isOpen
          ? "opacity-100 pointer-events-auto"
          : "opacity-0 pointer-events-none select-none"
      }`}
    >
      {/* Step 1: Top Header Bar */}
      <div
        className={`flex items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0] shrink-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen
            ? "translate-y-0 opacity-100 delay-[110ms]"
            : "translate-y-3 opacity-0 delay-0"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#DCFCE7] text-[#006B37] flex items-center justify-center shrink-0">
            <GraduationCap size={19} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-extrabold text-[#0F172A] tracking-tight truncate">
              {success ? "Pendaftaran Berhasil" : "Pendaftaran Magang"}
            </h2>
            <p className="text-xs text-[#64748B] truncate">
              Diskominfo Provinsi Jawa Barat
            </p>
          </div>
        </div>

        <button
          type="button"
          tabIndex={isOpen ? 0 : -1}
          onClick={handleBack}
          className="h-9 px-3.5 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#1E293B] text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Kembali ke Login</span>
        </button>
      </div>

      {success ? (
        <div className="my-auto text-center py-8 space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#DCFCE7] text-[#008444] flex items-center justify-center mx-auto">
            <CheckCircle2 size={34} aria-hidden="true" />
          </div>
          <h3 className="text-xl font-extrabold text-[#0F172A]">
            Pendaftaran Berhasil Dikirim
          </h3>
          <p className="text-sm text-[#64748B] max-w-md mx-auto leading-relaxed">
            Terima kasih, data pendaftaran magang Anda telah tersimpan. Tim
            Diskominfo Provinsi Jawa Barat akan memverifikasi berkas Anda.
          </p>
          <p className="text-xs text-[#94A3B8]">
            Otomatis kembali ke halaman login dalam 5 detik...
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={handleBack}
              className="px-6 h-10 bg-[#1B3B82] hover:bg-[#142C61] text-white font-semibold text-sm rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
            >
              Kembali Sekarang
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between pt-4 gap-3.5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-medium"
            >
              <AlertCircle size={15} aria-hidden="true" className="text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Step 2: Row 1 (Nama, Kampus, Bidang) */}
          <div
            className={`relative z-30 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOpen
                ? "translate-y-0 opacity-100 delay-[180ms]"
                : "translate-y-4 opacity-0 delay-0"
            }`}
          >
            <div>
              <label htmlFor="magang-nama" className="block text-xs font-semibold text-[#1E293B] mb-1">
                Nama Lengkap <span className="text-red-600">*</span>
              </label>
              <input
                id="magang-nama"
                type="text"
                required
                tabIndex={isOpen ? 0 : -1}
                value={formData.nama}
                onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                className="w-full h-10 border border-[#CBD5E1] rounded-xl px-3 text-sm text-[#0F172A] focus:border-[#1B3B82] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]/20"
                placeholder="Nama lengkap Anda"
              />
            </div>

            <div>
              <label htmlFor="magang-kampus" className="block text-xs font-semibold text-[#1E293B] mb-1">
                Nama Kampus / Sekolah <span className="text-red-600">*</span>
              </label>
              <input
                id="magang-kampus"
                type="text"
                required
                tabIndex={isOpen ? 0 : -1}
                value={formData.nama_kampus}
                onChange={(e) => setFormData({ ...formData, nama_kampus: e.target.value })}
                className="w-full h-10 border border-[#CBD5E1] rounded-xl px-3 text-sm text-[#0F172A] focus:border-[#1B3B82] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]/20"
                placeholder="Perguruan tinggi / sekolah"
              />
            </div>

            <div>
              <label htmlFor="magang-bidang" className="block text-xs font-semibold text-[#1E293B] mb-1">
                Bidang Tujuan <span className="text-red-600">*</span>
              </label>
              <CustomSelect
                id="magang-bidang"
                value={formData.bidang_id}
                tabIndex={isOpen ? 0 : -1}
                placeholder={bidangsLoading ? "Memuat daftar bidang..." : "Pilih Bidang / Unit Kerja"}
                emptyText="Data bidang belum tersedia (pastikan server API aktif)"
                options={bidangs.map((b) => ({
                  value: String(b.id),
                  label: `${b.name} (${b.code})`,
                }))}
                onChange={(val) => setFormData({ ...formData, bidang_id: val })}
              />
            </div>
          </div>

          {/* Step 3: Row 2 (Tanggal Mulai, Selesai, Status) */}
          <div
            className={`relative z-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOpen
                ? "translate-y-0 opacity-100 delay-[250ms]"
                : "translate-y-4 opacity-0 delay-0"
            }`}
          >
            <div>
              <label htmlFor="magang-mulai" className="block text-xs font-semibold text-[#1E293B] mb-1">
                Tanggal Mulai <span className="text-red-600">*</span>
              </label>
              <input
                id="magang-mulai"
                type="date"
                required
                tabIndex={isOpen ? 0 : -1}
                value={formData.tgl_mulai_magang}
                onChange={(e) => setFormData({ ...formData, tgl_mulai_magang: e.target.value })}
                className="w-full h-10 border border-[#CBD5E1] rounded-xl px-3 text-sm text-[#0F172A] focus:border-[#1B3B82] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]/20"
              />
            </div>

            <div>
              <label htmlFor="magang-selesai" className="block text-xs font-semibold text-[#1E293B] mb-1">
                Tanggal Selesai <span className="text-red-600">*</span>
              </label>
              <input
                id="magang-selesai"
                type="date"
                required
                tabIndex={isOpen ? 0 : -1}
                value={formData.tgl_selesai_magang}
                onChange={(e) => setFormData({ ...formData, tgl_selesai_magang: e.target.value })}
                className="w-full h-10 border border-[#CBD5E1] rounded-xl px-3 text-sm text-[#0F172A] focus:border-[#1B3B82] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]/20"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#1E293B] mb-1">
                Status Magang
              </span>
              <div
                className={`w-full h-10 flex items-center rounded-xl px-3 text-xs font-semibold border ${
                  currentStatus === "Sedang magang"
                    ? "bg-[#EFF6FF] text-[#1B3B82] border-[#93C5FD]"
                    : currentStatus === "Selesai magang"
                    ? "bg-[#F0FDF4] text-[#006B37] border-[#86EFAC]"
                    : "bg-slate-50 text-[#475569] border-[#E2E8F0]"
                }`}
              >
                {currentStatus}
              </div>
            </div>
          </div>

          {/* Step 4: Row 3 (Sertifikat & Upload CV) */}
          <div
            className={`relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3.5 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOpen
                ? "translate-y-0 opacity-100 delay-[320ms]"
                : "translate-y-4 opacity-0 delay-0"
            }`}
          >
            <div>
              <label htmlFor="magang-sertifikat" className="block text-xs font-semibold text-[#1E293B] mb-1">
                Status Sertifikat
              </label>
              <CustomSelect
                id="magang-sertifikat"
                value={formData.sertifikat}
                tabIndex={isOpen ? 0 : -1}
                placeholder="Pilih status sertifikat"
                options={[
                  { value: "Belum menerima", label: "Belum menerima" },
                  { value: "Sudah menerima", label: "Sudah menerima" },
                ]}
                onChange={(val) => setFormData({ ...formData, sertifikat: val })}
              />
            </div>

            <div>
              <label htmlFor="magang-cv" className="block text-xs font-semibold text-[#1E293B] mb-1">
                Upload CV (PDF/DOC/JPG/PNG) <span className="text-red-600">* (Maks 2MB)</span>
              </label>
              <input
                id="magang-cv"
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                required
                tabIndex={isOpen ? 0 : -1}
                onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                className="w-full h-10 text-xs text-[#475569] file:mr-3 file:h-full file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#EFF6FF] file:text-[#1B3B82] hover:file:bg-[#DBEAFE] transition-colors cursor-pointer border border-[#CBD5E1] rounded-xl p-1"
              />
            </div>
          </div>

          {/* Step 5: Keterangan */}
          <div
            className={`relative z-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOpen
                ? "translate-y-0 opacity-100 delay-[390ms]"
                : "translate-y-4 opacity-0 delay-0"
            }`}
          >
            <label htmlFor="magang-keterangan" className="block text-xs font-semibold text-[#1E293B] mb-1">
              Keterangan (Opsional)
            </label>
            <textarea
              id="magang-keterangan"
              tabIndex={isOpen ? 0 : -1}
              value={formData.keterangan}
              onChange={(e) => setFormData({ ...formData, keterangan: e.target.value })}
              className="w-full border border-[#CBD5E1] rounded-xl px-3 py-2 text-sm text-[#0F172A] focus:border-[#1B3B82] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]/20 resize-none"
              rows={2}
              placeholder="Catatan tambahan jika diperlukan"
            />
          </div>

          {/* Step 6: Footer Action (Single primary CTA — no redundant Cancel button) */}
          <div
            className={`flex items-center justify-end pt-3 border-t border-[#E2E8F0] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOpen
                ? "translate-y-0 opacity-100 delay-[450ms]"
                : "translate-y-4 opacity-0 delay-0"
            }`}
          >
            <button
              type="submit"
              disabled={submitting}
              tabIndex={isOpen ? 0 : -1}
              className="px-6 h-10 bg-[#1B3B82] hover:bg-[#142C61] text-white text-xs font-semibold rounded-xl shadow-[0_6px_16px_rgba(27,59,130,0.24)] transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer flex items-center gap-2"
            >
              {submitting ? "Mengirim..." : "Kirim Pendaftaran"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
