"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { showToast } from "@/components/ui/Toast";
import {
  confirmPasswordResetOtp,
  requestPasswordResetOtp,
  verifyPasswordResetOtp,
} from "@/services/api";

interface ForgotPasswordModalProps {
  isOpen: boolean;
  initialEmail?: string;
  onClose: () => void;
  onSuccess?: (resetEmail: string) => void;
}

type ResetStep = "email" | "otp" | "password";

function extractApiError(err: unknown, fallback: string): string {
  const apiErr = err as {
    response?: {
      data?: { message?: string; errors?: Record<string, string[]> };
    };
  };
  const fieldErr = apiErr?.response?.data?.errors
    ? Object.values(apiErr.response.data.errors).flat()[0]
    : undefined;
  return fieldErr || apiErr?.response?.data?.message || fallback;
}

export function ForgotPasswordModal({
  isOpen,
  initialEmail = "",
  onClose,
  onSuccess,
}: ForgotPasswordModalProps) {
  const [step, setStep] = useState<ResetStep>("email");
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const email = emailInput ?? initialEmail;
  const setEmail = (val: string) => setEmailInput(val);

  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleClose = () => {
    onClose();
    window.setTimeout(() => {
      setStep("email");
      setEmailInput(null);
      setOtp("");
      setPassword("");
      setPasswordConfirm("");
      setError("");
      setShowPass(false);
      setShowConfirmPass(false);
    }, 240);
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const normalized = email.trim().toLowerCase();
    if (!normalized) {
      setError("Masukkan alamat email akun Anda.");
      return;
    }

    setLoading(true);
    try {
      const res = await requestPasswordResetOtp(normalized);
      setEmail(normalized);
      setOtp("");
      setStep("otp");
      setCooldown(60);
      showToast.success(
        res?.message || "Kode verifikasi 6 digit telah dikirim ke email Anda."
      );
    } catch (err: unknown) {
      setError(
        extractApiError(
          err,
          "Gagal mengirim kode verifikasi. Periksa kembali alamat email Anda."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0 || resending) return;
    setError("");
    setResending(true);
    try {
      const res = await requestPasswordResetOtp(email.trim().toLowerCase());
      setCooldown(60);
      showToast.success(
        res?.message || "Kode verifikasi baru telah dikirim ke email Anda."
      );
    } catch (err: unknown) {
      setError(extractApiError(err, "Gagal mengirim ulang kode verifikasi."));
    } finally {
      setResending(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const cleanOtp = otp.replace(/\D/g, "").slice(0, 6);
    if (cleanOtp.length !== 6) {
      setError("Masukkan kode verifikasi 6 digit yang dikirim ke email Anda.");
      return;
    }

    setLoading(true);
    try {
      const res = await verifyPasswordResetOtp(
        email.trim().toLowerCase(),
        cleanOtp
      );
      setOtp(cleanOtp);
      setStep("password");
      showToast.success(
        res?.message || "Kode verifikasi valid. Silakan buat kata sandi baru."
      );
    } catch (err: unknown) {
      setError(
        extractApiError(
          err,
          "Kode verifikasi tidak valid atau sudah kedaluwarsa."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Kata sandi baru minimal 8 karakter.");
      return;
    }
    if (password !== passwordConfirm) {
      setError("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }

    setLoading(true);
    try {
      const res = await confirmPasswordResetOtp({
        email: email.trim().toLowerCase(),
        otp,
        password,
        password_confirmation: passwordConfirm,
      });
      showToast.success(
        res?.message || "Kata sandi berhasil diperbarui. Silakan masuk kembali."
      );
      const savedEmail = email.trim().toLowerCase();
      handleClose();
      if (onSuccess) onSuccess(savedEmail);
    } catch (err: unknown) {
      setError(
        extractApiError(
          err,
          "Gagal memperbarui kata sandi. Silakan ulangi proses verifikasi."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const modalTitle =
    step === "email"
      ? "Lupa Kata Sandi"
      : step === "otp"
      ? "Verifikasi Kode OTP"
      : "Buat Kata Sandi Baru";

  const stepIndex = step === "email" ? 1 : step === "otp" ? 2 : 3;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={modalTitle} size="sm">
      <div className="space-y-4">
        {/* Step Indicator */}
        <div className="flex items-center gap-2 text-[11px] font-semibold">
          {[
            { num: 1, label: "Email" },
            { num: 2, label: "Kode OTP" },
            { num: 3, label: "Sandi Baru" },
          ].map((item, index) => {
            const active = stepIndex === item.num;
            const done = stepIndex > item.num;
            return (
              <React.Fragment key={item.num}>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-colors ${
                      done
                        ? "bg-[#007A42] text-white"
                        : active
                        ? "bg-[#1B3B82] text-white"
                        : "bg-[#E2E8F0] text-[#64748B]"
                    }`}
                  >
                    {done ? "✓" : item.num}
                  </span>
                  <span
                    className={
                      active || done ? "text-[#0F172A]" : "text-[#94A3B8]"
                    }
                  >
                    {item.label}
                  </span>
                </div>
                {index < 2 && (
                  <span
                    className={`flex-1 h-0.5 rounded-full ${
                      done ? "bg-[#007A42]" : "bg-[#E2E8F0]"
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 leading-relaxed"
          >
            <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {step === "email" && (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <p className="text-xs text-[#475569] leading-relaxed">
              Masukkan alamat email yang terdaftar pada akun APTIKA Tools atau
              Portal Magang. Kami akan mengirimkan kode verifikasi 6 digit ke
              email Anda.
            </p>

            <div>
              <label
                htmlFor="forgot-email"
                className="block text-xs font-semibold text-[#334155] mb-1.5"
              >
                Alamat Email
              </label>
              <div className="relative">
                <Mail
                  size={15}
                  aria-hidden="true"
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]"
                />
                <input
                  id="forgot-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B82] transition-colors"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="h-10 px-4 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] text-xs font-bold transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="h-10 px-4 rounded-xl bg-[#1B3B82] hover:bg-[#142C61] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Mengirim...</span>
                  </>
                ) : (
                  <span>Kirim Kode Verifikasi</span>
                )}
              </button>
            </div>
          </form>
        )}

        {step === "otp" && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="p-3 rounded-xl bg-blue-50 border border-blue-200/80 text-xs text-[#1E3A8A] leading-relaxed">
              Kode verifikasi 6 digit telah dikirim ke{" "}
              <strong className="break-all">{email}</strong>. Berlaku 15 menit.
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="reset-otp"
                  className="block text-xs font-semibold text-[#334155]"
                >
                  Kode Verifikasi (6 Digit)
                </label>
                <button
                  type="button"
                  disabled={cooldown > 0 || resending}
                  onClick={handleResendOtp}
                  className="text-[11px] font-semibold text-[#1B3B82] hover:underline disabled:text-[#94A3B8] disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
                >
                  {resending
                    ? "Mengirim..."
                    : cooldown > 0
                    ? `Kirim ulang (${cooldown}d)`
                    : "Kirim ulang kode"}
                </button>
              </div>
              <div className="relative">
                <KeyRound
                  size={15}
                  aria-hidden="true"
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]"
                />
                <input
                  id="reset-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  autoFocus
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="Masukkan 6 digit kode"
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-base font-bold tracking-[0.28em] text-[#0E2454] placeholder:text-[#94A3B8] placeholder:tracking-normal placeholder:font-normal placeholder:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B82] transition-colors"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setError("");
                }}
                className="h-10 px-3 rounded-xl text-xs font-semibold text-[#475569] hover:bg-[#F1F5F9] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ArrowLeft size={14} />
                <span>Ubah Email</span>
              </button>
              <button
                type="submit"
                disabled={loading || otp.length < 6}
                className="h-10 px-4 rounded-xl bg-[#1B3B82] hover:bg-[#142C61] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Memeriksa...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={14} />
                    <span>Verifikasi Kode</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {step === "password" && (
          <form onSubmit={handleResetPassword} className="space-y-3.5">
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
              <CheckCircle2 size={15} className="shrink-0 text-emerald-600" />
              <span>
                Kode terverifikasi untuk <strong className="break-all">{email}</strong>. Silakan buat kata sandi baru.
              </span>
            </div>

            <div>
              <label
                htmlFor="reset-new-password"
                className="block text-xs font-semibold text-[#334155] mb-1"
              >
                Kata Sandi Baru
              </label>
              <div className="relative">
                <input
                  id="reset-new-password"
                  type={showPass ? "text" : "password"}
                  required
                  minLength={8}
                  autoFocus
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                  className="w-full h-10 pl-3.5 pr-10 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B82] transition-colors"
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

            <div>
              <label
                htmlFor="reset-confirm-password"
                className="block text-xs font-semibold text-[#334155] mb-1"
              >
                Konfirmasi Kata Sandi Baru
              </label>
              <div className="relative">
                <input
                  id="reset-confirm-password"
                  type={showConfirmPass ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={passwordConfirm}
                  onChange={(e) => setPasswordConfirm(e.target.value)}
                  placeholder="Ulangi kata sandi baru"
                  className="w-full h-10 pl-3.5 pr-10 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3B82] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPass((v) => !v)}
                  aria-label={
                    showConfirmPass
                      ? "Sembunyikan konfirmasi kata sandi"
                      : "Tampilkan konfirmasi kata sandi"
                  }
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg text-[#64748B] hover:text-[#0F172A] flex items-center justify-center cursor-pointer"
                >
                  {showConfirmPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="h-10 px-4 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] text-xs font-bold transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="h-10 px-4 rounded-xl bg-[#007A42] hover:bg-[#006335] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={14} />
                    <span>Simpan Kata Sandi</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}
