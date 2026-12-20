"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Award,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileBadge2,
  FileCheck2,
  FileText,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Printer,
  RefreshCw,
  ShieldCheck,
  Upload,
  User,
  X,
} from "lucide-react";
import {
  AptikaBrandMark,
  SurfaceCard,
  TriColorBar,
} from "@/components/atomic";
import { LogoutConfirmModal } from "@/components/auth/LogoutConfirmModal";
import {
  CardGridSkeleton,
  PortalMagangSkeleton,
  Skeleton,
} from "@/components/ui/Skeleton";
import { useSessionIdentity } from "@/hooks/useSessionIdentity";
import {
  getMyMagangPortalProfile,
  updatePassword,
  uploadMyPortalDpmpt,
  uploadMyPortalNda,
  uploadMyPortalPenilaianKampus,
} from "@/services/api";
import { useAuthStore } from "@/store/useAuthStore";
import {
  formatCertificatePeriod,
  isMagangCertificateEligible,
  printMagangCertificate,
} from "@/utils/magangCertificatePrint";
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
  dpmpt_file?: string | null;
  penilaian_kampus_file?: string | null;
  penilaian_hasil_file?: string | null;
  nilai_akhir?: number | null;
  catatan_penilaian?: string | null;
  dinilai_oleh?: string | null;
  dinilai_at?: string | null;
  keterangan?: string | null;
  created_at?: string | null;
  bidang?: {
    id: number;
    code: string;
    name: string;
  } | null;
}

type PortalTab = "dashboard" | "unggah" | "unduh" | "profil";

const PORTAL_NAV_ITEMS: {
  id: PortalTab;
  label: string;
  mobileLabel: string;
  icon: React.ElementType;
}[] = [
  { id: "dashboard", label: "Dashboard", mobileLabel: "Beranda", icon: LayoutDashboard },
  { id: "unggah", label: "Unggah Berkas", mobileLabel: "Unggah", icon: Upload },
  { id: "unduh", label: "Cetak & Unduh", mobileLabel: "Unduh", icon: Download },
  { id: "profil", label: "Data Pendaftaran", mobileLabel: "Profil", icon: User },
];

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

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface PortalUploadCardProps {
  id: string;
  title: string;
  subtitle: string;
  formatHint: string;
  accept: string;
  icon: React.ElementType;
  savedUrl?: string | null;
  savedLabel: string;
  file: File | null;
  uploading: boolean;
  onSelectFile: (file: File | null) => void;
  onSubmit: (e: React.FormEvent) => void;
  helperLink?: { label: string; onClick: () => void };
}

function PortalUploadCard({
  id,
  title,
  subtitle,
  formatHint,
  accept,
  icon: Icon,
  savedUrl,
  savedLabel,
  file,
  uploading,
  onSelectFile,
  onSubmit,
  helperLink,
}: PortalUploadCardProps) {
  const isUploaded = Boolean(savedUrl);

  return (
    <SurfaceCard className="border-[#DCE4F0] shadow-[0_4px_18px_rgba(14,36,84,0.05)] overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-[#EEF3FA] text-[#0E2454] flex items-center justify-center shrink-0">
            <Icon size={16} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-[13px] font-extrabold text-[#0E2454] truncate">
              {title}
            </h2>
            <p className="text-[11px] text-[#526077] truncate">{subtitle}</p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border shrink-0 ${
            isUploaded
              ? "bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0]"
              : "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]"
          }`}
        >
          {isUploaded ? (
            <CheckCircle2 size={11} aria-hidden="true" />
          ) : (
            <Clock size={11} aria-hidden="true" />
          )}
          <span>{isUploaded ? "Lengkap" : "Belum"}</span>
        </span>
      </div>

      {/* Body */}
      <form
        onSubmit={onSubmit}
        className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2.5 sm:gap-3.5"
      >
        <div className="space-y-2 sm:space-y-3">
          {/* Custom Dropzone File Picker */}
          <div>
            <input
              id={id}
              type="file"
              accept={accept}
              onChange={(e) => onSelectFile(e.target.files?.[0] || null)}
              className="sr-only"
            />
            {file ? (
              <div className="rounded-xl border border-[#1B3B82] bg-[#EEF3FA] p-2.5 sm:p-3 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-[#0E2454] text-white flex items-center justify-center shrink-0">
                    <FileText size={15} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0E2454] truncate">
                      {file.name}
                    </p>
                    <p className="text-[10.5px] text-[#475569] tabular-nums">
                      {formatFileSize(file.size)} • Siap diunggah
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectFile(null)}
                  aria-label="Batalkan pilihan file"
                  className="w-7 h-7 rounded-lg text-[#475569] hover:text-[#B91C1C] hover:bg-white/80 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              </div>
            ) : (
              <label
                htmlFor={id}
                className="flex flex-row sm:flex-col items-center sm:justify-center text-left sm:text-center gap-2.5 sm:gap-1.5 rounded-xl border border-dashed border-[#CBD5E1] hover:border-[#1B3B82] bg-[#F8FAFC] hover:bg-[#EEF3FA]/60 px-3 py-3 sm:py-5 transition-colors cursor-pointer"
              >
                <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white border border-[#DCE4F0] text-[#1B3B82] flex items-center justify-center shadow-xs shrink-0">
                  <Upload size={15} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <span className="block text-xs font-bold text-[#0E2454] truncate">
                    {isUploaded ? "Pilih berkas baru" : "Pilih berkas untuk diunggah"}
                  </span>
                  <span className="block text-[10.5px] sm:text-[11px] text-[#64748B]">
                    {formatHint}
                  </span>
                </div>
              </label>
            )}
          </div>

          {/* Saved file status OR helper link */}
          {savedUrl ? (
            <a
              href={savedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-9 px-3 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[#0E2454] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <FileCheck2 size={14} aria-hidden="true" className="text-[#006B37]" />
              <span className="truncate">{savedLabel}</span>
              <ExternalLink size={12} aria-hidden="true" className="text-[#64748B] shrink-0" />
            </a>
          ) : helperLink ? (
            <button
              type="button"
              onClick={helperLink.onClick}
              className="w-full h-9 px-3 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[#1B3B82] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer size={13} aria-hidden="true" />
              <span>{helperLink.label}</span>
            </button>
          ) : null}
        </div>

        {/* Uniform Primary Upload Button */}
        <button
          type="submit"
          disabled={uploading || !file}
          className={`w-full h-10 px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors ${
            file && !uploading
              ? "bg-[#0E2454] hover:bg-[#1B3B82] text-white shadow-[0_4px_12px_rgba(14,36,84,0.18)] cursor-pointer"
              : "bg-[#E2E8F0] text-[#64748B] cursor-not-allowed"
          }`}
        >
          <Upload size={14} aria-hidden="true" />
          <span>
            {uploading
              ? "Mengunggah..."
              : isUploaded
              ? "Simpan Perubahan"
              : "Unggah Berkas"}
          </span>
        </button>
      </form>
    </SurfaceCard>
  );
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

function formatClockParts(now: Date) {
  const dateStr = now.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return { dateStr, timeStr: `${hh}:${mm} WIB` };
}

function PortalLiveClock() {
  const [clock, setClock] = useState<{
    dateStr: string;
    timeStr: string;
  } | null>(null);

  useEffect(() => {
    const tick = () => setClock(formatClockParts(new Date()));
    tick();
    const timer = window.setInterval(tick, 15000);
    return () => window.clearInterval(timer);
  }, []);

  if (!clock) {
    return (
      <span className="inline-flex items-center gap-2 text-xs font-medium text-[#CBD5E1]">
        <CalendarDays size={14} aria-hidden="true" className="text-[#93C5FD]" />
        <span>Memuat waktu...</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5 min-w-0 text-xs sm:text-[13px]">
      <span className="inline-flex items-center gap-1.5 font-medium text-[#E2E8F0] truncate">
        <CalendarDays
          size={14}
          aria-hidden="true"
          className="text-[#93C5FD] shrink-0"
        />
        <span className="truncate">{clock.dateStr}</span>
      </span>
      <span aria-hidden="true" className="hidden sm:inline text-white/30">
        |
      </span>
      <span className="hidden sm:inline-flex items-center gap-1.5 font-bold text-white tabular-nums shrink-0">
        <Clock
          size={13}
          aria-hidden="true"
          className="text-[#FACC15] shrink-0"
        />
        <span>{clock.timeStr}</span>
      </span>
    </span>
  );
}

export default function PortalMagangPage() {
  const router = useRouter();
  const {
    mounted,
    initialized,
    isAdmin,
    isMagang,
    performLogout,
  } = useSessionIdentity({ autoFetch: true });
  const authUser = useAuthStore((s) => s.user);

  const [activeTab, setActiveTab] = useState<PortalTab>("dashboard");

  const [profile, setProfile] = useState<PortalMagangProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [docNotice, setDocNotice] = useState<{
    type: "info" | "success" | "error";
    text: string;
  } | null>(null);
  const [ndaFile, setNdaFile] = useState<File | null>(null);
  const [uploadingNda, setUploadingNda] = useState(false);

  const [dpmptFile, setDpmptFile] = useState<File | null>(null);
  const [uploadingDpmpt, setUploadingDpmpt] = useState(false);

  const [penilaianKampusFile, setPenilaianKampusFile] = useState<File | null>(
    null
  );
  const [uploadingPenilaian, setUploadingPenilaian] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [updatingPass, setUpdatingPass] = useState(false);
  const [passNotice, setPassNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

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

    if (isAdmin || (authUser && !isMagang)) {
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
      setDocNotice({
        type: "error",
        text:
          result.error ||
          "Gagal membuka jendela cetak. Izinkan pop-up pada browser Anda.",
      });
      return;
    }

    setDocNotice({
      type: "info",
      text: `Jendela cetak NDA (${result.nomorSurat}) telah dibuka.`,
    });
  };

  const certificateEligible = profile
    ? isMagangCertificateEligible(profile.tgl_selesai, profile.sertifikat)
    : false;

  const handlePrintCertificate = () => {
    if (!profile) return;
    if (!certificateEligible) {
      setDocNotice({
        type: "error",
        text: `Sertifikat baru dapat dicetak mulai ${formatDateId(
          profile.tgl_selesai
        )}.`,
      });
      return;
    }

    const result = printMagangCertificate({
      nama: profile.nama,
      tglMulai: profile.tgl_mulai,
      tglSelesai: profile.tgl_selesai,
    });

    if (!result.ok) {
      setDocNotice({
        type: "error",
        text:
          result.error ||
          "Gagal membuka jendela cetak sertifikat. Izinkan pop-up pada browser Anda.",
      });
      return;
    }

    setDocNotice({
      type: "success",
      text: "Jendela cetak Sertifikat Selesai Magang (A4 Landscape) telah dibuka.",
    });
  };

  const handleUploadNda = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ndaFile) {
      setDocNotice({
        type: "error",
        text: "Pilih file PDF dokumen NDA bertanda tangan terlebih dahulu.",
      });
      return;
    }
    if (ndaFile.size > 10 * 1024 * 1024) {
      setDocNotice({
        type: "error",
        text: "Ukuran file NDA tidak boleh melebihi 10MB.",
      });
      return;
    }

    setUploadingNda(true);
    setDocNotice(null);
    try {
      const res = await uploadMyPortalNda(ndaFile);
      if (res?.data) {
        setProfile(res.data);
      }
      setNdaFile(null);
      setDocNotice({
        type: "success",
        text: "Dokumen NDA bertanda tangan berhasil diunggah.",
      });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Gagal mengunggah file NDA. Pastikan format file PDF.";
      setDocNotice({ type: "error", text: msg });
    } finally {
      setUploadingNda(false);
    }
  };

  const handleUploadDpmpt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dpmptFile) {
      setDocNotice({
        type: "error",
        text: "Pilih file dokumen DPMPT (PDF, JPG, atau PNG) terlebih dahulu.",
      });
      return;
    }
    if (dpmptFile.size > 10 * 1024 * 1024) {
      setDocNotice({
        type: "error",
        text: "Ukuran file DPMPT tidak boleh melebihi 10MB.",
      });
      return;
    }

    setUploadingDpmpt(true);
    setDocNotice(null);
    try {
      const res = await uploadMyPortalDpmpt(dpmptFile);
      if (res?.data) {
        setProfile(res.data);
      }
      setDpmptFile(null);
      setDocNotice({
        type: "success",
        text: "Dokumen DPMPT berhasil diunggah.",
      });
    } catch (err: unknown) {
      const apiErr = err as {
        response?: {
          data?: { message?: string; errors?: Record<string, string[]> };
        };
      };
      const firstErr = apiErr?.response?.data?.errors
        ? Object.values(apiErr.response.data.errors).flat()[0]
        : undefined;
      setDocNotice({
        type: "error",
        text:
          firstErr ||
          apiErr?.response?.data?.message ||
          "Gagal mengunggah file DPMPT. Pastikan format PDF, JPG, atau PNG.",
      });
    } finally {
      setUploadingDpmpt(false);
    }
  };

  const handleUploadPenilaianKampus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!penilaianKampusFile) {
      setDocNotice({
        type: "error",
        text: "Pilih file form penilaian dari kampus terlebih dahulu.",
      });
      return;
    }
    if (penilaianKampusFile.size > 10 * 1024 * 1024) {
      setDocNotice({
        type: "error",
        text: "Ukuran file penilaian kampus tidak boleh melebihi 10MB.",
      });
      return;
    }

    setUploadingPenilaian(true);
    setDocNotice(null);
    try {
      const res = await uploadMyPortalPenilaianKampus(penilaianKampusFile);
      if (res?.data) {
        setProfile(res.data);
      }
      setPenilaianKampusFile(null);
      setDocNotice({
        type: "success",
        text: "File form penilaian kampus berhasil diunggah. Menunggu penilaian dari mentor.",
      });
    } catch (err: unknown) {
      const apiErr = err as {
        response?: {
          data?: { message?: string; errors?: Record<string, string[]> };
        };
      };
      const firstErr = apiErr?.response?.data?.errors
        ? Object.values(apiErr.response.data.errors).flat()[0]
        : undefined;
      setDocNotice({
        type: "error",
        text:
          firstErr ||
          apiErr?.response?.data?.message ||
          "Gagal mengunggah file penilaian kampus. Pastikan format PDF, Word, Excel, atau gambar.",
      });
    } finally {
      setUploadingPenilaian(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassNotice(null);

    if (newPassword.length < 8) {
      setPassNotice({
        type: "error",
        text: "Kata sandi baru minimal 8 karakter.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPassNotice({
        type: "error",
        text: "Konfirmasi kata sandi baru tidak cocok.",
      });
      return;
    }

    setUpdatingPass(true);
    try {
      await updatePassword({
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPassNotice({
        type: "success",
        text: "Kata sandi berhasil diperbarui. Gunakan kata sandi baru pada login berikutnya.",
      });
    } catch (err: unknown) {
      const apiErr = err as {
        response?: {
          data?: { message?: string; errors?: Record<string, string[]> };
        };
      };
      const firstErr = apiErr?.response?.data?.errors
        ? Object.values(apiErr.response.data.errors).flat()[0]
        : undefined;
      setPassNotice({
        type: "error",
        text:
          firstErr ||
          apiErr?.response?.data?.message ||
          "Gagal memperbarui kata sandi. Periksa kembali kata sandi saat ini.",
      });
    } finally {
      setUpdatingPass(false);
    }
  };

  if (!mounted || (!initialized && !profile)) {
    return <PortalMagangSkeleton />;
  }

  return (
    <div className="min-h-dvh w-full overflow-x-clip flex flex-col bg-[#0E2454] text-[#0F172A]">
      <TriColorBar className="sticky top-0 z-50 print:hidden" />

      <div className="flex-1 min-h-0 w-full flex bg-[#0E2454]">
        {/* Sidebar Peserta Magang (Desktop Only — Mobile memakai Bottom Bar) */}
        <aside
          aria-label="Navigasi Portal Peserta Magang"
          className="hidden lg:flex lg:sticky lg:top-[3px] lg:h-[calc(100dvh-3px)] w-[256px] bg-[#0E2454] text-white flex-col shrink-0 print:hidden"
        >
          {/* Brand Header */}
          <div className="px-5 h-14 flex items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab("dashboard")}
              className="min-w-0 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] rounded-xl"
            >
              <AptikaBrandMark variant="sidebar" />
            </button>
          </div>

          {/* Navigation Menu */}
          <nav className="flex-1 min-h-0 overflow-y-auto overscroll-contain sidebar-scroll px-3.5 py-5">
            <p className="px-3.5 mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#93C5FD]">
              Portal Magang
            </p>
            <ul className="space-y-1">
              {PORTAL_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => {
                        setActiveTab(item.id);
                        setDocNotice(null);
                      }}
                      className={`w-full min-h-[44px] px-3.5 rounded-xl text-[13px] flex items-center gap-3 transition-colors duration-150 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] ${
                        isActive
                          ? "bg-white text-[#0E2454] font-bold shadow-sm"
                          : "text-[#E2E8F0] hover:bg-white/10 hover:text-white font-medium"
                      }`}
                    >
                      <Icon
                        size={17}
                        aria-hidden="true"
                        className={`shrink-0 transition-colors duration-150 ${
                          isActive ? "text-[#1B3B82]" : "text-[#93C5FD]"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Bottom Action: Logout */}
          <div className="p-3.5 border-t border-white/10 shrink-0">
            <button
              type="button"
              onClick={() => setLogoutModalOpen(true)}
              className="group w-full min-h-[44px] px-2.5 rounded-xl hover:bg-white/10 active:scale-[0.99] text-[#E2E8F0] hover:text-white text-[13px] font-medium flex items-center gap-3 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
            >
              <span className="w-8 h-8 rounded-lg bg-red-500/15 text-red-400 group-hover:bg-red-500 group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                <LogOut size={15} aria-hidden="true" />
              </span>
              <span>Keluar</span>
            </button>
          </div>
        </aside>

        {/* Right Main Column */}
        <div className="flex-1 min-w-0 flex flex-col bg-[#0E2454]">
          {/* Sticky TopBar */}
          <header className="sticky top-[3px] z-30 bg-[#0E2454] text-white print:hidden">
            <div className="max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-7 h-12 sm:h-14 flex items-center justify-between gap-2.5">
              {/* Mobile Brand + Active Title */}
              <div className="flex lg:hidden items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setActiveTab("dashboard")}
                  className="text-left cursor-pointer shrink-0"
                >
                  <AptikaBrandMark variant="sidebar" />
                </button>
              </div>

              {/* Desktop Breadcrumb / Live Clock */}
              <nav
                aria-label="Lokasi dan waktu"
                className="hidden lg:flex items-center gap-2 min-w-0 flex-1 text-[13px]"
              >
                {activeTab !== "dashboard" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setActiveTab("dashboard")}
                      className="font-semibold text-[#93C5FD] hover:text-white transition-colors truncate cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] rounded"
                    >
                      Portal Magang
                    </button>
                    <ChevronRight
                      size={13}
                      aria-hidden="true"
                      className="text-white/40 shrink-0"
                    />
                    <span className="font-bold text-white truncate">
                      {PORTAL_NAV_ITEMS.find((i) => i.id === activeTab)?.label}
                    </span>
                  </>
                ) : (
                  <PortalLiveClock />
                )}
              </nav>

              {/* Mobile Compact Logout Button */}
              <button
                type="button"
                onClick={() => setLogoutModalOpen(true)}
                aria-label="Keluar dari portal"
                className="lg:hidden h-8 px-2.5 rounded-lg bg-white/10 hover:bg-red-500/80 text-white inline-flex items-center gap-1.5 text-[11px] font-bold transition-colors cursor-pointer shrink-0"
              >
                <LogOut size={13} aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </div>

            {/* Inverted concave corner fillet */}
            <span
              aria-hidden="true"
              className="pointer-events-none hidden lg:block absolute -bottom-6 left-0 w-6 h-6 bg-[#0E2454]"
              style={{
                maskImage:
                  "radial-gradient(circle 24px at 100% 100%, transparent 23.5px, black 24px)",
                WebkitMaskImage:
                  "radial-gradient(circle 24px at 100% 100%, transparent 23.5px, black 24px)",
              }}
            />
          </header>

          {/* Curved Workspace Canvas */}
          <div className="flex-1 min-w-0 bg-[#EEF2F7] text-[#0F172A] rounded-t-[18px] lg:rounded-t-none lg:rounded-tl-[24px] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]">
            <main className="px-3 sm:px-6 lg:px-7 py-3.5 sm:py-5 pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-6 max-w-[1360px] w-full mx-auto space-y-3.5 sm:space-y-4">
              {loading ? (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-white border border-[#DCE4F0] p-4 sm:p-5 space-y-3.5">
                    <div className="flex items-center justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <Skeleton className="h-4 w-32 rounded-full" />
                        <Skeleton className="h-6 w-52 rounded-lg" />
                        <Skeleton className="h-3.5 w-64 max-w-full rounded-md" />
                      </div>
                      <div className="hidden lg:flex gap-2">
                        <Skeleton className="h-10 w-32 rounded-xl" />
                        <Skeleton className="h-10 w-32 rounded-xl" />
                      </div>
                    </div>
                    <Skeleton className="h-2.5 w-full rounded-full" />
                  </div>
                  <CardGridSkeleton count={4} columns={2} cardHeight="h-28" />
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
              ) : !profile ? (
                <SurfaceCard className="border-[#DCE4F0] p-10 text-center space-y-2">
                  <p className="text-sm font-bold text-[#0E2454]">
                    Data Pendaftaran Magang Belum Ditemukan
                  </p>
                  <p className="text-xs text-[#526077]">
                    Hubungi pembimbing lapangan atau Administrator Bidang APTIKA
                    bila akun ini belum tertaut dengan data pendaftaran magang.
                  </p>
                </SurfaceCard>
              ) : (
                <>
                  {docNotice && (
                    <div
                      role={docNotice.type === "error" ? "alert" : "status"}
                      className={`rounded-2xl px-4 py-3 text-xs font-semibold border flex items-center justify-between gap-3 ${
                        docNotice.type === "error"
                          ? "bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]"
                          : docNotice.type === "success"
                          ? "bg-[#E7F6EE] border-[#BBF7D0] text-[#006B37]"
                          : "bg-[#EEF3FA] border-[#CBD5E1] text-[#0E2454]"
                      }`}
                    >
                      <span>{docNotice.text}</span>
                      <button
                        type="button"
                        onClick={() => setDocNotice(null)}
                        aria-label="Tutup notifikasi"
                        className="p-1 rounded-lg hover:bg-black/5 cursor-pointer shrink-0"
                      >
                        <X size={14} aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  {/* VIEW 1: DASHBOARD (Ringkasan Status & Progres Kelengkapan) */}
                  {activeTab === "dashboard" && (() => {
                    const isGraded =
                      Boolean(profile.penilaian_hasil_file) ||
                      (profile.nilai_akhir !== null &&
                        profile.nilai_akhir !== undefined);
                    const isWaitingGrade =
                      !isGraded && Boolean(profile.penilaian_kampus_file);

                    const completedSteps = [
                      Boolean(profile.nda_file),
                      Boolean(profile.dpmpt_file),
                      Boolean(profile.penilaian_kampus_file) || isGraded,
                      certificateEligible,
                    ].filter(Boolean).length;

                    const summaryCards = [
                      {
                        key: "nda",
                        title: "Surat Perjanjian NDA",
                        subtitle: profile.nda_file
                          ? "Salinan NDA bertanda tangan sudah tersimpan"
                          : "Cetak dokumen NDA lalu unggah salinan bertanda tangan",
                        done: Boolean(profile.nda_file),
                        badge: profile.nda_file ? "Lengkap" : "Belum Unggah",
                        badgeClass: profile.nda_file
                          ? "bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0]"
                          : "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
                        icon: ShieldCheck,
                        iconClass: "bg-[#EEF3FA] text-[#0E2454]",
                        targetTab: (profile.nda_file ? "unduh" : "unggah") as PortalTab,
                        actionLabel: profile.nda_file
                          ? "Cetak Ulang NDA"
                          : "Kelola NDA",
                      },
                      {
                        key: "dpmpt",
                        title: "Dokumen DPMPT",
                        subtitle: profile.dpmpt_file
                          ? "Surat izin / rekomendasi DPMPT sudah tersimpan"
                          : "Unggah surat izin atau rekomendasi magang dari DPMPT",
                        done: Boolean(profile.dpmpt_file),
                        badge: profile.dpmpt_file ? "Lengkap" : "Belum Unggah",
                        badgeClass: profile.dpmpt_file
                          ? "bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0]"
                          : "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
                        icon: FileBadge2,
                        iconClass: "bg-[#E0F2FE] text-[#0369A1]",
                        targetTab: "unggah" as PortalTab,
                        actionLabel: profile.dpmpt_file
                          ? "Lihat / Ganti Berkas"
                          : "Unggah DPMPT",
                      },
                      {
                        key: "penilaian",
                        title: "Penilaian Magang Kampus",
                        subtitle: isGraded
                          ? `Sudah dinilai${
                              profile.nilai_akhir != null
                                ? ` (Nilai: ${profile.nilai_akhir})`
                                : ""
                            } dan siap diunduh`
                          : isWaitingGrade
                          ? "Form kampus diterima, menunggu penilaian dari mentor"
                          : "Unggah form penilaian dari kampus untuk diisi mentor",
                        done: isGraded,
                        badge: isGraded
                          ? "Sudah Dinilai"
                          : isWaitingGrade
                          ? "Menunggu Mentor"
                          : "Belum Unggah",
                        badgeClass: isGraded
                          ? "bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0]"
                          : isWaitingGrade
                          ? "bg-[#E0F2FE] text-[#0369A1] border-[#BAE6FD]"
                          : "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
                        icon: ClipboardCheck,
                        iconClass: "bg-[#FEF3C7] text-[#92400E]",
                        targetTab: (isGraded ? "unduh" : "unggah") as PortalTab,
                        actionLabel: isGraded
                          ? "Unduh Hasil Nilai"
                          : "Unggah Form Kampus",
                      },
                      {
                        key: "sertifikat",
                        title: "Sertifikat Selesai Magang",
                        subtitle: certificateEligible
                          ? "Masa magang selesai, sertifikat siap dicetak"
                          : `Terbuka otomatis mulai ${formatDateId(
                              profile.tgl_selesai
                            )}`,
                        done: certificateEligible,
                        badge: certificateEligible ? "Siap Cetak" : "Terkunci",
                        badgeClass: certificateEligible
                          ? "bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0]"
                          : "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]",
                        icon: Award,
                        iconClass: "bg-[#E7F6EE] text-[#006B37]",
                        targetTab: "unduh" as PortalTab,
                        actionLabel: certificateEligible
                          ? "Cetak Sertifikat"
                          : "Lihat Status",
                      },
                    ];

                    return (
                      <div className="space-y-3.5 sm:space-y-4">
                        {/* Ringkasan Identitas Peserta */}
                        <SurfaceCard className="border-[#DCE4F0] shadow-[0_4px_18px_rgba(14,36,84,0.05)] p-4 sm:p-5">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="space-y-1.5 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${getStatusBadgeClass(
                                    profile.status_magang
                                  )}`}
                                >
                                  {profile.status_magang}
                                </span>
                                <span className="text-[11px] font-semibold text-[#526077]">
                                  {formatCertificatePeriod(
                                    profile.tgl_mulai,
                                    profile.tgl_selesai
                                  )}
                                </span>
                              </div>
                              <h1 className="text-lg sm:text-xl font-extrabold text-[#0E2454] tracking-tight truncate">
                                Halo, {profile.nama}
                              </h1>
                              <p className="text-xs text-[#526077] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                <span className="font-semibold text-[#334155]">
                                  {profile.nama_kampus}
                                </span>
                                <span aria-hidden="true">•</span>
                                <span>
                                  {profile.bidang?.name ||
                                    "Diskominfo Provinsi Jawa Barat"}
                                </span>
                              </p>
                            </div>

                            <div className="hidden lg:flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => setActiveTab("unggah")}
                                className="h-10 px-4 rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                              >
                                <Upload size={14} aria-hidden="true" />
                                <span>Unggah Berkas</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setActiveTab("unduh")}
                                className="h-10 px-4 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[#0E2454] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                              >
                                <Download size={14} aria-hidden="true" />
                                <span>Cetak & Unduh</span>
                              </button>
                            </div>
                          </div>

                          <div className="mt-3.5 sm:mt-4 pt-3.5 sm:pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[#475569]">
                              Progres Kelengkapan Portal Magang
                            </span>
                            <div className="flex items-center gap-3 w-full sm:w-auto">
                              <div className="flex-1 sm:flex-none sm:w-44 h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#007A42] transition-all duration-300"
                                  style={{
                                    width: `${(completedSteps / 4) * 100}%`,
                                  }}
                                />
                              </div>
                              <span className="font-extrabold text-[#0E2454] tabular-nums shrink-0">
                                {completedSteps}/4
                              </span>
                            </div>
                          </div>
                        </SurfaceCard>

                        {/* 4 Kartu Status Ringkas */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4">
                          {summaryCards.map((card) => {
                            const Icon = card.icon;
                            return (
                              <button
                                key={card.key}
                                type="button"
                                onClick={() => setActiveTab(card.targetTab)}
                                className="text-left w-full rounded-2xl bg-white border border-[#DCE4F0] hover:border-[#1B3B82]/50 shadow-[0_4px_16px_rgba(14,36,84,0.05)] p-3.5 sm:p-4 flex flex-col justify-between gap-2 sm:gap-3.5 transition-colors cursor-pointer group"
                              >
                                <div className="flex items-center sm:items-start justify-between gap-2.5 sm:gap-3">
                                  <div className="flex items-center sm:items-start gap-2.5 sm:gap-3 min-w-0">
                                    <span
                                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 ${card.iconClass}`}
                                    >
                                      <Icon size={16} aria-hidden="true" />
                                    </span>
                                    <div className="min-w-0">
                                      <h2 className="text-[13px] sm:text-sm font-extrabold text-[#0E2454] truncate">
                                        {card.title}
                                      </h2>
                                      <p className="hidden sm:block text-xs text-[#526077] mt-0.5 leading-relaxed">
                                        {card.subtitle}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <span
                                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] sm:text-[10.5px] font-bold border shrink-0 ${card.badgeClass}`}
                                    >
                                      {card.done ? (
                                        <CheckCircle2
                                          size={10}
                                          aria-hidden="true"
                                        />
                                      ) : (
                                        <Clock size={10} aria-hidden="true" />
                                      )}
                                      <span>{card.badge}</span>
                                    </span>
                                    <ChevronRight
                                      size={14}
                                      aria-hidden="true"
                                      className="sm:hidden text-[#94A3B8] group-hover:text-[#0E2454]"
                                    />
                                  </div>
                                </div>

                                <div className="hidden sm:flex pt-2.5 border-t border-[#E2E8F0] justify-end">
                                  <span className="text-xs font-bold text-[#1B3B82] group-hover:text-[#0E2454] inline-flex items-center gap-1">
                                    <span>{card.actionLabel}</span>
                                    <ChevronRight
                                      size={14}
                                      aria-hidden="true"
                                    />
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}

                  {/* VIEW 2: UNGGAH BERKAS (1 Baris 3 Kolom — Dropzone Rapi & Tombol Seragam) */}
                  {activeTab === "unggah" && (
                    <div className="space-y-3 sm:space-y-4">
                      <div>
                        <h1 className="text-sm sm:text-lg font-extrabold text-[#0E2454]">
                          Unggah Berkas Magang
                        </h1>
                        <p className="hidden sm:block text-xs text-[#526077] mt-0.5">
                          Pilih file di kotak unggah lalu klik tombol simpan pada masing-masing berkas.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4 items-stretch">
                        <PortalUploadCard
                          id="portal-nda-upload"
                          title="Salinan NDA"
                          subtitle="NDA bertanda tangan"
                          formatHint="PDF • Maksimal 10MB"
                          accept=".pdf,application/pdf"
                          icon={ShieldCheck}
                          savedUrl={profile.nda_file}
                          savedLabel="Lihat PDF NDA Tersimpan"
                          file={ndaFile}
                          uploading={uploadingNda}
                          onSelectFile={setNdaFile}
                          onSubmit={handleUploadNda}
                          helperLink={{
                            label: "Belum cetak NDA? Cetak dulu",
                            onClick: () => setActiveTab("unduh"),
                          }}
                        />

                        <PortalUploadCard
                          id="portal-dpmpt-upload"
                          title="Dokumen DPMPT"
                          subtitle="Surat izin / rekomendasi magang"
                          formatHint="PDF, JPG, PNG • Maksimal 10MB"
                          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                          icon={FileBadge2}
                          savedUrl={profile.dpmpt_file}
                          savedLabel="Lihat Berkas DPMPT Tersimpan"
                          file={dpmptFile}
                          uploading={uploadingDpmpt}
                          onSelectFile={setDpmptFile}
                          onSubmit={handleUploadDpmpt}
                        />

                        <PortalUploadCard
                          id="portal-penilaian-upload"
                          title="Form Penilaian Kampus"
                          subtitle="Format penilaian dari kampus"
                          formatHint="PDF, DOC, XLS, JPG • Maksimal 10MB"
                          accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                          icon={ClipboardCheck}
                          savedUrl={profile.penilaian_kampus_file}
                          savedLabel="Lihat Form Kampus Tersimpan"
                          file={penilaianKampusFile}
                          uploading={uploadingPenilaian}
                          onSelectFile={setPenilaianKampusFile}
                          onSubmit={handleUploadPenilaianKampus}
                        />
                      </div>
                    </div>
                  )}

                  {/* VIEW 3: CETAK & UNDUH (1 Baris 3 Kolom — Warna Tombol Seragam #0E2454) */}
                  {activeTab === "unduh" && (() => {
                    const isGraded =
                      Boolean(profile.penilaian_hasil_file) ||
                      (profile.nilai_akhir !== null &&
                        profile.nilai_akhir !== undefined);

                    return (
                      <div className="space-y-3 sm:space-y-4">
                        <div>
                          <h1 className="text-sm sm:text-lg font-extrabold text-[#0E2454]">
                            Cetak & Unduh Dokumen
                          </h1>
                          <p className="hidden sm:block text-xs text-[#526077] mt-0.5">
                            Cetak surat resmi NDA, unduh hasil penilaian mentor, dan cetak sertifikat selesai magang.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4 items-stretch">
                          {/* Card 1: Cetak Dokumen NDA */}
                          <SurfaceCard className="border-[#DCE4F0] shadow-[0_4px_18px_rgba(14,36,84,0.05)] overflow-hidden flex flex-col">
                            <div className="px-4 py-3.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="w-8 h-8 rounded-xl bg-[#EEF3FA] text-[#0E2454] flex items-center justify-center shrink-0">
                                  <ShieldCheck size={16} aria-hidden="true" />
                                </span>
                                <div className="min-w-0">
                                  <h2 className="text-[13px] font-extrabold text-[#0E2454] truncate">
                                    Surat Perjanjian NDA
                                  </h2>
                                  <p className="text-[11px] text-[#526077] truncate">
                                    Dokumen kerahasiaan magang
                                  </p>
                                </div>
                              </div>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0] shrink-0">
                                <CheckCircle2 size={11} aria-hidden="true" />
                                <span>Siap</span>
                              </span>
                            </div>

                            <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                              <div className="space-y-2.5">
                                <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#475569] leading-relaxed">
                                  Cetak surat NDA resmi, tandatangani, lalu unggah salinan PDF-nya melalui menu{" "}
                                  <button
                                    type="button"
                                    onClick={() => setActiveTab("unggah")}
                                    className="font-bold text-[#1B3B82] hover:underline cursor-pointer"
                                  >
                                    Unggah Berkas
                                  </button>
                                  .
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={handlePrintNda}
                                className="w-full h-10 px-4 rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] active:scale-[0.99] text-white text-xs font-bold shadow-[0_4px_12px_rgba(14,36,84,0.18)] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                              >
                                <Printer size={14} aria-hidden="true" />
                                <span>Cetak Dokumen NDA</span>
                              </button>
                            </div>
                          </SurfaceCard>

                          {/* Card 2: Hasil Penilaian Mentor */}
                          <SurfaceCard className="border-[#DCE4F0] shadow-[0_4px_18px_rgba(14,36,84,0.05)] overflow-hidden flex flex-col">
                            <div className="px-4 py-3.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="w-8 h-8 rounded-xl bg-[#EEF3FA] text-[#0E2454] flex items-center justify-center shrink-0">
                                  <ClipboardCheck size={16} aria-hidden="true" />
                                </span>
                                <div className="min-w-0">
                                  <h2 className="text-[13px] font-extrabold text-[#0E2454] truncate">
                                    Hasil Penilaian Mentor
                                  </h2>
                                  <p className="text-[11px] text-[#526077] truncate">
                                    Nilai akhir & berkas evaluasi
                                  </p>
                                </div>
                              </div>
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border shrink-0 ${
                                  isGraded
                                    ? "bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0]"
                                    : "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]"
                                }`}
                              >
                                {isGraded ? (
                                  <CheckCircle2 size={11} aria-hidden="true" />
                                ) : (
                                  <Clock size={11} aria-hidden="true" />
                                )}
                                <span>{isGraded ? "Tersedia" : "Menunggu"}</span>
                              </span>
                            </div>

                            <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                              <div className="space-y-2.5">
                                {isGraded ? (
                                  <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5 text-xs">
                                    {profile.nilai_akhir !== null &&
                                      profile.nilai_akhir !== undefined && (
                                        <div className="flex items-center justify-between gap-2">
                                          <span className="text-[#526077] font-medium">
                                            Nilai Akhir
                                          </span>
                                          <span className="px-2 py-0.5 rounded-md bg-[#E7F6EE] text-[#006B37] font-extrabold tabular-nums">
                                            {profile.nilai_akhir}
                                          </span>
                                        </div>
                                      )}
                                    {profile.dinilai_oleh && (
                                      <p className="text-[11px] text-[#526077]">
                                        Mentor: <strong className="text-[#0F172A]">{profile.dinilai_oleh}</strong>
                                      </p>
                                    )}
                                    {profile.catatan_penilaian && (
                                      <p className="text-[11px] text-[#475569] line-clamp-3 leading-relaxed">
                                        {profile.catatan_penilaian}
                                      </p>
                                    )}
                                  </div>
                                ) : (
                                  <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#475569] leading-relaxed">
                                    {profile.penilaian_kampus_file
                                      ? "Form kampus sudah diterima. Menunggu mentor mengisi nilai dan mengunggah hasilnya."
                                      : "Unggah form penilaian dari kampus terlebih dahulu di menu Unggah Berkas."}
                                  </div>
                                )}
                              </div>

                              {profile.penilaian_hasil_file ? (
                                <a
                                  href={profile.penilaian_hasil_file}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="w-full h-10 px-4 rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] text-white text-xs font-bold shadow-[0_4px_12px_rgba(14,36,84,0.18)] inline-flex items-center justify-center gap-2 transition-colors"
                                >
                                  <Download size={14} aria-hidden="true" />
                                  <span>Unduh Hasil Penilaian</span>
                                </a>
                              ) : !profile.penilaian_kampus_file ? (
                                <button
                                  type="button"
                                  onClick={() => setActiveTab("unggah")}
                                  className="w-full h-10 px-4 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[#0E2454] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                                >
                                  <Upload size={14} aria-hidden="true" />
                                  <span>Unggah Form Kampus</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled
                                  className="w-full h-10 px-4 rounded-xl bg-[#E2E8F0] text-[#64748B] text-xs font-bold inline-flex items-center justify-center gap-2 cursor-not-allowed"
                                >
                                  <Clock size={14} aria-hidden="true" />
                                  <span>Menunggu Hasil Mentor</span>
                                </button>
                              )}
                            </div>
                          </SurfaceCard>

                          {/* Card 3: Sertifikat Selesai Magang */}
                          <SurfaceCard className="border-[#DCE4F0] shadow-[0_4px_18px_rgba(14,36,84,0.05)] overflow-hidden flex flex-col">
                            <div className="px-4 py-3.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="w-8 h-8 rounded-xl bg-[#EEF3FA] text-[#0E2454] flex items-center justify-center shrink-0">
                                  <Award size={16} aria-hidden="true" />
                                </span>
                                <div className="min-w-0">
                                  <h2 className="text-[13px] font-extrabold text-[#0E2454] truncate">
                                    Sertifikat Magang
                                  </h2>
                                  <p className="text-[11px] text-[#526077] truncate">
                                    Format A4 Landscape resmi
                                  </p>
                                </div>
                              </div>
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border shrink-0 ${
                                  certificateEligible
                                    ? "bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0]"
                                    : "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]"
                                }`}
                              >
                                {certificateEligible ? (
                                  <CheckCircle2 size={11} aria-hidden="true" />
                                ) : (
                                  <Lock size={11} aria-hidden="true" />
                                )}
                                <span>
                                  {certificateEligible ? "Siap" : "Terkunci"}
                                </span>
                              </span>
                            </div>

                            <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                              <div className="space-y-2">
                                <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs space-y-1">
                                  <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                                    Periode Magang
                                  </p>
                                  <p className="font-bold text-[#0E2454] tabular-nums">
                                    {formatCertificatePeriod(
                                      profile.tgl_mulai,
                                      profile.tgl_selesai
                                    )}
                                  </p>
                                </div>
                                {!certificateEligible && (
                                  <p className="text-[11px] text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] rounded-xl px-3 py-2 leading-relaxed font-medium">
                                    Terbuka otomatis mulai{" "}
                                    <strong>{formatDateId(profile.tgl_selesai)}</strong>.
                                  </p>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={handlePrintCertificate}
                                disabled={!certificateEligible}
                                className={`w-full h-10 px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                                  certificateEligible
                                    ? "bg-[#0E2454] hover:bg-[#1B3B82] text-white shadow-[0_4px_12px_rgba(14,36,84,0.18)] cursor-pointer"
                                    : "bg-[#E2E8F0] text-[#64748B] cursor-not-allowed"
                                }`}
                              >
                                {certificateEligible ? (
                                  <Printer size={14} aria-hidden="true" />
                                ) : (
                                  <Lock size={14} aria-hidden="true" />
                                )}
                                <span>Cetak Sertifikat</span>
                              </button>
                            </div>
                          </SurfaceCard>
                        </div>
                      </div>
                    );
                  })()}

                  {/* VIEW 2: DATA PENDAFTARAN (Profil Lengkap, CV, & Ubah Kata Sandi) */}
                  {activeTab === "profil" && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
                      <SurfaceCard className="lg:col-span-7 border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)] overflow-hidden">
                      <div className="px-3.5 sm:px-5 py-3 sm:py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#EEF3FA] text-[#0E2454] flex items-center justify-center shrink-0">
                            <User size={16} aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <h1 className="text-[13px] sm:text-sm font-extrabold text-[#0E2454] truncate">
                              Data Pendaftaran Magang
                            </h1>
                            <p className="text-[10.5px] sm:text-[11px] text-[#526077]">
                              Nomor Registrasi #{profile.id}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full border text-[10.5px] sm:text-[11px] font-bold shrink-0 ${getStatusBadgeClass(
                            profile.status_magang
                          )}`}
                        >
                          {profile.status_magang}
                        </span>
                      </div>

                      <div className="p-3.5 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5 text-xs">
                        <div className="p-2.5 sm:p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#526077]">
                            Nama Lengkap
                          </p>
                          <p className="font-bold text-[#0F172A] mt-0.5 sm:mt-1 break-words">
                            {profile.nama}
                          </p>
                        </div>

                        <div className="p-2.5 sm:p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#526077]">
                            Email Akun
                          </p>
                          <p className="font-bold text-[#0F172A] mt-0.5 sm:mt-1 break-all">
                            {profile.email || authUser?.email || "-"}
                          </p>
                        </div>

                        <div className="p-2.5 sm:p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#526077]">
                            Asal Kampus / Sekolah
                          </p>
                          <p className="font-bold text-[#0F172A] mt-0.5 sm:mt-1 break-words">
                            {profile.nama_kampus}
                          </p>
                        </div>

                        <div className="p-2.5 sm:p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#526077] flex items-center gap-1">
                            <Building2 size={11} aria-hidden="true" />
                            <span>Bidang Tujuan</span>
                          </p>
                          <p className="font-bold text-[#0E2454] mt-0.5 sm:mt-1 break-words">
                            {profile.bidang
                              ? `${profile.bidang.name} (${profile.bidang.code})`
                              : "-"}
                          </p>
                        </div>

                        <div className="p-2.5 sm:p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#526077] flex items-center gap-1">
                            <CalendarDays size={11} aria-hidden="true" />
                            <span>Periode Magang</span>
                          </p>
                          <p className="font-bold text-[#0F172A] mt-0.5 sm:mt-1 tabular-nums">
                            {formatDateId(profile.tgl_mulai)} s.d.{" "}
                            {formatDateId(profile.tgl_selesai)}
                          </p>
                        </div>

                        <div className="p-2.5 sm:p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#526077]">
                            Terdaftar Pada
                          </p>
                          <p className="font-bold text-[#0F172A] mt-0.5 sm:mt-1 tabular-nums">
                            {profile.created_at
                              ? formatIndonesianTimestamp(profile.created_at)
                              : "-"}
                          </p>
                        </div>

                        {profile.keterangan && (
                          <div className="sm:col-span-2 p-2.5 sm:p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#526077]">
                              Keterangan
                            </p>
                            <p className="font-medium text-[#334155] mt-0.5 sm:mt-1">
                              {profile.keterangan}
                            </p>
                          </div>
                        )}

                        {profile.cv_magang && (
                          <div className="sm:col-span-2 pt-0.5">
                            <a
                              href={profile.cv_magang}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-9 sm:h-10 px-4 rounded-xl bg-[#EEF3FA] hover:bg-[#DCE4F0] text-[#0E2454] text-xs font-bold transition-colors"
                            >
                              <FileText size={14} aria-hidden="true" />
                              <span>Lihat Berkas CV Terdaftar</span>
                              <ExternalLink size={12} aria-hidden="true" />
                            </a>
                          </div>
                        )}
                      </div>
                    </SurfaceCard>

                      {/* Card Keamanan Akun: Ubah Kata Sandi */}
                      <SurfaceCard className="lg:col-span-5 border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)] overflow-hidden">
                        <div className="px-3.5 sm:px-5 py-3 sm:py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center gap-2.5">
                          <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#EEF3FA] text-[#0E2454] flex items-center justify-center shrink-0">
                            <KeyRound size={16} aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <h2 className="text-[13px] sm:text-sm font-extrabold text-[#0E2454] truncate">
                              Ubah Kata Sandi
                            </h2>
                            <p className="text-[10.5px] sm:text-[11px] text-[#526077] truncate">
                              Perbarui kata sandi sementara dari email Anda
                            </p>
                          </div>
                        </div>

                        <form
                          onSubmit={handleChangePassword}
                          className="p-3.5 sm:p-5 space-y-3 text-xs"
                        >
                          {passNotice && (
                            <div
                              role={
                                passNotice.type === "error" ? "alert" : "status"
                              }
                              className={`rounded-xl px-3 py-2 text-[11px] font-semibold border ${
                                passNotice.type === "error"
                                  ? "bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]"
                                  : "bg-[#E7F6EE] border-[#BBF7D0] text-[#006B37]"
                              }`}
                            >
                              {passNotice.text}
                            </div>
                          )}

                          <div>
                            <label
                              htmlFor="portal-current-pass"
                              className="block text-[11px] font-bold text-[#1E293B] mb-1"
                            >
                              Kata Sandi Saat Ini
                            </label>
                            <div className="relative">
                              <input
                                id="portal-current-pass"
                                type={showCurrentPass ? "text" : "password"}
                                required
                                autoComplete="current-password"
                                value={currentPassword}
                                onChange={(e) =>
                                  setCurrentPassword(e.target.value)
                                }
                                placeholder="Kata sandi dari email"
                                className="w-full h-9 sm:h-10 border border-[#CBD5E1] rounded-xl pl-3 pr-9 text-xs sm:text-sm text-[#0F172A] bg-[#F8FAFC] focus:bg-white focus:border-[#1B3B82] focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  setShowCurrentPass((prev) => !prev)
                                }
                                aria-label={
                                  showCurrentPass
                                    ? "Sembunyikan kata sandi saat ini"
                                    : "Tampilkan kata sandi saat ini"
                                }
                                className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-[#64748B] hover:text-[#0F172A] flex items-center justify-center cursor-pointer"
                              >
                                {showCurrentPass ? (
                                  <EyeOff size={14} />
                                ) : (
                                  <Eye size={14} />
                                )}
                              </button>
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="portal-new-pass"
                              className="block text-[11px] font-bold text-[#1E293B] mb-1"
                            >
                              Kata Sandi Baru (Min 8 Karakter)
                            </label>
                            <div className="relative">
                              <input
                                id="portal-new-pass"
                                type={showNewPass ? "text" : "password"}
                                required
                                minLength={8}
                                autoComplete="new-password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Masukkan kata sandi baru"
                                className="w-full h-9 sm:h-10 border border-[#CBD5E1] rounded-xl pl-3 pr-9 text-xs sm:text-sm text-[#0F172A] bg-[#F8FAFC] focus:bg-white focus:border-[#1B3B82] focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => setShowNewPass((prev) => !prev)}
                                aria-label={
                                  showNewPass
                                    ? "Sembunyikan kata sandi baru"
                                    : "Tampilkan kata sandi baru"
                                }
                                className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-[#64748B] hover:text-[#0F172A] flex items-center justify-center cursor-pointer"
                              >
                                {showNewPass ? (
                                  <EyeOff size={14} />
                                ) : (
                                  <Eye size={14} />
                                )}
                              </button>
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="portal-confirm-pass"
                              className="block text-[11px] font-bold text-[#1E293B] mb-1"
                            >
                              Konfirmasi Kata Sandi Baru
                            </label>
                            <input
                              id="portal-confirm-pass"
                              type={showNewPass ? "text" : "password"}
                              required
                              minLength={8}
                              autoComplete="new-password"
                              value={confirmPassword}
                              onChange={(e) =>
                                setConfirmPassword(e.target.value)
                              }
                              placeholder="Ulangi kata sandi baru"
                              className="w-full h-9 sm:h-10 border border-[#CBD5E1] rounded-xl px-3 text-xs sm:text-sm text-[#0F172A] bg-[#F8FAFC] focus:bg-white focus:border-[#1B3B82] focus:outline-none"
                            />
                          </div>

                          <button
                            type="submit"
                            disabled={updatingPass}
                            className="w-full h-9 sm:h-10 px-4 rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] disabled:opacity-50 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                          >
                            <KeyRound size={14} aria-hidden="true" />
                            <span>
                              {updatingPass
                                ? "Menyimpan..."
                                : "Simpan Kata Sandi Baru"}
                            </span>
                          </button>
                        </form>
                      </SurfaceCard>
                    </div>
                  )}
                </>
              )}
            </main>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi cepat portal magang"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#DCE4F0] pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(14,36,84,0.08)] print:hidden"
      >
        <div className="grid grid-cols-4 h-14">
          {PORTAL_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => {
                  setActiveTab(item.id);
                  setDocNotice(null);
                }}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-bold transition-colors cursor-pointer ${
                  isActive
                    ? "text-[#0E2454]"
                    : "text-[#64748B] hover:text-[#0E2454]"
                }`}
              >
                <span
                  className={`w-8 h-6 rounded-full flex items-center justify-center transition-colors ${
                    isActive ? "bg-[#EEF3FA] text-[#0E2454]" : ""
                  }`}
                >
                  <Icon size={16} aria-hidden="true" />
                </span>
                <span className="truncate">{item.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <LogoutConfirmModal
        isOpen={logoutModalOpen}
        loading={loggingOut}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}
