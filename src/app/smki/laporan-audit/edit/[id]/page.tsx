"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Save, X, ChevronLeft, RefreshCw } from "lucide-react";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import {
  getSmkiLaporanAuditDetail,
  getSmkiLaporanAuditLookup,
  updateSmkiLaporanAudit,
  SmkiUnitKerja,
  SmkiDetailTemuan,
} from "@/services/api";
import { LaporanAuditToast, ToastMessage } from "@/components/smki/laporan-audit/LaporanAuditToast";
import { FindingItem } from "@/components/smki/laporan-audit/LaporanAuditFindingCard";
import { LaporanAuditEditForm } from "@/components/smki/laporan-audit/LaporanAuditEditForm";
import { LaporanAuditEditFindings } from "@/components/smki/laporan-audit/LaporanAuditEditFindings";

export default function EditLaporanAuditPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [unitKerjas, setUnitKerjas] = useState<SmkiUnitKerja[]>([]);
  const [standardClauses, setStandardClauses] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState<ToastMessage | null>(null);

  const [nomorLaporan, setNomorLaporan] = useState("");
  const [unitKerja, setUnitKerja] = useState("");
  const [tanggalAudit, setTanggalAudit] = useState("");
  const [auditor, setAuditor] = useState("");
  const [auditee, setAuditee] = useState("");
  const [kategori, setKategori] = useState("Kategori");
  const [status, setStatus] = useState("Sedang Ditinjau");
  const [temuanMajor, setTemuanMajor] = useState<number>(0);
  const [temuanMinor, setTemuanMinor] = useState<number>(0);
  const [ofi, setOfi] = useState<number>(0);
  const [findings, setFindings] = useState<FindingItem[]>([]);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [lookupRes, reportRes] = await Promise.all([
          getSmkiLaporanAuditLookup(),
          getSmkiLaporanAuditDetail(id),
        ]);

        if (lookupRes.success && lookupRes.data) {
          if (lookupRes.data.unit_kerjas) setUnitKerjas(lookupRes.data.unit_kerjas);
          if (lookupRes.data.standard_clauses) setStandardClauses(lookupRes.data.standard_clauses);
        }

        if (reportRes.success && reportRes.data) {
          const rep = reportRes.data;
          setNomorLaporan(rep.nomor_laporan || "");
          setUnitKerja(rep.nama_unit_kerja || rep.unit_kerja?.nama_unit_kerja || "");
          setTanggalAudit(
            rep.tanggal_audit ? new Date(rep.tanggal_audit).toISOString().split("T")[0] : ""
          );
          setAuditor(rep.auditor || "");
          setAuditee(rep.auditee || "");
          setKategori(rep.kategori || "Kategori");
          setStatus(rep.status || "Sedang Ditinjau");
          setTemuanMajor(rep.temuan_major || 0);
          setTemuanMinor(rep.temuan_minor || 0);
          setOfi(rep.ofi || 0);

          const mapped = rep.detail_temuans?.map((d: any, idx: number) => ({
            id: (d.id_detail_temuan || idx + 1).toString(),
            tanggal_audit: d.tanggal_audit || "",
            kategori_temuan: d.kategori_temuan || "Major",
            klausul_annex: d.klausul_annex || "",
            deskripsi_temuan: d.deskripsi_temuan || "",
            rekomendasi: d.rekomendasi || "",
          }));

          setFindings(
            mapped && mapped.length > 0
              ? mapped
              : [
                  {
                    id: "1",
                    tanggal_audit: rep.tanggal_audit || "",
                    kategori_temuan: "Major",
                    klausul_annex: "A.5.15 Access Control",
                    deskripsi_temuan: "",
                    rekomendasi: "",
                  },
                ]
          );
        }
      } catch (err) {
        console.error("Gagal memuat data laporan audit:", err);
        showToast("error", "Gagal memuat data laporan audit.");
      } finally {
        setIsLoading(false);
      }
    };

    if (id) loadData();
  }, [id]);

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

  const handleSubmit = async () => {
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

      const res = await updateSmkiLaporanAudit(id, {
        nomor_laporan: nomorLaporan,
        temuan_major: temuanMajor,
        temuan_minor: temuanMinor,
        ofi,
        unit_kerja: unitKerja,
        auditor: auditor.trim(),
        auditee: auditee.trim(),
        tanggal_audit: tanggalAudit,
        kategori,
        status,
        details: detailsPayload,
      });

      if (res.success) {
        showToast("success", "Data Laporan Audit berhasil diperbarui.");
        setTimeout(() => router.push("/smki/laporan-audit"), 1000);
      } else {
        showToast("error", res.message || "Gagal memperbarui laporan audit.");
      }
    } catch (err: any) {
      console.error("Gagal update laporan:", err);
      showToast("error", err?.response?.data?.message || "Terjadi kesalahan saat menyimpan perubahan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <RefreshCw className="w-8 h-8 animate-spin text-emerald-600" />
        <span className="text-sm font-medium text-slate-600">Memuat data laporan audit...</span>
      </div>
    );
  }

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="space-y-6 pb-16 max-w-6xl mx-auto">
        <LaporanAuditToast toastMessage={toastMessage} onClose={() => setToastMessage(null)} />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <span
                onClick={() => router.push("/smki/laporan-audit")}
                className="hover:text-emerald-700 cursor-pointer transition"
              >
                DAFTAR LAPORAN AUDIT
              </span>
              <span>&gt;</span>
              <span className="text-slate-900">EDIT LAPORAN AUDIT</span>
            </div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Edit Laporan Audit
              </h1>
              <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 uppercase tracking-wider">
                SEDANG MENGEDIT
              </span>
              <span className="px-2.5 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                ID: {nomorLaporan}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Perbarui detail temuan dan informasi metadata laporan audit sesuai dengan standar prosedur SMKI FR-006.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => router.push("/smki/laporan-audit")}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
            >
              <ChevronLeft className="w-4 h-4 text-slate-500" />
              <span>Kembali</span>
            </button>

            <button
              type="button"
              onClick={() => router.push("/smki/laporan-audit")}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-300 hover:bg-rose-50 text-rose-600 text-xs font-semibold transition"
            >
              <X className="w-4 h-4" />
              <span>Batal</span>
            </button>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmit}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#065f46] hover:bg-[#047857] text-white text-xs font-semibold shadow-xs transition disabled:opacity-50"
            >
              {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </div>

        <LaporanAuditEditForm
          unitKerja={unitKerja}
          tanggalAudit={tanggalAudit}
          auditor={auditor}
          auditee={auditee}
          kategori={kategori}
          status={status}
          temuanMajor={temuanMajor}
          temuanMinor={temuanMinor}
          ofi={ofi}
          unitKerjas={unitKerjas}
          onUnitKerjaChange={setUnitKerja}
          onTanggalAuditChange={setTanggalAudit}
          onAuditorChange={setAuditor}
          onAuditeeChange={setAuditee}
          onKategoriChange={setKategori}
          onStatusChange={setStatus}
          onTemuanMajorChange={setTemuanMajor}
          onTemuanMinorChange={setTemuanMinor}
          onOfiChange={setOfi}
        />

        <LaporanAuditEditFindings
          findings={findings}
          onAddFinding={handleAddFinding}
          onRemoveFinding={handleRemoveFinding}
          onFindingChange={handleFindingChange}
        />
      </div>
    </ServiceRouteGuard>
  );
}
