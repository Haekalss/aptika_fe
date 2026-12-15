"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  FileText,
  Eye,
  EyeOff,
  AlertCircle,
  Info,
  Loader2,
} from "lucide-react";
import { AptikaBrandMark, TriColorBar } from "@/components/atomic";
import { Modal } from "@/components/ui/Modal";
import { TransitionLink } from "@/components/ui/PageTransition";
import { MagangRegistrationPanel } from "@/components/auth/MagangRegistrationPanel";
import { login } from "@/services/api";
import { useAuthStore } from "@/store/useAuthStore";

export default function Home() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showForgotHelp, setShowForgotHelp] = useState(false);
  const [isMagangOpen, setIsMagangOpen] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);

    try {
      const data = (await login(email.trim(), password)) as {
        token?: string;
        access_token?: string;
        user?: { role?: string; name?: string };
        data?: {
          token?: string;
          access_token?: string;
          user?: { role?: string; name?: string };
        };
      };
      const token =
        data.token ||
        data.access_token ||
        data?.data?.token ||
        data?.data?.access_token ||
        "dummy-token-aptika";
      const loggedUser = data.user || data?.data?.user;
      localStorage.setItem("token", token);
      localStorage.setItem(
        "user",
        JSON.stringify(loggedUser || { name: "User APTIKA Tools" })
      );
      document.cookie = `token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
      await useAuthStore.getState().fetchProfile();

      const authState = useAuthStore.getState();
      const resolvedRole = loggedUser?.role || authState.user?.role;
      const isAdmin = resolvedRole === "admin" || authState.isAdminAptika;

      if (isAdmin) {
        router.push("/admin");
      } else if (resolvedRole === "magang") {
        router.push("/portal-magang");
      } else {
        router.push("/dashboard");
      }
    } catch (err: unknown) {
      const apiErr = err as {
        code?: string;
        response?: { data?: { message?: string } };
      };
      const serverMessage = apiErr?.response?.data?.message;
      if (serverMessage) {
        setLoginError(serverMessage);
      } else if (apiErr?.code === "ERR_NETWORK" || !apiErr?.response) {
        setLoginError(
          "Server tidak dapat dihubungi. Pastikan koneksi dan layanan API aktif, lalu coba lagi."
        );
      } else {
        setLoginError("Username/email atau kata sandi tidak sesuai.");
      }
    } finally {
      setLoginLoading(false);
    }
  };

  return (
    <main className="min-h-dvh lg:h-dvh overflow-x-clip lg:overflow-hidden w-full bg-[#0A1E4D] text-white relative flex flex-col lg:flex-row items-center justify-center px-3.5 py-4 sm:p-6 lg:p-10">
      {/* Full-Viewport Cinematic Diskominfo Building Background */}
      <img
        src="/bg-login.png"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-[70%_55%] login-building-pan brightness-[0.42] pointer-events-none select-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-[#08173D]/95 via-[#0E2454]/80 to-[#1B3B82]/70 pointer-events-none"
      />

      {/* ── 2-COLUMN EDITORIAL PORTAL HERO (Zero-Scroll 100dvh on Desktop, Focused Stack on Mobile) ── */}
      <div
        className={`relative z-10 w-full max-w-[1140px] grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isLeaving ? "opacity-0 -translate-y-2" : "opacity-100 translate-y-0"
        }`}
      >
        {/* LEFT HERO COPY: Desktop editorial column (hidden on mobile/tablet so login stays above the fold without duplicate branding) */}
        <section
          aria-label="Identitas Portal Diskominfo Jawa Barat"
          aria-hidden={isMagangOpen}
          className={`hidden lg:block lg:col-span-6 space-y-6 select-none transition-all duration-500 ease-out ${
            isMagangOpen
              ? "opacity-0 scale-[0.98] pointer-events-none"
              : "opacity-100 scale-100"
          }`}
        >
          <AptikaBrandMark variant="hero" />

          <TriColorBar variant="pills" />

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-extrabold text-white leading-[1.15] tracking-tight">
              Ruang Kerja Digital Terpadu
            </h1>
            <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed max-w-md">
              Satu portal untuk pengelolaan administrasi surat, indikator kinerja IKI, tata kelola keamanan SMKI, dan kolaborasi tim Diskominfo Jawa Barat.
            </p>
          </div>

          <p className="text-xs text-[#94A3B8] pt-2">
            © {new Date().getFullYear()} Diskominfo Provinsi Jawa Barat
          </p>
        </section>

        {/* RIGHT LOGIN CARD: Full-focus card on mobile/tablet, right column on desktop */}
        <section
          aria-label="Masuk APTIKA Tools"
          aria-hidden={isMagangOpen}
          className={`relative overflow-hidden w-full lg:col-span-6 lg:ml-auto max-w-[420px] sm:max-w-[460px] mx-auto bg-white text-[#0F172A] rounded-[18px] sm:rounded-[24px] shadow-[0_24px_60px_rgba(0,0,0,0.35)] p-4 sm:p-8 transition-all duration-500 ease-out ${
            isMagangOpen
              ? "opacity-0 scale-[0.98] pointer-events-none"
              : "opacity-100 scale-100"
          }`}
        >
          <div className="w-full">
            <div className="lg:hidden mb-3.5 space-y-2.5">
              <AptikaBrandMark variant="mobile" />
              <TriColorBar variant="pills" />
            </div>

              <div className="mb-3.5 sm:mb-5">
                <h2 className="text-lg sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
                  Masuk Portal
                </h2>
                <p className="text-[11px] sm:text-xs text-[#64748B] mt-0.5 sm:mt-1">
                  Gunakan akun pegawai Diskominfo Jabar atau akun peserta magang Anda.
                </p>
              </div>

              {loginError && (
                <div
                  role="alert"
                  className="mb-3.5 p-2.5 sm:p-3 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2 text-red-700 text-[11px] sm:text-xs font-medium"
                >
                  <AlertCircle size={14} className="shrink-0 mt-0.5 text-red-600" />
                  <span>{loginError}</span>
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-3 sm:space-y-4">
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-[11px] sm:text-xs font-semibold text-[#334155] mb-1 sm:mb-1.5"
                  >
                    Username atau Email
                  </label>
                  <input
                    id="login-email"
                    type="text"
                    required
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@jabarprov.go.id"
                    className="w-full h-10 sm:h-11 px-3 sm:px-3.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-xs sm:text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B82] transition-colors"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1 sm:mb-1.5">
                    <label
                      htmlFor="login-password"
                      className="block text-[11px] sm:text-xs font-semibold text-[#334155]"
                    >
                      Kata Sandi
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowForgotHelp(true)}
                      className="text-[11px] sm:text-xs font-semibold text-[#1B3B82] hover:underline cursor-pointer"
                    >
                      Lupa kata sandi?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPass ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      className="w-full h-10 sm:h-11 pl-3 sm:pl-3.5 pr-10 sm:pr-11 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-xs sm:text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B82] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label={
                        showPass ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
                      }
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-[#64748B] hover:text-[#0F172A] flex items-center justify-center cursor-pointer"
                    >
                      {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full h-10 sm:h-11 rounded-xl bg-[#1B3B82] hover:bg-[#142C61] disabled:opacity-70 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
                >
                  {loginLoading ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      <span>Memverifikasi...</span>
                    </>
                  ) : (
                    <span>Masuk</span>
                  )}
                </button>
              </form>

              <div className="mt-4 sm:mt-5">
                <div className="flex items-center gap-2.5 sm:gap-3 mb-3 sm:mb-4">
                  <span className="flex-1 h-px bg-[#E2E8F0]" />
                  <span className="text-[10px] sm:text-[11px] font-medium text-[#64748B]">
                    atau layanan publik
                  </span>
                  <span className="flex-1 h-px bg-[#E2E8F0]" />
                </div>

                <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsMagangOpen(true)}
                    className="h-9 sm:h-10 px-2.5 sm:px-3 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] active:scale-[0.99] border border-[#E2E8F0] text-[#0F172A] text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition-all cursor-pointer"
                  >
                    <GraduationCap
                      size={14}
                      aria-hidden="true"
                      className="text-[#007A42] shrink-0"
                    />
                    <span className="truncate">Daftar Magang</span>
                  </button>

                  <TransitionLink
                    href="/form-perubahan-it"
                    onBeforeNavigate={() => setIsLeaving(true)}
                    className="h-9 sm:h-10 px-2.5 sm:px-3 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] active:scale-[0.99] border border-[#E2E8F0] text-[#0F172A] text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition-all"
                  >
                    <FileText
                      size={14}
                      aria-hidden="true"
                      className="text-[#1B3B82] shrink-0"
                    />
                    <span className="truncate">Pengajuan RFC</span>
                  </TransitionLink>
                </div>
              </div>
          </div>
        </section>

        <p
          aria-hidden={isMagangOpen}
          className={`lg:hidden text-center text-[11px] text-[#CBD5E1]/80 transition-opacity duration-300 ${
            isMagangOpen ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
        >
          © {new Date().getFullYear()} Diskominfo Provinsi Jawa Barat
        </p>
      </div>

      {/* ── CENTERED MAGANG REGISTRATION OVERLAY (Viewport-Fixed, Mobile-Scrollable) ── */}
      <div
        aria-hidden={!isMagangOpen}
        className={`fixed inset-0 z-20 flex items-center justify-center p-3 sm:p-6 transition-all duration-500 ease-out ${
          isMagangOpen
            ? "opacity-100 scale-100 pointer-events-auto"
            : "opacity-0 scale-[0.98] pointer-events-none"
        }`}
      >
        <div className="relative w-full max-w-[680px] h-[92dvh] sm:h-auto sm:max-h-[90dvh] bg-white text-[#0F172A] rounded-[20px] sm:rounded-[24px] shadow-[0_24px_60px_rgba(0,0,0,0.35)] overflow-hidden flex flex-col">
          <MagangRegistrationPanel
            isOpen={isMagangOpen}
            onBack={() => setIsMagangOpen(false)}
            onProceedToLogin={(registeredEmail) => {
              setEmail(registeredEmail);
              setPassword("");
              setLoginError("");
              setIsMagangOpen(false);
            }}
          />
        </div>
      </div>

      <Modal
        isOpen={showForgotHelp}
        onClose={() => setShowForgotHelp(false)}
        title="Bantuan Akses Akun"
      >
        <div className="flex items-start gap-3 text-xs text-[#334155] leading-relaxed">
          <Info size={18} className="text-[#1B3B82] shrink-0 mt-0.5" />
          <p>
            Untuk reset kata sandi atau pembuatan akun pegawai baru, silakan hubungi Administrator Bidang APTIKA Diskominfo Provinsi Jawa Barat.
          </p>
        </div>
      </Modal>
    </main>
  );
}
