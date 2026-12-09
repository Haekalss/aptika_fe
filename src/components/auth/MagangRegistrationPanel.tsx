"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, GraduationCap, Printer } from "lucide-react";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { createMagang, getBidangs } from "@/services/api";
import {
  formatIndonesianTimestamp,
  printMagangNda,
} from "@/utils/magangNdaPrint";

interface RegisteredMagangSummary {
  id?: number;
  nama: string;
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
  const [registeredInfo, setRegisteredInfo] =
    useState<RegisteredMagangSummary | null>(null);
  const [ndaNotice, setNdaNotice] = useState<{
    type: "info" | "error";
    text: string;
  } | null>(null);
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
      nama_kampus: "",
      bidang_id: bidangs.length > 0 ? String(bidangs[0].id) : "3",
      tgl_mulai_magang: "",
      tgl_selesai_magang: "",
      sertifikat: "Belum menerima",
      keterangan: "",
    });
    setCvFile(null);
    setSuccess(false);
    setRegisteredInfo(null);
    setNdaNotice(null);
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

      const res = await createMagang(payload);
      const created = res?.data;
      const matchedBidang = bidangs.find(
        (b) => String(b.id) === String(formData.bidang_id)
      );
      const registeredAt =
        created?.created_at || new Date().toISOString();

      setRegisteredInfo({
        id: typeof created?.id === "number" ? created.id : undefined,
        nama: created?.nama || formData.nama,
        namaKampus: created?.nama_kampus || formData.nama_kampus,
        bidangLabel:
          created?.bidang?.name ||
          matchedBidang?.name ||
          "Diskominfo Provinsi Jawa Barat",
        registeredAt,
      });
      setNdaNotice(null);
      setSuccess(true);
    } catch (err: unknown) {
      const apiErr = err as {
        response?: { status?: number; data?: { message?: string } };
      };
      if (apiErr?.response?.status === 413) {
        setError("Gagal menyimpan data: Ukuran file terlalu besar (Maksimal 2MB).");
      } else if (apiErr?.response?.data?.message) {
        setError(`Gagal menyimpan data: ${apiErr.response.data.message}`);
      } else {
        setError("Gagal menyimpan data. Pastikan semua kolom wajib telah diisi dengan benar.");
      }
      console.error("Error submitting magang application:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrintNdaNow = () => {
    if (!registeredInfo) return;
    const result = printMagangNda({
      nama: registeredInfo.nama,
      namaKampus: registeredInfo.namaKampus,
      dateInput: registeredInfo.registeredAt,
      sequenceNumber:
        typeof registeredInfo.id === "number"
          ? registeredInfo.id + 6
          : undefined,
    });

    if (!result.ok) {
      setNdaNotice({
        type: "error",
        text:
          result.error ||
          "Gagal membuka jendela cetak. Pastikan pop-up browser diizinkan.",
      });
      return;
    }

    if (typeof window !== "undefined" && registeredInfo.id) {
      try {
        const saved = localStorage.getItem("printed_nda_ids");
        const existing: string[] = saved ? JSON.parse(saved) : [];
        const updated = Array.from(
          new Set([...existing.map(String), String(registeredInfo.id)])
        );
        localStorage.setItem("printed_nda_ids", JSON.stringify(updated));
      } catch {}
    }

    setNdaNotice({
      type: "info",
      text: `Jendela cetak NDA (${result.nomorSurat}) telah dibuka dengan tanggal pendaftaran hari ini.`,
    });
  };

  const currentStatus = computeStatusMagang(
    formData.tgl_mulai_magang,
    formData.tgl_selesai_magang
  );

  return (
    <section
      aria-label="Formulir Pendaftaran Magang"
      aria-hidden={!isOpen}
      className={`absolute inset-0 bg-white rounded-[24px] p-5 sm:p-6 flex flex-col justify-between overflow-y-auto scrollbar-hide transition-opacity duration-300 ${
        isOpen
          ? "opacity-100 pointer-events-auto"
          : "opacity-0 pointer-events-none select-none"
      }`}
    >
      {/* Step 1: Top Header Bar */}
      <div
        className={`flex items-center justify-between gap-4 pb-3 border-b border-[#E2E8F0] shrink-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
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
      </div>

      {success ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-2 space-y-3.5">
          <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#007A42] flex items-center justify-center shrink-0">
            <CheckCircle2 size={26} aria-hidden="true" />
          </div>

          <div className="space-y-1 max-w-sm">
            <h3 className="text-lg font-extrabold text-[#0F172A] tracking-tight">
              Data Pendaftaran Tersimpan
            </h3>
            {registeredInfo && (
              <p className="text-xs font-semibold text-[#0E2454] tabular-nums">
                {registeredInfo.nama} ·{" "}
                {formatIndonesianTimestamp(registeredInfo.registeredAt)}
              </p>
            )}
            <p className="text-xs text-[#475569] leading-relaxed pt-0.5">
              Cetak dokumen NDA sekarang untuk ditandatangani sebelum verifikasi.
            </p>
          </div>

          {ndaNotice && (
            <div
              role={ndaNotice.type === "error" ? "alert" : "status"}
              className={`max-w-sm w-full rounded-xl px-3 py-2 text-[11px] font-medium text-center ${
                ndaNotice.type === "error"
                  ? "bg-red-50 border border-red-200 text-red-800"
                  : "bg-[#EEF3FA] border border-[#CBD5E1] text-[#0E2454]"
              }`}
            >
              {ndaNotice.text}
            </div>
          )}

          <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5 w-full">
            <button
              type="button"
              onClick={handlePrintNdaNow}
              className="px-5 min-h-[44px] bg-[#0E2454] hover:bg-[#1B3B82] text-white font-bold text-xs sm:text-sm rounded-xl shadow-[0_6px_16px_rgba(14,36,84,0.22)] transition-colors cursor-pointer inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82] focus-visible:ring-offset-2"
            >
              <Printer size={16} aria-hidden="true" className="text-[#FACC15]" />
              <span>Cetak Dokumen NDA</span>
            </button>

            <button
              type="button"
              onClick={handleBack}
              className="px-5 min-h-[44px] bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] font-semibold text-xs sm:text-sm rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
            >
              Kembali ke Login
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
              rows={1}
              placeholder="Catatan tambahan jika diperlukan"
            />
          </div>

          {/* Step 6: Footer Action (Batal + Kirim Pendaftaran) */}
          <div
            className={`flex items-center justify-end gap-2.5 pt-3 border-t border-[#E2E8F0] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOpen
                ? "translate-y-0 opacity-100 delay-[450ms]"
                : "translate-y-4 opacity-0 delay-0"
            }`}
          >
            <button
              type="button"
              onClick={handleBack}
              tabIndex={isOpen ? 0 : -1}
              className="px-5 h-10 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              Batal
            </button>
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
