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
      const data: any = await login(email.trim(), password);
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
      const isAdmin =
        loggedUser?.role === "admin" ||
        authState.user?.role === "admin" ||
        authState.isAdminAptika;

      router.push(isAdmin ? "/admin" : "/dashboard");
    } catch (err: any) {
      const serverMessage = err?.response?.data?.message;
      if (serverMessage) {
        setLoginError(serverMessage);
      } else if (err?.code === "ERR_NETWORK" || !err?.response) {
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
    <main className="min-h-[100dvh] lg:h-[100dvh] lg:overflow-hidden w-full bg-[#F1F5FB] text-[#0F172A] flex items-center justify-center p-4 sm:p-6">
      {/* ── SINGLE CENTERED FLOATING PORTAL CARD (Smooth Sliding Transition: Login <-> Magang / RFC) ── */}
      <div
        className={`relative w-full max-w-[960px] lg:h-[min(580px,calc(100dvh-48px))] bg-white rounded-[28px] shadow-[0_24px_70px_rgba(27,59,130,0.12)] border border-white p-3 sm:p-3.5 overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isLeaving ? "opacity-0 -translate-y-3 scale-[0.985]" : "opacity-100 translate-y-0 scale-100"
        }`}
      >
        {/* ── VIEW 1: LOGIN ── */}
        <div
          aria-hidden={isMagangOpen}
          className={`w-full h-full grid grid-cols-1 lg:grid-cols-12 gap-0 ${
            isMagangOpen ? "pointer-events-none select-none" : ""
          }`}
        >
          {/* LEFT VISUAL PANEL (~45%): Clean Cinematic Diskominfo Building Photo */}
          <section
            aria-label="Identitas Portal Diskominfo Jawa Barat"
            className={`hidden lg:flex lg:col-span-5 h-full min-h-0 relative rounded-[22px] overflow-hidden flex-col justify-between p-7 pb-10 xl:p-8 xl:pb-11 bg-[#0A1E4D] text-white select-none transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isMagangOpen
                ? "-translate-x-10 opacity-0 delay-0"
                : "translate-x-0 opacity-100 delay-[100ms]"
            }`}
          >
            <img
              src="/bg-login.png"
              alt="Gedung Diskominfo Provinsi Jawa Barat"
              width={1920}
              height={1080}
              fetchPriority="high"
              className="absolute inset-0 w-full h-full object-cover object-[70%_55%] login-building-pan blur-[1.5px] brightness-90 pointer-events-none select-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#08173D]/95 via-[#0F2A6B]/55 to-[#08173D]/40 pointer-events-none"
            />

            {/* Top-Left Primary App Logo (APTIKA) */}
            <div className="relative z-10 flex items-center gap-3">
              <img
                src="/logo-aptika.png"
                alt="Logo APTIKA Tools"
                width={36}
                height={36}
                className="w-9 h-9 rounded-xl object-cover shadow-md"
              />
            </div>

            <div className="relative z-10 max-w-[310px]">
              <div aria-hidden="true" className="flex items-center gap-1.5 mb-3.5">
                <span className="w-8 h-1 rounded-full bg-[#38BDF8]" />
                <span className="w-5 h-1 rounded-full bg-[#00A859]" />
                <span className="w-3.5 h-1 rounded-full bg-[#FACC15]" />
              </div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 rounded-full bg-white/95 p-0.5 shadow-sm flex items-center justify-center shrink-0">
                  <img
                    src="/logo-jabar.png"
                    alt="Lambang Provinsi Jawa Barat"
                    width={18}
                    height={18}
                    className="w-full h-full object-contain"
                  />
                </div>
                <p className="text-xs font-medium text-white/90 tracking-wide">
                  Diskominfo Provinsi Jawa Barat
                </p>
              </div>
              <h2 className="text-2xl xl:text-[26px] font-bold text-white leading-[1.22] tracking-tight">
                Akses cepat ruang kerja digital terpadu
              </h2>
            </div>
          </section>

          {/* RIGHT FORM PANEL (~55%): Clean Airy Minimalist Login */}
          <section
            aria-label="Formulir Masuk APTIKA Tools"
            className={`lg:col-span-7 h-full min-h-0 flex flex-col justify-center px-5 py-6 sm:px-10 lg:px-12 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isMagangOpen
                ? "-translate-x-10 opacity-0 delay-[60ms]"
                : "translate-x-0 opacity-100 delay-[180ms]"
            }`}
          >
            <div className="w-full max-w-[360px] mx-auto">
              <div className="flex items-center gap-2.5 mb-4">
                <img
                  src="/logo-aptika.png"
                  alt="Logo APTIKA Tools"
                  width={28}
                  height={28}
                  className="w-7 h-7 rounded-lg object-cover lg:hidden"
                />
                <div className="flex items-center gap-1" aria-hidden="true">
                  <span className="w-5 h-1.5 rounded-full bg-[#1B3B82]" />
                  <span className="w-3 h-1.5 rounded-full bg-[#008444]" />
                  <span className="w-2 h-1.5 rounded-full bg-[#EAB308]" />
                </div>
                <span className="text-xs font-bold text-[#1B3B82] tracking-wide">
                  APTIKA Tools
                </span>
              </div>

              <div className="mb-5">
                <h1 className="text-2xl font-extrabold text-[#0F172A] tracking-tight">
                  Masuk ke akun
                </h1>
                <p className="text-xs sm:text-[13px] text-[#64748B] mt-1 leading-relaxed">
                  Kelola administrasi surat, tugas digital, dan dokumen kerja
                  dalam satu portal terpadu.
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-3.5" noValidate>
                {loginError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-medium"
                  >
                    <AlertCircle
                      size={15}
                      aria-hidden="true"
                      className="text-red-600 shrink-0 mt-0.5"
                    />
                    <span>{loginError}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-semibold text-[#1E293B] mb-1.5"
                  >
                    Username atau Email
                  </label>
                  <input
                    id="login-email"
                    name="email"
                    type="text"
                    autoComplete="username"
                    placeholder="nama@jabarprov.go.id"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    tabIndex={isMagangOpen ? -1 : 0}
                    suppressHydrationWarning
                    className="w-full h-11 px-3.5 rounded-xl border border-[#CBD5E1] bg-white text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-all hover:border-[#94A3B8] focus:border-[#1B3B82] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-[#1E293B] mb-1.5"
                  >
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      name="password"
                      type={showPass ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Masukkan kata sandi"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      tabIndex={isMagangOpen ? -1 : 0}
                      suppressHydrationWarning
                      className="w-full h-11 pl-3.5 pr-11 rounded-xl border border-[#CBD5E1] bg-white text-sm text-[#0F172A] placeholder:text-[#94A3B8] transition-all hover:border-[#94A3B8] focus:border-[#1B3B82] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]/20"
                    />
                    <button
                      type="button"
                      tabIndex={isMagangOpen ? -1 : 0}
                      onClick={() => setShowPass((prev) => !prev)}
                      aria-label={showPass ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                      className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
                    >
                      {showPass ? (
                        <EyeOff size={17} aria-hidden="true" />
                      ) : (
                        <Eye size={17} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loginLoading}
                  tabIndex={isMagangOpen ? -1 : 0}
                  className="w-full h-11 mt-1 px-5 bg-[#1B3B82] hover:bg-[#142C61] active:scale-[0.99] text-white text-sm font-semibold rounded-xl shadow-[0_8px_20px_rgba(27,59,130,0.28)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1B3B82]"
                >
                  {loginLoading ? (
                    <>
                      <Loader2 size={17} aria-hidden="true" className="animate-spin" />
                      <span>Memverifikasi...</span>
                    </>
                  ) : (
                    <span>Masuk</span>
                  )}
                </button>
              </form>

              <div className="relative my-5 text-center">
                <div aria-hidden="true" className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#E2E8F0]" />
                </div>
                <span className="relative bg-white px-3 text-[11px] font-medium text-[#94A3B8]">
                  atau layanan publik
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  tabIndex={isMagangOpen ? -1 : 0}
                  onClick={() => setIsMagangOpen(true)}
                  className="h-10 px-3 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#1E293B] text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008444]"
                >
                  <GraduationCap size={15} aria-hidden="true" className="text-[#008444] shrink-0" />
                  <span>Daftar Magang</span>
                </button>

                <TransitionLink
                  href="/form-perubahan-it"
                  tabIndex={isMagangOpen ? -1 : 0}
                  onBeforeNavigate={() => setIsLeaving(true)}
                  className="h-10 px-3 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#1E293B] text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
                >
                  <FileText size={15} aria-hidden="true" className="text-[#1B3B82] shrink-0" />
                  <span>Pengajuan RFC</span>
                </TransitionLink>
              </div>

              <div className="mt-4 text-center">
                <button
                  type="button"
                  tabIndex={isMagangOpen ? -1 : 0}
                  onClick={() => setShowForgotHelp(true)}
                  className="text-xs text-[#64748B] hover:text-[#1B3B82] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82] rounded"
                >
                  Lupa kata sandi?{" "}
                  <span className="font-semibold text-[#1B3B82]">Hubungi Admin</span>
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* ── VIEW 2: MODULAR MAGANG REGISTRATION ORGANISM ── */}
        <MagangRegistrationPanel
          isOpen={isMagangOpen}
          onBack={() => setIsMagangOpen(false)}
        />
      </div>

      {/* ── MODAL BANTUAN LUPA KATA SANDI ── */}
      <Modal
        isOpen={showForgotHelp}
        onClose={() => setShowForgotHelp(false)}
        title="Bantuan Reset Kata Sandi"
        size="sm"
      >
        <div className="space-y-4 py-2">
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-sm text-[#1E3A8A] leading-relaxed">
            <Info size={18} aria-hidden="true" className="text-[#1B3B82] shrink-0 mt-0.5" />
            <span>
              Untuk keamanan akun, reset kata sandi dilakukan langsung oleh
              Administrator Diskominfo Provinsi Jawa Barat. Silakan hubungi
              admin unit kerja Anda.
            </span>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowForgotHelp(false)}
              className="px-5 h-10 bg-[#1B3B82] hover:bg-[#142C61] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
            >
              Mengerti
            </button>
          </div>
        </div>
      </Modal>
    </main>
  );
}
