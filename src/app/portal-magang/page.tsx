"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  FileText,
  GraduationCap,
  LogOut,
  Printer,
  RefreshCw,
  ShieldCheck,
  Upload,
  User,
} from "lucide-react";
import {
  AptikaBrandMark,
  SurfaceCard,
  TriColorBar,
} from "@/components/atomic";
import { LogoutConfirmModal } from "@/components/auth/LogoutConfirmModal";
import { useSessionIdentity } from "@/hooks/useSessionIdentity";
import {
  getMyMagangPortalProfile,
  uploadMyPortalNda,
} from "@/services/api";
import { useAuthStore } from "@/store/useAuthStore";
import {
  formatIndonesianTimestamp,
  printMagangNda,
} from "@/utils/magangNdaPrint";

interface PortalMagangProfile {
  id: number;
  user_id?: number | null;
  nama: string;
  email?: string | null;
  nama_kampus: string;
  tgl_mulai: string;
  tgl_selesai: string;
  status_magang: string;
  sertifikat: string;
  cv_magang?: string | null;
  nda_file?: string | null;
  keterangan?: string | null;
  created_at?: string | null;
  bidang?: {
    id: number;
    code: string;
    name: string;
  } | null;
}

const INDONESIAN_MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function formatDateId(dateString?: string | null): string {
  if (!dateString) return "-";
  const clean = dateString.includes("T") ? dateString.split("T")[0] : dateString;
  const parts = clean.split("-");
  if (parts.length !== 3) return dateString;
  const year = parts[0];
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (isNaN(monthIdx) || monthIdx < 0 || monthIdx > 11 || isNaN(day)) {
    return dateString;
  }
  return `${day} ${INDONESIAN_MONTHS[monthIdx]} ${year}`;
}

function getStatusBadgeClass(status: string): string {
  if (status === "Sedang magang") {
    return "bg-[#EEF3FA] text-[#0E2454] border-[#CBD5E1]";
  }
  if (status === "Selesai magang") {
    return "bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0]";
  }
  return "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]";
}

export default function PortalMagangPage() {
  const router = useRouter();
  const {
    mounted,
    initialized,
    isAdmin,
    isMagang,
    fullName,
    performLogout,
  } = useSessionIdentity({ autoFetch: true });
  const authUser = useAuthStore((s) => s.user);

  const [profile, setProfile] = useState<PortalMagangProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [ndaNotice, setNdaNotice] = useState<{
    type: "info" | "success" | "error";
    text: string;
  } | null>(null);
  const [ndaFile, setNdaFile] = useState<File | null>(null);
  const [uploadingNda, setUploadingNda] = useState(false);

  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (!mounted) return;
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/");
      return;
    }
    if (!initialized) return;

    if (isAdmin) {
      router.replace("/admin");
      return;
    }
    if (authUser && !isMagang) {
      router.replace("/dashboard");
    }
  }, [mounted, initialized, isAdmin, isMagang, authUser, router]);

  useEffect(() => {
    if (!mounted || !initialized || !isMagang) return;
    let active = true;

    getMyMagangPortalProfile()
      .then((res) => {
        if (!active) return;
        setProfile(res?.data ?? null);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response
            ?.data?.message ||
          "Gagal memuat data portal peserta magang. Coba muat ulang.";
        setError(msg);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [mounted, initialized, isMagang, refreshKey]);

  const handleReload = () => {
    setLoading(true);
    setError(null);
    setRefreshKey((k) => k + 1);
  };

  const handleConfirmLogout = useCallback(async () => {
    setLoggingOut(true);
    await performLogout();
    setLoggingOut(false);
    setLogoutModalOpen(false);
  }, [performLogout]);

  const handlePrintNda = () => {
    if (!profile) return;
    const result = printMagangNda({
      nama: profile.nama,
      namaKampus: profile.nama_kampus,
      dateInput: profile.created_at || new Date().toISOString(),
      sequenceNumber: profile.id + 6,
    });

    if (!result.ok) {
      setNdaNotice({
        type: "error",
        text:
          result.error ||
          "Gagal membuka jendela cetak. Izinkan pop-up pada browser Anda.",
      });
      return;
    }

    setNdaNotice({
      type: "info",
      text: `Jendela cetak NDA (${result.nomorSurat}) telah dibuka sesuai data pendaftaran Anda.`,
    });
  };

  const handleUploadNda = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ndaFile) {
      setNdaNotice({
        type: "error",
        text: "Pilih file PDF dokumen NDA yang sudah ditandatangani terlebih dahulu.",
      });
      return;
    }
    if (ndaFile.size > 10 * 1024 * 1024) {
      setNdaNotice({
        type: "error",
        text: "Ukuran file NDA tidak boleh melebihi 10MB.",
      });
      return;
    }

    setUploadingNda(true);
    setNdaNotice(null);
    try {
      const res = await uploadMyPortalNda(ndaFile);
      if (res?.data) {
        setProfile(res.data);
      }
      setNdaFile(null);
      setNdaNotice({
        type: "success",
        text: "Dokumen NDA bertanda tangan berhasil diunggah dan tersimpan.",
      });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Gagal mengunggah file NDA. Pastikan format file PDF.";
      setNdaNotice({ type: "error", text: msg });
    } finally {
      setUploadingNda(false);
    }
  };

  if (!mounted || (!initialized && !profile)) {
    return (
      <div className="min-h-dvh w-full bg-[#0E2454] flex flex-col">
        <TriColorBar />
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="flex flex-col items-center gap-3 text-white">
            <div className="w-8 h-8 border-4 border-[#FACC15] border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-semibold text-[#CBD5E1]">
              Memuat Portal Peserta Magang...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh w-full flex flex-col bg-[#0E2454] text-[#0F172A]">
      <TriColorBar className="sticky top-0 z-50 print:hidden" />

      {/* Header Bar Portal Magang */}
      <header className="sticky top-[3px] z-30 bg-[#0E2454] text-white border-b border-white/10 print:hidden">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <AptikaBrandMark variant="sidebar" />
            <span
              aria-hidden="true"
              className="hidden sm:inline-block h-6 w-px bg-white/15"
            />
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-[#FACC15] tracking-wide">
              <GraduationCap size={13} aria-hidden="true" />
              <span>Portal Peserta Magang</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden md:flex flex-col text-right mr-1">
              <span className="text-xs font-bold text-white leading-tight">
                {fullName}
              </span>
              <span className="text-[11px] text-[#93C5FD] leading-tight">
                {authUser?.email || "Peserta Magang"}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setLogoutModalOpen(true)}
              className="inline-flex items-center gap-2 min-h-[40px] px-3.5 rounded-xl bg-white/10 hover:bg-red-500/90 border border-white/15 text-xs font-bold text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
            >
              <LogOut size={14} aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Canvas */}
      <div className="flex-1 bg-[#EEF2F7]">
        <main className="max-w-[1160px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
          {/* Welcome Strip */}
          <SurfaceCard className="border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)] p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#1B3B82]">
                  Layanan Magang Diskominfo Provinsi Jawa Barat
                </p>
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#0E2454] tracking-tight mt-1">
                  Selamat Datang, {profile?.nama || fullName}
                </h1>
                <p className="text-xs sm:text-sm text-[#526077] mt-1">
                  Pantau status pendaftaran magang Anda, cetak dokumen NDA resmi,
                  dan unggah kembali salinan yang telah ditandatangani.
                </p>
              </div>

              {profile && (
                <span
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-extrabold shrink-0 w-fit ${getStatusBadgeClass(
                    profile.status_magang
                  )}`}
                >
                  <Clock size={13} aria-hidden="true" />
                  <span>{profile.status_magang}</span>
                </span>
              )}
            </div>
          </SurfaceCard>

          {loading ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 h-[320px] rounded-2xl bg-white border border-[#DCE4F0] animate-pulse" />
              <div className="lg:col-span-5 h-[320px] rounded-2xl bg-white border border-[#DCE4F0] animate-pulse" />
            </div>
          ) : error ? (
            <SurfaceCard className="border-[#FECACA] bg-[#FEF2F2] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertCircle
                  size={20}
                  aria-hidden="true"
                  className="text-[#B91C1C] shrink-0 mt-0.5"
                />
                <div>
                  <h2 className="text-sm font-extrabold text-[#991B1B]">
                    Gagal Memuat Data Magang
                  </h2>
                  <p className="text-xs text-[#B91C1C] mt-1">{error}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleReload}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-white border border-[#FECACA] text-[#991B1B] hover:bg-[#FEE2E2] text-xs font-bold cursor-pointer shrink-0 transition-colors"
              >
                <RefreshCw size={14} aria-hidden="true" />
                <span>Muat Ulang</span>
              </button>
            </SurfaceCard>
          ) : profile ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column: Detail Pendaftaran */}
              <SurfaceCard className="lg:col-span-7 border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)] overflow-hidden">
                <div className="px-5 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-[#EEF3FA] text-[#0E2454] flex items-center justify-center">
                      <User size={16} aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-sm font-extrabold text-[#0E2454]">
                        Informasi Pendaftaran Magang
                      </h2>
                      <p className="text-[11px] text-[#526077]">
                        Nomor Registrasi #{profile.id}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#526077]">
                      Nama Lengkap
                    </p>
                    <p className="font-bold text-[#0F172A] mt-1">
                      {profile.nama}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#526077]">
                      Email Akun
                    </p>
                    <p className="font-bold text-[#0F172A] mt-1 break-all">
                      {profile.email || authUser?.email || "-"}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#526077]">
                      Asal Kampus / Sekolah
                    </p>
                    <p className="font-bold text-[#0F172A] mt-1">
                      {profile.nama_kampus}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#526077] flex items-center gap-1">
                      <Building2 size={11} aria-hidden="true" />
                      <span>Bidang Tujuan</span>
                    </p>
                    <p className="font-bold text-[#0E2454] mt-1">
                      {profile.bidang
                        ? `${profile.bidang.name} (${profile.bidang.code})`
                        : "-"}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#526077] flex items-center gap-1">
                      <CalendarDays size={11} aria-hidden="true" />
                      <span>Periode Magang</span>
                    </p>
                    <p className="font-bold text-[#0F172A] mt-1 tabular-nums">
                      {formatDateId(profile.tgl_mulai)} s.d.{" "}
                      {formatDateId(profile.tgl_selesai)}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#526077]">
                      Terdaftar Pada
                    </p>
                    <p className="font-bold text-[#0F172A] mt-1 tabular-nums">
                      {profile.created_at
                        ? formatIndonesianTimestamp(profile.created_at)
                        : "-"}
                    </p>
                  </div>

                  {profile.keterangan && (
                    <div className="sm:col-span-2 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#526077]">
                        Keterangan Tambahan
                      </p>
                      <p className="font-medium text-[#334155] mt-1">
                        {profile.keterangan}
                      </p>
                    </div>
                  )}

                  {profile.cv_magang && (
                    <div className="sm:col-span-2 pt-1">
                      <a
                        href={profile.cv_magang}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 min-h-[38px] px-3.5 rounded-xl bg-[#EEF3FA] hover:bg-[#DCE4F0] text-[#0E2454] text-xs font-bold transition-colors"
                      >
                        <FileText size={14} aria-hidden="true" />
                        <span>Lihat Berkas CV Terdaftar</span>
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    </div>
                  )}
                </div>
              </SurfaceCard>

              {/* Right Column: Cetak & Upload Dokumen NDA */}
              <SurfaceCard className="lg:col-span-5 border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)] overflow-hidden">
                <div className="px-5 py-4 border-b border-[#E2E8F0] bg-[#0E2454] text-white flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-xl bg-white/12 text-[#FACC15] flex items-center justify-center">
                      <ShieldCheck size={17} aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-sm font-extrabold">
                        Dokumen NDA Peserta
                      </h2>
                      <p className="text-[11px] text-[#CBD5E1]">
                        Perjanjian Larangan Pengungkapan & Kerahasiaan
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  {/* Status NDA */}
                  <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#526077]">
                        Status Berkas NDA
                      </p>
                      <p className="text-xs font-bold text-[#0F172A] mt-0.5">
                        {profile.nda_file
                          ? "NDA Bertanda Tangan Tersimpan"
                          : "Belum Mengunggah NDA"}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border shrink-0 ${
                        profile.nda_file
                          ? "bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0]"
                          : "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]"
                      }`}
                    >
                      {profile.nda_file ? (
                        <CheckCircle2 size={12} aria-hidden="true" />
                      ) : (
                        <Clock size={12} aria-hidden="true" />
                      )}
                      <span>
                        {profile.nda_file ? "Lengkap" : "Perlu Cetak"}
                      </span>
                    </span>
                  </div>

                  {ndaNotice && (
                    <div
                      role={ndaNotice.type === "error" ? "alert" : "status"}
                      className={`rounded-xl px-3.5 py-2.5 text-xs font-medium border ${
                        ndaNotice.type === "error"
                          ? "bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]"
                          : ndaNotice.type === "success"
                          ? "bg-[#E7F6EE] border-[#BBF7D0] text-[#006B37]"
                          : "bg-[#EEF3FA] border-[#CBD5E1] text-[#0E2454]"
                      }`}
                    >
                      {ndaNotice.text}
                    </div>
                  )}

                  {/* Step 1: Print NDA */}
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-[#0E2454]">
                      1. Cetak Dokumen NDA Resmi
                    </p>
                    <p className="text-[11px] text-[#526077] leading-relaxed">
                      Cetak surat perjanjian NDA otomatis sesuai data diri dan
                      tanggal pendaftaran Anda, lalu tandatangani di atas
                      materai/sesuai ketentuan.
                    </p>
                    <button
                      type="button"
                      onClick={handlePrintNda}
                      className="w-full min-h-[44px] px-4 rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] text-white text-xs font-bold shadow-[0_6px_16px_rgba(14,36,84,0.2)] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
                    >
                      <Printer
                        size={16}
                        aria-hidden="true"
                        className="text-[#FACC15]"
                      />
                      <span>Cetak Dokumen NDA</span>
                    </button>
                  </div>

                  {profile.nda_file && (
                    <a
                      href={profile.nda_file}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full min-h-[40px] px-4 rounded-xl bg-[#E7F6EE] hover:bg-[#D1FAE5] border border-[#BBF7D0] text-[#006B37] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <FileCheck2 size={15} aria-hidden="true" />
                      <span>Lihat Dokumen NDA Tersimpan</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  )}

                  {/* Step 2: Upload Signed NDA PDF */}
                  <form
                    onSubmit={handleUploadNda}
                    className="pt-3 border-t border-[#E2E8F0] space-y-2.5"
                  >
                    <label
                      htmlFor="portal-nda-upload"
                      className="block text-xs font-bold text-[#0E2454]"
                    >
                      2. Unggah NDA Bertanda Tangan (PDF)
                    </label>
                    <input
                      id="portal-nda-upload"
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={(e) => setNdaFile(e.target.files?.[0] || null)}
                      className="w-full h-10 text-xs text-[#475569] file:mr-3 file:h-full file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#EEF3FA] file:text-[#0E2454] hover:file:bg-[#DCE4F0] cursor-pointer border border-[#DCE4F0] rounded-xl p-1 bg-[#F8FAFC]"
                    />
                    <button
                      type="submit"
                      disabled={uploadingNda || !ndaFile}
                      className="w-full min-h-[42px] px-4 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3FA] border border-[#DCE4F0] text-[#0E2454] disabled:opacity-50 disabled:cursor-not-allowed text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
                    >
                      <Upload size={14} aria-hidden="true" />
                      <span>
                        {uploadingNda
                          ? "Mengunggah NDA..."
                          : profile.nda_file
                          ? "Perbarui File NDA"
                          : "Unggah File NDA"}
                      </span>
                    </button>
                  </form>
                </div>
              </SurfaceCard>
            </div>
          ) : (
            <SurfaceCard className="border-[#DCE4F0] p-10 text-center space-y-2">
              <p className="text-sm font-bold text-[#0E2454]">
                Data Pendaftaran Magang Belum Ditemukan
              </p>
              <p className="text-xs text-[#526077]">
                Hubungi pembimbing lapangan atau Administrator Bidang APTIKA
                bila akun ini belum tertaut dengan data pendaftaran magang.
              </p>
            </SurfaceCard>
          )}
        </main>
      </div>

      <LogoutConfirmModal
        isOpen={logoutModalOpen}
        loading={loggingOut}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}
