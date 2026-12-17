"use client";

import { notifyAlert } from "@/components/ui/Toast";
import { useState, useEffect, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Save, Loader2 } from "lucide-react";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import { useAuthStore } from "@/store/useAuthStore";
import {
  getLaporanAuditTahunanById,
  saveLaporanAuditTahunan,
  getLaporanAuditTahunanLookup,
} from "@/services/api";
import { FormLaporanTahunanState } from "@/components/smki/laporan-audit-tahunan/types";
import { FormStepper } from "@/components/smki/laporan-audit-tahunan/organisms/FormStepper";
import { StepContent } from "@/components/smki/laporan-audit-tahunan/organisms/StepContent";
import { FormFooter } from "@/components/smki/laporan-audit-tahunan/organisms/FormFooter";
import {
  AUDIT_TAHUNAN_STEPS,
  AUDIT_TAHUNAN_MONTHS,
  DEFAULT_KLAUSUL_OPTIONS,
  mapDetailToFormData,
  buildLaporanPayload,
} from "@/components/smki/laporan-audit-tahunan/utils/formMapper";

function FormulirTahunanInputContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");

  const { user, isAdminAptika, initialized } = useAuthStore();
  const isAdmin = user?.role === "admin" || isAdminAptika;

  useEffect(() => {
    if (initialized && !isAdmin && editId) {
      notifyAlert("Akses ditolak: Pengubahan formulir program tahunan audit hanya diperuntukkan bagi Administrator.");
      router.replace("/smki/laporan-audit-tahunan");
    }
  }, [initialized, isAdmin, editId, router]);

  const [currentStep, setCurrentStep] = useState(1);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [masterAuditors, setMasterAuditors] = useState<any[]>([]);
  const [masterBidang, setMasterBidang] = useState<any[]>([]);
  const [masterPegawai, setMasterPegawai] = useState<any[]>([]);
  const [klausulOptions, setKlausulOptions] = useState<string[]>(DEFAULT_KLAUSUL_OPTIONS);

  const [formData, setFormData] = useState<FormLaporanTahunanState>({
    id: undefined,
    tahun_smki: new Date().getFullYear().toString(),
    no_dokumen: `FR-008/SMKI/${new Date().getFullYear()}/001`,
    no_revisi: "1.0",
    tanggal_berlaku: new Date().toISOString().split("T")[0],
    kriteria_audit: "ISO/IEC 27001:2022 dan kebijakan SMKI Diskominfo Jawa Barat",
    tujuan:
      "Menilai kesesuaian dan efektivitas penerapan SMKI serta mengidentifikasi peluang perbaikan berkelanjutan pada layanan Bidang Aplikasi Informatika.",
    status: "Draft",
    lead_auditor: "",
    unit_lead: "Tim Audit Internal SMKI",
    auditors: [],
    objek_audit: [],
    disusun_oleh: "",
    jabatan_penyusun: "Pengelola SMKI",
    disahkan_oleh: "",
    jabatan_pengesah: "Kepala Bidang Aplikasi Informatika",
  });

  const updateFormData = useCallback((updated: Partial<FormLaporanTahunanState>) => {
    setFormData((prev) => ({ ...prev, ...updated }));
  }, []);

  useEffect(() => {
    const fetchLookup = async () => {
      try {
        const res = await getLaporanAuditTahunanLookup();
        const data = res?.data;
        if (!data) return;
        if (data.auditors?.length) setMasterAuditors(data.auditors);
        if (data.bidang_auditee?.length) setMasterBidang(data.bidang_auditee);
        if (data.standard_clauses?.length) setKlausulOptions(data.standard_clauses);
        if (!data.pegawai?.length) return;

        setMasterPegawai(data.pegawai);
        if (editId) return;
        const kabid = data.pegawai.find(
          (p: any) => p.role === "kabid" || p.jabatan?.toLowerCase().includes("kepala bidang")
        );
        if (kabid) {
          setFormData((prev) => ({
            ...prev,
            disahkan_oleh: prev.disahkan_oleh || kabid.nama,
            jabatan_pengesah: prev.jabatan_pengesah || kabid.jabatan,
          }));
        }
      } catch (err) {
        console.error("Gagal memuat master lookup:", err);
      }
    };
    fetchLookup();
  }, [editId]);

  useEffect(() => {
    if (!editId && user?.name) {
      setFormData((prev) => ({
        ...prev,
        disusun_oleh: prev.disusun_oleh || user.name,
        jabatan_penyusun: prev.jabatan_penyusun || user.position || "Pengelola SMKI",
      }));
    }
  }, [editId, user]);

  useEffect(() => {
    if (!editId) return;
    const loadData = async () => {
      try {
        setIsLoading(true);
        const res = await getLaporanAuditTahunanById(editId);
        if (res?.data) {
          setFormData(mapDetailToFormData(res.data));
        }
      } catch (err) {
        console.error("Gagal memuat detail data:", err);
        notifyAlert("Gagal memuat formulir audit tahunan.");
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [editId]);

  const handleSaveData = async (overrideStatus?: string) => {
    try {
      setIsSaving(true);
      const payload = buildLaporanPayload(formData, overrideStatus);
      const res = await saveLaporanAuditTahunan(payload);
      if (res?.data) {
        setFormData((prev) => ({ ...prev, id: res.data.id }));
        notifyAlert(
          overrideStatus === "Selesai"
            ? "Formulir tahunan audit internal berhasil disimpan dan disahkan!"
            : "Draft formulir berhasil disimpan!"
        );
        router.push("/smki/laporan-audit-tahunan");
      }
    } catch (err: any) {
      console.error("Gagal menyimpan:", err);
      const msg = err?.response?.data?.message || err?.message || "Terjadi kesalahan saat menyimpan formulir";
      notifyAlert("Gagal: " + msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleNext = () => {
    if (currentStep < 6) {
      setCurrentStep((c) => c + 1);
    } else {
      handleSaveData("Selesai");
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) setCurrentStep((c) => c - 1);
  };

  if (isLoading) {
    return (
      <ServiceRouteGuard requiredService="SMKI">
        <div className="py-24 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600 mx-auto mb-3" />
          <p className="text-sm text-slate-500">Memuat data formulir...</p>
        </div>
      </ServiceRouteGuard>
    );
  }

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="space-y-6 pb-12 max-w-5xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-1">
              SMKI / FORMULIR TAHUNAN AUDIT INTERNAL
            </div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
              {formData.id ? "Edit Formulir Tahunan" : "Tambah Formulir Tahunan"}
              <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md border border-slate-200">
                {formData.status || "Draft"}
              </span>
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Lengkapi rencana audit internal tahunan sesuai formulir SMKI FR-008.
            </p>
          </div>
          <button
            onClick={() => handleSaveData("Draft")}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm shadow-sm transition-all"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin text-emerald-600" /> : <Save className="w-4 h-4" />}
            <span>{isSaving ? "Menyimpan..." : "Simpan draft"}</span>
          </button>
        </div>

        <FormStepper
          steps={AUDIT_TAHUNAN_STEPS}
          currentStep={currentStep}
          onStepClick={(id) => setCurrentStep(id)}
          tahun={formData.tahun_smki}
          noDokumen={formData.no_dokumen}
        />

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <StepContent
            currentStep={currentStep}
            formData={formData}
            onChange={updateFormData}
            masterAuditors={masterAuditors}
            masterBidang={masterBidang}
            masterPegawai={masterPegawai}
            klausulOptions={klausulOptions}
            months={AUDIT_TAHUNAN_MONTHS}
          />
          <FormFooter
            currentStep={currentStep}
            steps={AUDIT_TAHUNAN_STEPS}
            isSaving={isSaving}
            onPrev={handlePrev}
            onNext={handleNext}
            onCancel={() => router.push("/smki/laporan-audit-tahunan")}
          />
        </div>
      </div>
    </ServiceRouteGuard>
  );
}

export default function FormulirTahunanInputPage() {
  return (
    <Suspense
      fallback={
        <ServiceRouteGuard requiredService="SMKI">
          <div className="py-24 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600 mx-auto mb-3" />
            <p className="text-sm text-slate-500">Memuat formulir...</p>
          </div>
        </ServiceRouteGuard>
      }
    >
      <FormulirTahunanInputContent />
    </Suspense>
  );
}
