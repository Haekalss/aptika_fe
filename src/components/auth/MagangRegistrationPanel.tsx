"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  LogIn,
} from "lucide-react";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { createMagang, getBidangs } from "@/services/api";
import { formatIndonesianTimestamp } from "@/utils/magangNdaPrint";

interface RegisteredMagangSummary {
  nama: string;
  email: string;
  namaKampus: string;
  bidangLabel: string;
  registeredAt: string;
}

interface BidangOption {
  id: number | string;
  name: string;
  code: string;
}

interface MagangRegistrationPanelProps {
  isOpen: boolean;
  onBack: () => void;
  onProceedToLogin?: (email: string) => void;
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
  onProceedToLogin,
}: MagangRegistrationPanelProps) {
  const [bidangs, setBidangs] = useState<BidangOption[]>([]);
  const [bidangsLoading, setBidangsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [registeredInfo, setRegisteredInfo] =
    useState<RegisteredMagangSummary | null>(null);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);

  const [formData, setFormData] = useState({
    nama: "",
    email: "",
    password: "",
    nama_kampus: "",
    bidang_id: "3",
    tgl_mulai_magang: "",
    tgl_selesai_magang: "",
    keterangan: "",
  });

  useEffect(() => {
    if (!isOpen && bidangs.length > 0) return;
    if (bidangs.length > 0) return;

    let active = true;
    getBidangs()
      .then((res) => {
        if (!active) return;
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
      .finally(() => {
        if (active) setBidangsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, bidangs.length]);

  const resetForm = () => {
    setFormData({
      nama: "",
      email: "",
      password: "",
      nama_kampus: "",
      bidang_id: bidangs.length > 0 ? String(bidangs[0].id) : "3",
      tgl_mulai_magang: "",
      tgl_selesai_magang: "",
      keterangan: "",
    });
    setCvFile(null);
    setShowPass(false);
    setSuccess(false);
    setRegisteredInfo(null);
    setError("");
  };

  const handleBack = () => {
    resetForm();
    onBack();
  };

  const handleProceedLogin = () => {
    const emailToPrefill = registeredInfo?.email || "";
    resetForm();
    if (onProceedToLogin && emailToPrefill) {
      onProceedToLogin(emailToPrefill);
      return;
    }
    onBack();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (formData.password.length < 8) {
      setError("Kata sandi akun magang minimal 8 karakter.");
      return;
    }

    if (cvFile && cvFile.size > 2 * 1024 * 1024) {
      setError("Ukuran file CV Magang tidak boleh melebihi 2MB.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append("nama", formData.nama.trim());
      payload.append("email", formData.email.trim().toLowerCase());
      payload.append("password", formData.password);
      payload.append("nama_kampus", formData.nama_kampus.trim());
      payload.append("bidang_id", formData.bidang_id);
      payload.append("tgl_mulai_magang", formData.tgl_mulai_magang);
      payload.append("tgl_selesai_magang", formData.tgl_selesai_magang);
      payload.append("sertifikat", "Belum menerima");
      if (formData.keterangan) payload.append("keterangan", formData.keterangan);
      if (cvFile) payload.append("cv_magang", cvFile);

      const res = await createMagang(payload);
      const created = res?.data;
      const account = res?.account;
      const matchedBidang = bidangs.find(
        (b) => String(b.id) === String(formData.bidang_id)
      );
      const registeredAt = created?.created_at || new Date().toISOString();

      setRegisteredInfo({
        nama: created?.nama || formData.nama,
        email:
          account?.email ||
          created?.email ||
          formData.email.trim().toLowerCase(),
        namaKampus: created?.nama_kampus || formData.nama_kampus,
        bidangLabel:
          created?.bidang?.name ||
          matchedBidang?.name ||
          "Diskominfo Provinsi Jawa Barat",
        registeredAt,
      });
      setSuccess(true);
    } catch (err: unknown) {
      const apiErr = err as {
        response?: {
          status?: number;
          data?: { message?: string; errors?: Record<string, string[]> };
        };
      };
      const firstFieldError = apiErr?.response?.data?.errors
        ? Object.values(apiErr.response.data.errors).flat()[0]
        : undefined;
      if (apiErr?.response?.status === 413) {
        setError("Gagal menyimpan data: Ukuran file terlalu besar (Maksimal 2MB).");
      } else if (firstFieldError) {
        setError(firstFieldError);
      } else if (apiErr?.response?.data?.message) {
        setError(`Gagal menyimpan data: ${apiErr.response.data.message}`);
      } else {
        setError(
          "Gagal menyimpan data. Pastikan semua kolom wajib telah diisi dengan benar."
        );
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
      className={`w-full h-full max-h-[92dvh] sm:max-h-[90dvh] bg-white rounded-[18px] sm:rounded-[24px] p-3.5 sm:p-6 flex flex-col overflow-hidden transition-opacity duration-300 ${
        isOpen
          ? "opacity-100 pointer-events-auto"
          : "opacity-0 pointer-events-none select-none"
      }`}
    >
      {/* Top Header Bar */}
      <div
        className={`flex items-center justify-between gap-3 pb-2.5 sm:pb-3 border-b border-[#E2E8F0] shrink-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen
            ? "translate-y-0 opacity-100 delay-[110ms]"
            : "translate-y-3 opacity-0 delay-0"
        }`}
      >
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#DCFCE7] text-[#006B37] flex items-center justify-center shrink-0">
            <GraduationCap size={17} aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A] tracking-tight truncate">
              {success ? "Pendaftaran & Akun Aktif" : "Pendaftaran Magang"}
            </h2>
            <p className="text-[11px] sm:text-xs text-[#64748B] truncate">
              Diskominfo Provinsi Jawa Barat
            </p>
          </div>
        </div>
      </div>

      {success ? (
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col items-center justify-center text-center py-4 space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#007A42] flex items-center justify-center shrink-0">
            <CheckCircle2 size={26} aria-hidden="true" />
          </div>

          <div className="space-y-1.5 max-w-md px-1">
            <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] tracking-tight">
              Akun Peserta Magang Berhasil Dibuat
            </h3>
            {registeredInfo && (
              <p className="text-xs font-semibold text-[#0E2454] tabular-nums">
                {registeredInfo.nama} ·{" "}
                {formatIndonesianTimestamp(registeredInfo.registeredAt)}
              </p>
            )}
            <p className="text-xs text-[#475569] leading-relaxed pt-0.5">
              Silakan masuk menggunakan akun di bawah ini untuk mengakses{" "}
              <strong className="text-[#0E2454]">Portal Peserta Magang</strong>{" "}
              dan mencetak dokumen NDA Anda.
            </p>
          </div>

          {registeredInfo && (
            <div className="w-full max-w-sm rounded-2xl bg-[#F8FAFC] border border-[#DCE4F0] p-3.5 text-left space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2 text-xs">
                <span className="text-[#64748B] font-medium shrink-0">
                  Email Login
                </span>
                <span className="font-bold text-[#0E2454] break-all sm:text-right">
                  {registeredInfo.email}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2 text-xs">
                <span className="text-[#64748B] font-medium shrink-0">
                  Bidang
                </span>
                <span className="font-semibold text-[#0F172A] break-words sm:text-right">
                  {registeredInfo.bidangLabel}
                </span>
              </div>
            </div>
          )}

          <div className="pt-1 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 w-full max-w-sm sm:max-w-none">
            <button
              type="button"
              onClick={handleProceedLogin}
              className="w-full sm:w-auto px-5 min-h-[44px] bg-[#0E2454] hover:bg-[#1B3B82] text-white font-bold text-xs sm:text-sm rounded-xl shadow-[0_6px_16px_rgba(14,36,84,0.22)] transition-colors cursor-pointer inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82] focus-visible:ring-offset-2"
            >
              <LogIn size={16} aria-hidden="true" className="text-[#FACC15]" />
              <span>Masuk untuk Cetak NDA</span>
            </button>

            <button
              type="button"
              onClick={handleBack}
              className="w-full sm:w-auto px-5 min-h-[44px] bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] font-semibold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
            >
              Tutup
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="flex-1 min-h-0 flex flex-col pt-3.5"
        >
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-3 pr-0.5 pb-3">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-medium"
            >
              <AlertCircle
                size={15}
                aria-hidden="true"
                className="text-red-600 shrink-0 mt-0.5"
              />
              <span>{error}</span>
            </div>
          )}

          {/* Row 1: Nama & Email Akun */}
          <div
            className={`relative z-30 grid grid-cols-1 sm:grid-cols-2 gap-3 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOpen
                ? "translate-y-0 opacity-100 delay-[160ms]"
                : "translate-y-4 opacity-0 delay-0"
            }`}
          >
            <div>
              <label
                htmlFor="magang-nama"
                className="block text-xs font-semibold text-[#1E293B] mb-1"
              >
                Nama Lengkap <span className="text-red-600">*</span>
              </label>
              <input
                id="magang-nama"
                type="text"
                required
                tabIndex={isOpen ? 0 : -1}
                value={formData.nama}
                onChange={(e) =>
                  setFormData({ ...formData, nama: e.target.value })
                }
                className="w-full h-9 sm:h-10 border border-[#CBD5E1] rounded-xl px-3 text-xs sm:text-sm text-[#0F172A] focus:border-[#1B3B82] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]/20"
                placeholder="Nama lengkap Anda"
              />
            </div>

            <div>
              <label
                htmlFor="magang-email"
                className="block text-xs font-semibold text-[#1E293B] mb-1"
              >
                Email Akun Portal <span className="text-red-600">*</span>
              </label>
              <input
                id="magang-email"
                type="email"
                required
                autoComplete="email"
                tabIndex={isOpen ? 0 : -1}
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full h-9 sm:h-10 border border-[#CBD5E1] rounded-xl px-3 text-xs sm:text-sm text-[#0F172A] focus:border-[#1B3B82] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]/20"
                placeholder="email@kampus.ac.id"
              />
            </div>
          </div>

          {/* Row 2: Kata Sandi & Kampus */}
          <div
            className={`relative z-25 grid grid-cols-1 sm:grid-cols-2 gap-3 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOpen
                ? "translate-y-0 opacity-100 delay-[220ms]"
                : "translate-y-4 opacity-0 delay-0"
            }`}
          >
            <div>
              <label
                htmlFor="magang-password"
                className="block text-xs font-semibold text-[#1E293B] mb-1"
              >
                Kata Sandi Login (Min 8 Karakter){" "}
                <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <input
                  id="magang-password"
                  type={showPass ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  tabIndex={isOpen ? 0 : -1}
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className="w-full h-9 sm:h-10 border border-[#CBD5E1] rounded-xl pl-3 pr-9 text-xs sm:text-sm text-[#0F172A] focus:border-[#1B3B82] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]/20"
                  placeholder="Buat kata sandi"
                />
                <button
                  type="button"
                  tabIndex={isOpen ? 0 : -1}
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={
                    showPass ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
                  }
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-[#64748B] hover:text-[#0F172A] flex items-center justify-center cursor-pointer"
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="magang-kampus"
                className="block text-xs font-semibold text-[#1E293B] mb-1"
              >
                Nama Kampus / Sekolah <span className="text-red-600">*</span>
              </label>
              <input
                id="magang-kampus"
                type="text"
                required
                tabIndex={isOpen ? 0 : -1}
                value={formData.nama_kampus}
                onChange={(e) =>
                  setFormData({ ...formData, nama_kampus: e.target.value })
                }
                className="w-full h-9 sm:h-10 border border-[#CBD5E1] rounded-xl px-3 text-xs sm:text-sm text-[#0F172A] focus:border-[#1B3B82] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]/20"
                placeholder="Perguruan tinggi / sekolah"
              />
            </div>
          </div>

          {/* Row 3: Bidang, Tanggal Mulai, Tanggal Selesai */}
          <div
            className={`relative z-20 grid grid-cols-1 sm:grid-cols-3 gap-3 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOpen
                ? "translate-y-0 opacity-100 delay-[280ms]"
                : "translate-y-4 opacity-0 delay-0"
            }`}
          >
            <div>
              <label
                htmlFor="magang-bidang"
                className="block text-xs font-semibold text-[#1E293B] mb-1"
              >
                Bidang Tujuan <span className="text-red-600">*</span>
              </label>
              <CustomSelect
                id="magang-bidang"
                value={formData.bidang_id}
                tabIndex={isOpen ? 0 : -1}
                placeholder={
                  bidangsLoading
                    ? "Memuat daftar bidang..."
                    : "Pilih Bidang"
                }
                emptyText="Data bidang belum tersedia"
                options={bidangs.map((b) => ({
                  value: String(b.id),
                  label: `${b.name} (${b.code})`,
                }))}
                onChange={(val) =>
                  setFormData({ ...formData, bidang_id: val })
                }
              />
            </div>

            <div>
              <label
                htmlFor="magang-mulai"
                className="block text-xs font-semibold text-[#1E293B] mb-1"
              >
                Tanggal Mulai <span className="text-red-600">*</span>
              </label>
              <input
                id="magang-mulai"
                type="date"
                required
                tabIndex={isOpen ? 0 : -1}
                value={formData.tgl_mulai_magang}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    tgl_mulai_magang: e.target.value,
                  })
                }
                className="w-full h-9 sm:h-10 border border-[#CBD5E1] rounded-xl px-3 text-xs sm:text-sm text-[#0F172A] focus:border-[#1B3B82] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]/20"
              />
            </div>

            <div>
              <label
                htmlFor="magang-selesai"
                className="block text-xs font-semibold text-[#1E293B] mb-1"
              >
                Tanggal Selesai <span className="text-red-600">*</span>
              </label>
              <input
                id="magang-selesai"
                type="date"
                required
                tabIndex={isOpen ? 0 : -1}
                value={formData.tgl_selesai_magang}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    tgl_selesai_magang: e.target.value,
                  })
                }
                className="w-full h-9 sm:h-10 border border-[#CBD5E1] rounded-xl px-3 text-xs sm:text-sm text-[#0F172A] focus:border-[#1B3B82] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]/20"
              />
            </div>
          </div>

          {/* Row 4: Upload CV + Status Periode */}
          <div
            className={`relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOpen
                ? "translate-y-0 opacity-100 delay-[340ms]"
                : "translate-y-4 opacity-0 delay-0"
            }`}
          >
            <div className="sm:col-span-2">
              <label
                htmlFor="magang-cv"
                className="block text-xs font-semibold text-[#1E293B] mb-1"
              >
                Upload CV (PDF/DOC/JPG/PNG){" "}
                <span className="text-red-600">* (Maks 2MB)</span>
              </label>
              <input
                id="magang-cv"
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                required
                tabIndex={isOpen ? 0 : -1}
                onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                className="w-full h-9 sm:h-10 text-xs text-[#475569] file:mr-2.5 file:h-full file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-[#EFF6FF] file:text-[#1B3B82] hover:file:bg-[#DBEAFE] transition-colors cursor-pointer border border-[#CBD5E1] rounded-xl p-1"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#1E293B] mb-1">
                Status Periode
              </span>
              <div
                className={`w-full h-9 sm:h-10 flex items-center rounded-xl px-3 text-xs font-semibold border ${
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

          {/* Row 5: Keterangan */}
          <div
            className={`relative z-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOpen
                ? "translate-y-0 opacity-100 delay-[390ms]"
                : "translate-y-4 opacity-0 delay-0"
            }`}
          >
            <label
              htmlFor="magang-keterangan"
              className="block text-xs font-semibold text-[#1E293B] mb-1"
            >
              Keterangan (Opsional)
            </label>
            <input
              id="magang-keterangan"
              type="text"
              tabIndex={isOpen ? 0 : -1}
              value={formData.keterangan}
              onChange={(e) =>
                setFormData({ ...formData, keterangan: e.target.value })
              }
              className="w-full h-9 sm:h-10 border border-[#CBD5E1] rounded-xl px-3 text-xs sm:text-sm text-[#0F172A] focus:border-[#1B3B82] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]/20"
              placeholder="Catatan tambahan atau program studi"
            />
          </div>
          </div>

          {/* Footer Action */}
          <div
            className={`shrink-0 grid grid-cols-2 sm:flex sm:items-center sm:justify-end gap-2 sm:gap-2.5 pt-2.5 sm:pt-3 border-t border-[#E2E8F0] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOpen
                ? "translate-y-0 opacity-100 delay-[440ms]"
                : "translate-y-4 opacity-0 delay-0"
            }`}
          >
            <button
              type="button"
              onClick={handleBack}
              tabIndex={isOpen ? 0 : -1}
              className="px-4 h-9 sm:h-10 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              tabIndex={isOpen ? 0 : -1}
              className="px-4 sm:px-6 h-9 sm:h-10 bg-[#1B3B82] hover:bg-[#142C61] text-white text-xs font-semibold rounded-xl shadow-[0_6px_16px_rgba(27,59,130,0.24)] transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-1.5"
            >
              {submitting ? "Membuat Akun..." : "Daftar & Buat Akun"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
