"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FileCheck, X, Clock, RefreshCw } from "lucide-react";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import {
  getSmkiLaporanAuditLookup,
  createSmkiLaporanAudit,
  SmkiUnitKerja,
  SmkiDetailTemuan,
} from "@/services/api";
import { LaporanAuditToast, ToastMessage } from "@/components/smki/laporan-audit/LaporanAuditToast";
import { LaporanAuditInfoForm } from "@/components/smki/laporan-audit/LaporanAuditInfoForm";
import {
  LaporanAuditFindingCard,
  FindingItem,
} from "@/components/smki/laporan-audit/LaporanAuditFindingCard";

export default function TambahLaporanAuditPage() {
  const router = useRouter();

  const [unitKerjas, setUnitKerjas] = useState<SmkiUnitKerja[]>([]);
  const [standardClauses, setStandardClauses] = useState<string[]>([]);
  const [suggestedNomor, setSuggestedNomor] = useState("");
  const [, setIsLoadingLookup] = useState(true);

  const [nomorLaporan, setNomorLaporan] = useState("");
  const [temuanMajor, setTemuanMajor] = useState<string>("");
  const [temuanMinor, setTemuanMinor] = useState<string>("");
  const [ofi, setOfi] = useState<string>("");
  const [unitKerja, setUnitKerja] = useState("");
  const [auditor, setAuditor] = useState("");
  const [auditee, setAuditee] = useState("");
  const [tanggalAudit] = useState(new Date().toISOString().split("T")[0]);

  const [findings, setFindings] = useState<FindingItem[]>([
    {
      id: "1",
      tanggal_audit: new Date().toISOString().split("T")[0],
      kategori_temuan: "Major",
      klausul_annex: "A.5.15 Access Control",
      deskripsi_temuan: "",
      rekomendasi: "",
    },
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<ToastMessage | null>(null);

  useEffect(() => {
    const loadLookup = async () => {
      try {
        const res = await getSmkiLaporanAuditLookup();
        if (res.success && res.data) {
          if (res.data.unit_kerjas?.length) {
            setUnitKerjas(res.data.unit_kerjas);
            setUnitKerja(res.data.unit_kerjas[0].nama_unit_kerja);
          }
          if (res.data.standard_clauses?.length) {
            setStandardClauses(res.data.standard_clauses);
          }
          if (res.data.suggested_nomor) {
            setSuggestedNomor(res.data.suggested_nomor);
            setNomorLaporan(res.data.suggested_nomor);
          }
        }
      } catch (err) {
        console.error("Gagal memuat lookup data:", err);
      } finally {
        setIsLoadingLookup(false);
      }
    };
    loadLookup();
  }, []);

  const showToast = (type: "success" | "error", text: string) => {
    setToastMessage({ type, text });
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleAddFinding = () => {
    const nextId = (findings.length + 1).toString();
    setFindings([
      ...findings,
      {
        id: nextId,
        tanggal_audit: tanggalAudit || new Date().toISOString().split("T")[0],
        kategori_temuan: "Major",
        klausul_annex: standardClauses[0] || "A.5.15 Access Control",
        deskripsi_temuan: "",
        rekomendasi: "",
      },
    ]);
  };

  const handleRemoveFinding = (index: number) => {
    if (findings.length <= 1) {
      showToast("error", "Minimal harus ada 1 rincian temuan.");
      return;
    }
    setFindings(findings.filter((_, i) => i !== index));
  };

  const handleFindingChange = (index: number, field: keyof FindingItem, value: string) => {
    const updated = [...findings];
    updated[index] = { ...updated[index], [field]: value };
    setFindings(updated);
  };

  const handleSubmit = async (targetStatus: "Draft" | "Sedang Ditinjau") => {
    if (!unitKerja) {
      showToast("error", "Unit Kerja wajib dipilih.");
      return;
    }
    if (!auditor.trim()) {
      showToast("error", "Nama Auditor wajib diisi.");
      return;
    }
    if (!auditee.trim()) {
      showToast("error", "Nama Auditee wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    try {
      const detailsPayload: SmkiDetailTemuan[] = findings.map((f) => ({
        tanggal_audit: f.tanggal_audit,
        kategori_temuan: f.kategori_temuan,
        klausul_annex: f.klausul_annex,
        deskripsi_temuan: f.deskripsi_temuan,
        rekomendasi: f.rekomendasi,
      }));

      const res = await createSmkiLaporanAudit({
        nomor_laporan: nomorLaporan || suggestedNomor,
        temuan_major: temuanMajor !== "" ? parseInt(temuanMajor) : undefined,
        temuan_minor: temuanMinor !== "" ? parseInt(temuanMinor) : undefined,
        ofi: ofi !== "" ? parseInt(ofi) : undefined,
        unit_kerja: unitKerja,
        auditor: auditor.trim(),
        auditee: auditee.trim(),
        tanggal_audit: tanggalAudit,
        status: targetStatus,
        details: detailsPayload,
      });

      if (res.success) {
        showToast("success", "Laporan Audit berhasil disimpan.");
        setTimeout(() => router.push("/smki/laporan-audit"), 1000);
      } else {
        showToast("error", res.message || "Gagal menyimpan laporan audit.");
      }
    } catch (err: any) {
      console.error("Gagal simpan laporan:", err);
      showToast("error", err?.response?.data?.message || "Terjadi kesalahan saat menyimpan data.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="space-y-6 pb-16 max-w-6xl mx-auto">
        <LaporanAuditToast toastMessage={toastMessage} onClose={() => setToastMessage(null)} />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
              <span
                onClick={() => router.push("/smki/laporan-audit")}
                className="hover:text-emerald-700 cursor-pointer transition"
              >
                Laporan Audit SMKI
              </span>
              <span>&gt;</span>
              <span className="text-slate-900">Tambah Laporan Audit</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Tambah Laporan Audit
            </h1>
            <p className="text-xs text-slate-500">
              Lengkapi detail formulir audit internal sesuai dengan standar SMKI FR-006.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => router.push("/smki/laporan-audit")}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
            >
              <X className="w-4 h-4 text-slate-500" />
              <span>Batal</span>
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSubmit("Draft")}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-emerald-600/30 bg-emerald-50 hover:bg-emerald-100 text-[#065f46] text-xs font-semibold transition disabled:opacity-50"
            >
              <Clock className="w-4 h-4 text-[#065f46]" />
              <span>Simpan sebagai Draft</span>
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleSubmit("Sedang Ditinjau")}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#065f46] hover:bg-[#047857] text-white text-xs font-semibold shadow-xs transition disabled:opacity-50"
            >
              {isSubmitting ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <FileCheck className="w-4 h-4" />
              )}
              <span>Simpan Laporan Audit</span>
            </button>
          </div>
        </div>

        <LaporanAuditInfoForm
          temuanMajor={temuanMajor}
          temuanMinor={temuanMinor}
          ofi={ofi}
          unitKerja={unitKerja}
          auditor={auditor}
          auditee={auditee}
          unitKerjas={unitKerjas}
          onTemuanMajorChange={setTemuanMajor}
          onTemuanMinorChange={setTemuanMinor}
          onOfiChange={setOfi}
          onUnitKerjaChange={setUnitKerja}
          onAuditorChange={setAuditor}
          onAuditeeChange={setAuditee}
        />

        <LaporanAuditFindingCard
          findings={findings}
          standardClauses={standardClauses}
          onAddFinding={handleAddFinding}
          onRemoveFinding={handleRemoveFinding}
          onFindingChange={handleFindingChange}
        />
      </div>
    </ServiceRouteGuard>
  );
}
