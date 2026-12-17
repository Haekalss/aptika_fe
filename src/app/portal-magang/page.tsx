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
  Menu,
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

type PortalTab = "dashboard" | "profil";

const PORTAL_NAV_ITEMS: {
  id: PortalTab;
  label: string;
  icon: React.ElementType;
}[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "profil", label: "Data Pendaftaran", icon: User },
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
  const [mobileOpen, setMobileOpen] = useState(false);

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

    if (isAdmin) {
      router.replace("/admin");
      return;
    }
    if (authUser && !isMagang) {
      router.replace("/dashboard");
    }
  }, [mounted, initialized, isAdmin, isMagang, authUser, router]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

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
    <div className="min-h-dvh w-full overflow-x-clip flex flex-col bg-[#0E2454] text-[#0F172A]">
      <TriColorBar className="sticky top-0 z-50 print:hidden" />

      <div className="flex-1 min-h-0 w-full flex bg-[#0E2454]">
        {/* Mobile Backdrop */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[2px] lg:hidden print:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}

        {/* Sidebar Peserta Magang */}
        <aside
          aria-label="Navigasi Portal Peserta Magang"
          className={`fixed inset-y-0 left-0 z-50 w-[min(280px,85vw)] lg:w-[256px] bg-[#0E2454] text-white flex flex-col pb-[env(safe-area-inset-bottom)] lg:pb-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] lg:sticky lg:top-[3px] lg:h-[calc(100dvh-3px)] lg:translate-x-0 shrink-0 print:hidden ${
            mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
          }`}
        >
          <TriColorBar className="lg:hidden" />

          {/* Brand Header */}
          <div className="px-5 h-14 flex items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab("dashboard");
                setMobileOpen(false);
              }}
              className="min-w-0 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] rounded-xl"
            >
              <AptikaBrandMark variant="sidebar" />
            </button>

            {mobileOpen && (
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup menu navigasi"
                className="lg:hidden w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
              >
                <X size={17} aria-hidden="true" />
              </button>
            )}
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
                        setMobileOpen(false);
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
              onClick={() => {
                setMobileOpen(false);
                setLogoutModalOpen(true);
              }}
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
            <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-7 h-12 sm:h-14 flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  aria-label="Buka menu navigasi"
                  className="lg:hidden h-8 px-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center gap-1.5 text-[11px] font-bold shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
                >
                  <Menu size={15} aria-hidden="true" />
                  <span>Menu</span>
                </button>

                <nav
                  aria-label="Lokasi dan waktu"
                  className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1 text-[11px] sm:text-[13px]"
                >
                  {activeTab === "profil" ? (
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
                        Data Pendaftaran
                      </span>
                    </>
                  ) : (
                    <PortalLiveClock />
                  )}
                </nav>
              </div>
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
            <main className="px-3 sm:px-6 lg:px-7 py-3.5 sm:py-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] max-w-[1360px] w-full mx-auto space-y-3.5 sm:space-y-5">
              {loading ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="h-[320px] rounded-2xl bg-white border border-[#DCE4F0] animate-pulse" />
                  <div className="h-[320px] rounded-2xl bg-white border border-[#DCE4F0] animate-pulse" />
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

                  {/* VIEW 1: DASHBOARD (Fokus 4 Dokumen Utama: NDA, DPMPT, Penilaian Kampus, Sertifikat) */}
                  {activeTab === "dashboard" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-5 items-stretch">
                      {/* Card 1: Dokumen NDA */}
                      <SurfaceCard className="border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)] overflow-hidden flex flex-col">
                        <div className="px-3.5 sm:px-5 py-3 sm:py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#EEF3FA] text-[#0E2454] flex items-center justify-center shrink-0">
                              <ShieldCheck size={16} aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <h1 className="text-[13px] sm:text-sm font-extrabold text-[#0E2454] truncate">
                                Surat Perjanjian NDA
                              </h1>
                              <p className="text-[10.5px] sm:text-[11px] text-[#526077] truncate">
                                Perjanjian Larangan Pengungkapan & Kerahasiaan
                              </p>
                            </div>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10.5px] sm:text-[11px] font-bold border shrink-0 ${
                              profile.nda_file
                                ? "bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0]"
                                : "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]"
                            }`}
                          >
                            {profile.nda_file ? (
                              <CheckCircle2 size={11} aria-hidden="true" />
                            ) : (
                              <Clock size={11} aria-hidden="true" />
                            )}
                            <span>
                              {profile.nda_file ? "Lengkap" : "Belum Unggah"}
                            </span>
                          </span>
                        </div>

                        <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between gap-3.5 sm:gap-4">
                          <div className="space-y-2 sm:space-y-2.5">
                            <button
                              type="button"
                              onClick={handlePrintNda}
                              className="w-full h-10 sm:h-11 px-3.5 sm:px-4 rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] active:scale-[0.99] text-white text-xs font-bold shadow-[0_6px_16px_rgba(14,36,84,0.2)] inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
                            >
                              <Printer
                                size={15}
                                aria-hidden="true"
                                className="text-[#FACC15]"
                              />
                              <span>Cetak Dokumen NDA</span>
                            </button>

                            {profile.nda_file && (
                              <a
                                href={profile.nda_file}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full h-9 sm:h-10 px-3.5 rounded-xl bg-[#E7F6EE] hover:bg-[#D1FAE5] border border-[#BBF7D0] text-[#006B37] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
                              >
                                <FileCheck2 size={14} aria-hidden="true" />
                                <span>Lihat PDF NDA Tersimpan</span>
                                <ExternalLink size={12} aria-hidden="true" />
                              </a>
                            )}
                          </div>

                          <form
                            onSubmit={handleUploadNda}
                            className="pt-3 sm:pt-4 border-t border-[#E2E8F0] space-y-2"
                          >
                            <label
                              htmlFor="portal-nda-upload"
                              className="block text-[11px] sm:text-xs font-bold text-[#0E2454]"
                            >
                              Unggah Salinan NDA Bertanda Tangan (PDF, Maks 10MB)
                            </label>
                            <div className="flex flex-col sm:flex-row gap-2">
                              <input
                                id="portal-nda-upload"
                                type="file"
                                accept=".pdf,application/pdf"
                                onChange={(e) =>
                                  setNdaFile(e.target.files?.[0] || null)
                                }
                                className="flex-1 min-w-0 h-9 sm:h-10 text-[11px] sm:text-xs text-[#475569] file:mr-2 file:h-full file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-[#EEF3FA] file:text-[#0E2454] hover:file:bg-[#DCE4F0] cursor-pointer border border-[#DCE4F0] rounded-xl p-1 bg-[#F8FAFC]"
                              />
                              <button
                                type="submit"
                                disabled={uploadingNda || !ndaFile}
                                className="w-full sm:w-auto h-9 sm:h-10 px-4 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3FA] border border-[#DCE4F0] text-[#0E2454] disabled:opacity-50 disabled:cursor-not-allowed text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                              >
                                <Upload size={13} aria-hidden="true" />
                                <span>
                                  {uploadingNda ? "Mengunggah..." : "Unggah"}
                                </span>
                              </button>
                            </div>
                          </form>
                        </div>
                      </SurfaceCard>

                      {/* Card 2: Dokumen DPMPT */}
                      <SurfaceCard className="border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)] overflow-hidden flex flex-col">
                        <div className="px-3.5 sm:px-5 py-3 sm:py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#E0F2FE] text-[#0369A1] flex items-center justify-center shrink-0">
                              <FileBadge2 size={16} aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <h2 className="text-[13px] sm:text-sm font-extrabold text-[#0E2454] truncate">
                                Dokumen DPMPT
                              </h2>
                              <p className="text-[10.5px] sm:text-[11px] text-[#526077] truncate">
                                Surat Izin / Rekomendasi Magang DPMPT
                              </p>
                            </div>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10.5px] sm:text-[11px] font-bold border shrink-0 ${
                              profile.dpmpt_file
                                ? "bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0]"
                                : "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]"
                            }`}
                          >
                            {profile.dpmpt_file ? (
                              <CheckCircle2 size={11} aria-hidden="true" />
                            ) : (
                              <Clock size={11} aria-hidden="true" />
                            )}
                            <span>
                              {profile.dpmpt_file ? "Lengkap" : "Belum Unggah"}
                            </span>
                          </span>
                        </div>

                        <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between gap-3.5 sm:gap-4">
                          <div className="space-y-2 sm:space-y-2.5">
                            {profile.dpmpt_file ? (
                              <a
                                href={profile.dpmpt_file}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full h-9 sm:h-10 px-3.5 rounded-xl bg-[#E7F6EE] hover:bg-[#D1FAE5] border border-[#BBF7D0] text-[#006B37] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
                              >
                                <FileCheck2 size={14} aria-hidden="true" />
                                <span>Lihat Berkas DPMPT Tersimpan</span>
                                <ExternalLink size={12} aria-hidden="true" />
                              </a>
                            ) : (
                              <p className="text-[11px] sm:text-xs text-[#526077] bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-3 py-2.5 leading-relaxed">
                                Unggah surat rekomendasi atau izin magang dari
                                DPMPT sebagai kelengkapan administrasi peserta.
                              </p>
                            )}
                          </div>

                          <form
                            onSubmit={handleUploadDpmpt}
                            className="pt-3 sm:pt-4 border-t border-[#E2E8F0] space-y-2"
                          >
                            <label
                              htmlFor="portal-dpmpt-upload"
                              className="block text-[11px] sm:text-xs font-bold text-[#0E2454]"
                            >
                              {profile.dpmpt_file
                                ? "Ganti Berkas DPMPT (PDF/JPG/PNG, Maks 10MB)"
                                : "Unggah Berkas DPMPT (PDF/JPG/PNG, Maks 10MB)"}
                            </label>
                            <div className="flex flex-col sm:flex-row gap-2">
                              <input
                                id="portal-dpmpt-upload"
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                                onChange={(e) =>
                                  setDpmptFile(e.target.files?.[0] || null)
                                }
                                className="flex-1 min-w-0 h-9 sm:h-10 text-[11px] sm:text-xs text-[#475569] file:mr-2 file:h-full file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-[#EEF3FA] file:text-[#0E2454] hover:file:bg-[#DCE4F0] cursor-pointer border border-[#DCE4F0] rounded-xl p-1 bg-[#F8FAFC]"
                              />
                              <button
                                type="submit"
                                disabled={uploadingDpmpt || !dpmptFile}
                                className="w-full sm:w-auto h-9 sm:h-10 px-4 rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] text-white disabled:opacity-50 disabled:cursor-not-allowed text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                              >
                                <Upload size={13} aria-hidden="true" />
                                <span>
                                  {uploadingDpmpt ? "Mengunggah..." : "Unggah"}
                                </span>
                              </button>
                            </div>
                          </form>
                        </div>
                      </SurfaceCard>

                      {/* Card 3: Penilaian Magang Kampus */}
                      <SurfaceCard className="border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)] overflow-hidden flex flex-col">
                        <div className="px-3.5 sm:px-5 py-3 sm:py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#FEF3C7] text-[#92400E] flex items-center justify-center shrink-0">
                              <ClipboardCheck size={16} aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <h2 className="text-[13px] sm:text-sm font-extrabold text-[#0E2454] truncate">
                                Penilaian Magang Kampus
                              </h2>
                              <p className="text-[10.5px] sm:text-[11px] text-[#526077] truncate">
                                Unggah Form Kampus & Unduh Hasil Nilai Mentor
                              </p>
                            </div>
                          </div>
                          {(() => {
                            const isGraded =
                              Boolean(profile.penilaian_hasil_file) ||
                              profile.nilai_akhir !== null &&
                                profile.nilai_akhir !== undefined;
                            const isWaiting =
                              !isGraded && Boolean(profile.penilaian_kampus_file);
                            return (
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10.5px] sm:text-[11px] font-bold border shrink-0 ${
                                  isGraded
                                    ? "bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0]"
                                    : isWaiting
                                    ? "bg-[#E0F2FE] text-[#0369A1] border-[#BAE6FD]"
                                    : "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]"
                                }`}
                              >
                                {isGraded ? (
                                  <CheckCircle2 size={11} aria-hidden="true" />
                                ) : (
                                  <Clock size={11} aria-hidden="true" />
                                )}
                                <span>
                                  {isGraded
                                    ? "Sudah Dinilai"
                                    : isWaiting
                                    ? "Menunggu Mentor"
                                    : "Belum Unggah"}
                                </span>
                              </span>
                            );
                          })()}
                        </div>

                        <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between gap-3.5 sm:gap-4">
                          <div className="space-y-2.5">
                            {(profile.nilai_akhir !== null &&
                              profile.nilai_akhir !== undefined) ||
                            profile.penilaian_hasil_file ? (
                              <div className="rounded-xl bg-[#E7F6EE] border border-[#BBF7D0] p-3 space-y-2">
                                <div className="flex items-center justify-between gap-2 text-xs">
                                  <span className="font-bold text-[#006B37]">
                                    Hasil Penilaian Mentor
                                  </span>
                                  {profile.nilai_akhir !== null &&
                                    profile.nilai_akhir !== undefined && (
                                      <span className="px-2.5 py-0.5 rounded-lg bg-[#006B37] text-white font-extrabold tabular-nums text-xs">
                                        Nilai: {profile.nilai_akhir}
                                      </span>
                                    )}
                                </div>
                                {profile.catatan_penilaian && (
                                  <p className="text-[11px] text-[#065F46] leading-relaxed">
                                    {profile.catatan_penilaian}
                                  </p>
                                )}
                                {profile.dinilai_oleh && (
                                  <p className="text-[10.5px] text-[#047857] font-medium">
                                    Dinilai oleh {profile.dinilai_oleh}
                                    {profile.dinilai_at
                                      ? ` (${formatDateId(profile.dinilai_at)})`
                                      : ""}
                                  </p>
                                )}
                                {profile.penilaian_hasil_file && (
                                  <a
                                    href={profile.penilaian_hasil_file}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full h-9 sm:h-10 px-3.5 rounded-xl bg-[#006B37] hover:bg-[#00552B] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
                                  >
                                    <Download size={14} aria-hidden="true" />
                                    <span>Unduh File Penilaian dari Mentor</span>
                                    <ExternalLink size={12} aria-hidden="true" />
                                  </a>
                                )}
                              </div>
                            ) : profile.penilaian_kampus_file ? (
                              <div className="rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] px-3 py-2.5 text-[11px] sm:text-xs text-[#0369A1] font-medium leading-relaxed">
                                Form penilaian kampus Anda sudah diterima.
                                Menunggu mentor mengisi nilai dan mengunggah
                                kembali berkas hasil penilaian.
                              </div>
                            ) : (
                              <p className="text-[11px] sm:text-xs text-[#526077] bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-3 py-2.5 leading-relaxed">
                                Unggah berkas form penilaian dari kampus Anda
                                (PDF, Word, Excel, atau gambar) agar mentor
                                dapat mengisi dan mengembalikan hasil nilainya.
                              </p>
                            )}

                            {profile.penilaian_kampus_file && (
                              <a
                                href={profile.penilaian_kampus_file}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full h-9 px-3.5 rounded-xl bg-[#EEF3FA] hover:bg-[#DCE4F0] text-[#0E2454] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
                              >
                                <FileText size={14} aria-hidden="true" />
                                <span>Lihat Form Kampus Terunggah</span>
                                <ExternalLink size={12} aria-hidden="true" />
                              </a>
                            )}
                          </div>

                          <form
                            onSubmit={handleUploadPenilaianKampus}
                            className="pt-3 sm:pt-4 border-t border-[#E2E8F0] space-y-2"
                          >
                            <label
                              htmlFor="portal-penilaian-upload"
                              className="block text-[11px] sm:text-xs font-bold text-[#0E2454]"
                            >
                              {profile.penilaian_kampus_file
                                ? "Ganti Form Penilaian Kampus (Maks 10MB)"
                                : "Unggah Form Penilaian Kampus (Maks 10MB)"}
                            </label>
                            <div className="flex flex-col sm:flex-row gap-2">
                              <input
                                id="portal-penilaian-upload"
                                type="file"
                                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                                onChange={(e) =>
                                  setPenilaianKampusFile(
                                    e.target.files?.[0] || null
                                  )
                                }
                                className="flex-1 min-w-0 h-9 sm:h-10 text-[11px] sm:text-xs text-[#475569] file:mr-2 file:h-full file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-[#EEF3FA] file:text-[#0E2454] hover:file:bg-[#DCE4F0] cursor-pointer border border-[#DCE4F0] rounded-xl p-1 bg-[#F8FAFC]"
                              />
                              <button
                                type="submit"
                                disabled={
                                  uploadingPenilaian || !penilaianKampusFile
                                }
                                className="w-full sm:w-auto h-9 sm:h-10 px-4 rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] text-white disabled:opacity-50 disabled:cursor-not-allowed text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                              >
                                <Upload size={13} aria-hidden="true" />
                                <span>
                                  {uploadingPenilaian
                                    ? "Mengunggah..."
                                    : "Unggah"}
                                </span>
                              </button>
                            </div>
                          </form>
                        </div>
                      </SurfaceCard>

                      {/* Card 4: Sertifikat Surat Selesai Magang */}
                      <SurfaceCard className="border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)] overflow-hidden flex flex-col">
                        <div className="px-3.5 sm:px-5 py-3 sm:py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#E7F6EE] text-[#006B37] flex items-center justify-center shrink-0">
                              <Award size={16} aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <h2 className="text-[13px] sm:text-sm font-extrabold text-[#0E2454] truncate">
                                Sertifikat Selesai Magang
                              </h2>
                              <p className="text-[10.5px] sm:text-[11px] text-[#526077] truncate">
                                Format Resmi A4 Landscape Diskominfo Jabar
                              </p>
                            </div>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10.5px] sm:text-[11px] font-bold border shrink-0 ${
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
                              {certificateEligible ? "Siap Cetak" : "Terkunci"}
                            </span>
                          </span>
                        </div>

                        <div className="p-3.5 sm:p-5 flex-1 flex flex-col justify-between gap-3.5 sm:gap-4">
                          <div className="space-y-2.5 sm:space-y-3">
                            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-3 text-[11px] sm:text-xs">
                              <span className="text-[#526077] font-medium shrink-0">
                                Periode Kerja Praktek
                              </span>
                              <span className="font-bold text-[#0E2454] tabular-nums sm:text-right">
                                {formatCertificatePeriod(
                                  profile.tgl_mulai,
                                  profile.tgl_selesai
                                )}
                              </span>
                            </div>

                            {!certificateEligible && (
                              <p className="text-[11px] sm:text-xs text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] rounded-xl px-3 py-2 leading-relaxed font-medium">
                                Tombol cetak sertifikat otomatis terbuka mulai
                                tanggal selesai magang (
                                <strong className="font-extrabold">
                                  {formatDateId(profile.tgl_selesai)}
                                </strong>
                                ).
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={handlePrintCertificate}
                            disabled={!certificateEligible}
                            className={`w-full h-10 sm:h-11 px-3.5 sm:px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                              certificateEligible
                                ? "bg-[#006B37] hover:bg-[#00552B] text-white shadow-[0_6px_16px_rgba(0,107,55,0.22)] cursor-pointer"
                                : "bg-[#E2E8F0] text-[#475569] cursor-not-allowed"
                            }`}
                          >
                            {certificateEligible ? (
                              <Printer size={15} aria-hidden="true" />
                            ) : (
                              <Lock size={14} aria-hidden="true" />
                            )}
                            <span>Cetak Sertifikat Selesai Magang</span>
                          </button>
                        </div>
                      </SurfaceCard>
                    </div>
                  )}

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

      <LogoutConfirmModal
        isOpen={logoutModalOpen}
        loading={loggingOut}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}
