"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import {
  getSmkiNotulenLookup,
  createSmkiNotulen,
  SmkiNotulenAgendaItem,
  SmkiNotulenPesertaItem,
} from "@/services/api";
import { NotulenAgendaSection } from "@/components/smki/notulen/NotulenAgendaSection";
import { NotulenDocIdentitySection, NotulenFormState } from "@/components/smki/notulen/NotulenDocIdentitySection";
import { NotulenMeetingInfoSection } from "@/components/smki/notulen/NotulenMeetingInfoSection";
import { NotulenPesertaSection } from "@/components/smki/notulen/NotulenPesertaSection";
import { NotulenOutcomesSection } from "@/components/smki/notulen/NotulenOutcomesSection";
import { NotulenConfirmModal } from "@/components/smki/notulen/NotulenConfirmModal";

export default function TambahNotulenPage() {
  const router = useRouter();

  const [initLoading, setInitLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState<boolean>(false);

  const [pegawaiList, setPegawaiList] = useState<any[]>([]);
  const [masterAgendasTemplate, setMasterAgendasTemplate] = useState<SmkiNotulenAgendaItem[]>([]);
  const [pesertas, setPesertas] = useState<SmkiNotulenPesertaItem[]>([{ nama: "", jabatan: "" }]);
  const [agendas, setAgendas] = useState<SmkiNotulenAgendaItem[]>([
    {
      nomor_agenda: 1,
      agenda_item: "",
      clause_iso: "",
      outcomes: "",
      actions_output: "",
      pic: "",
      tgl_penyelesaian: "",
    },
  ]);

  const [form, setForm] = useState<NotulenFormState>({
    nomor_notulen: "",
    no_dokumen: "F10-SMKI",
    no_revisi: "1.1",
    tanggal_berlaku: "2022-01-20",
    judul_formulir: "Formulir Notulen Management Review SMKI",
    judul_rapat: "ISO 27001:2013 Management Review",
    tanggal: new Date().toISOString().split("T")[0],
    waktu_mulai: "09:00",
    waktu_selesai: "12:00",
    zona_waktu: "WIB",
    tempat: "Ruang Rapat Diskominfo Provinsi Jawa Barat",
    notulis: "",
    notulis_nip: "",
    koordinator_smki: "",
    koordinator_nip: "",
    tujuan:
      "Management Review dari hasil implementasi ISO 27001 berdasarkan hasil dari kegiatan Internal Audit yang telah dilakukan dan temuan dari kegiatan Internal Audit, Memastikan sasaran SMKI terpenuhi, Meninjau Kinerja dari pihak Vendor dan pihak ketiga, Meninjau daftar Risk Register, dll",
    tindak_lanjut:
      "Hasil rapat management review ini akan diperiksa statusnya pada rapat berikutnya yang pelaksanaannya akan ditentukan kemudian.",
  });

  useEffect(() => {
    const initData = async () => {
      try {
        setInitLoading(true);
        const res = await getSmkiNotulenLookup();
        if (res.success && res.data) {
          setPegawaiList(res.data.pegawai || []);
          if (res.data.default_agendas) setMasterAgendasTemplate(res.data.default_agendas);
          if (res.data.suggested_nomor_notulen) {
            setForm((prev) => ({ ...prev, nomor_notulen: res.data.suggested_nomor_notulen }));
          }
        }
      } catch (err: any) {
        console.error("Gagal inisialisasi form notulen:", err);
        toast.error("Gagal memuat master data notulen.");
      } finally {
        setInitLoading(false);
      }
    };
    initData();
  }, []);

  const handleAddPeserta = () => setPesertas((prev) => [...prev, { nama: "", jabatan: "" }]);

  const handleRemovePeserta = (index: number) => {
    if (pesertas.length === 1) {
      toast.error("Minimal harus ada satu peserta rapat.");
      return;
    }
    setPesertas((prev) => prev.filter((_, i) => i !== index));
  };

  const handlePesertaChange = (index: number, field: "nama" | "jabatan" | "pegawai_id", val: any) => {
    const updated = [...pesertas];
    updated[index] = { ...updated[index], [field]: val };
    setPesertas(updated);
  };

  const handleSelectPegawaiForPeserta = (index: number, pegId: string) => {
    if (!pegId) {
      handlePesertaChange(index, "pegawai_id", null);
      return;
    }
    const found = pegawaiList.find((p) => String(p.id) === pegId);
    if (!found) return;
    const updated = [...pesertas];
    updated[index] = {
      ...updated[index],
      pegawai_id: found.id,
      nama: found.nama,
      jabatan: found.jabatan || updated[index].jabatan || "Staf Aptika",
    };
    setPesertas(updated);
  };

  const handleAgendaChange = (index: number, field: keyof SmkiNotulenAgendaItem, value: string) => {
    const updated = [...agendas];
    updated[index] = { ...updated[index], [field]: value };
    setAgendas(updated);
  };

  const handleSelectPredefinedAgenda = (index: number, agendaItemName: string) => {
    if (!agendaItemName) {
      const updated = [...agendas];
      updated[index] = { ...updated[index], agenda_item: "", clause_iso: "" };
      setAgendas(updated);
      return;
    }
    const found = masterAgendasTemplate.find((m) => m.agenda_item === agendaItemName);
    const updated = [...agendas];
    updated[index] = found
      ? { ...updated[index], agenda_item: found.agenda_item, clause_iso: found.clause_iso || "9.3" }
      : { ...updated[index], agenda_item: agendaItemName };
    setAgendas(updated);
  };

  const handleAddAgenda = () => {
    setAgendas((prev) => [
      ...prev,
      {
        nomor_agenda: prev.length + 1,
        agenda_item: "",
        clause_iso: "",
        outcomes: "",
        actions_output: "",
        pic: "",
        tgl_penyelesaian: "",
      },
    ]);
  };

  const handleRemoveAgenda = (index: number) => {
    if (agendas.length <= 1) {
      toast.error("Minimal harus ada satu agenda pembahasan.");
      return;
    }
    setAgendas(agendas.filter((_, i) => i !== index).map((ag, i) => ({ ...ag, nomor_agenda: i + 1 })));
  };

  const availablePics = pesertas.map((p) => p.nama.trim()).filter((n) => n.length > 0);

  const handlePreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nomor_notulen.trim()) return toast.error("Nomor notulen wajib diisi.");
    if (!form.judul_rapat.trim()) return toast.error("Judul rapat wajib diisi.");
    const validPesertas = pesertas.filter((p) => p.nama.trim() !== "" && p.jabatan.trim() !== "");
    if (validPesertas.length === 0) return toast.error("Harap isi minimal 1 peserta rapat.");
    setIsConfirmModalOpen(true);
  };

  const handleConfirmSubmit = async () => {
    const validPesertas = pesertas.filter((p) => p.nama.trim() !== "" && p.jabatan.trim() !== "");
    try {
      setSubmitting(true);
      const res = await createSmkiNotulen({ ...form, pesertas: validPesertas, agendas });
      if (res.success) {
        setIsConfirmModalOpen(false);
        toast.success(res.message || "Notulen Management Review berhasil dibuat!");
        router.push("/smki/notulen");
      }
    } catch (err: any) {
      console.error("Gagal menyimpan notulen:", err);
      toast.error(err.response?.data?.message || "Terjadi kesalahan saat menyimpan notulen.");
    } finally {
      setSubmitting(false);
    }
  };

  if (initLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center text-slate-400 gap-3">
        <Loader2 size={32} className="animate-spin text-emerald-500" />
        <span className="text-sm">Menyiapkan formulir notulen...</span>
      </div>
    );
  }

  return (
    <form onSubmit={handlePreSubmit} className="flex flex-col gap-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={() => router.push("/smki/notulen")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-emerald-600 transition-colors mb-2"
          >
            <ArrowLeft size={16} />
            <span>Kembali ke Daftar</span>
          </button>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Buat Notulen Baru</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Catat hasil dan tindak lanjut Management Review SMKI (Formulir F10-SMKI).
          </p>
        </div>
      </div>

      <NotulenDocIdentitySection form={form} setForm={setForm} />
      <NotulenMeetingInfoSection form={form} setForm={setForm} pegawaiList={pegawaiList} />
      <NotulenPesertaSection
        pesertas={pesertas}
        pegawaiList={pegawaiList}
        onAddPeserta={handleAddPeserta}
        onRemovePeserta={handleRemovePeserta}
        onPesertaChange={handlePesertaChange}
        onSelectPegawaiForPeserta={handleSelectPegawaiForPeserta}
      />
      <NotulenAgendaSection
        agendas={agendas}
        masterAgendasTemplate={masterAgendasTemplate}
        onAddAgenda={handleAddAgenda}
        onRemoveAgenda={handleRemoveAgenda}
        onChangeAgenda={handleAgendaChange}
        onSelectPredefinedAgenda={handleSelectPredefinedAgenda}
      />
      <NotulenOutcomesSection
        agendas={agendas}
        availablePics={availablePics}
        onChangeAgenda={handleAgendaChange}
      />

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm text-xs flex flex-col gap-4">
        <div>
          <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1 uppercase tracking-wider">
            Tujuan Rapat
          </label>
          <textarea
            rows={2}
            value={form.tujuan}
            onChange={(e) => setForm({ ...form, tujuan: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100"
          />
        </div>
        <div>
          <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1 uppercase tracking-wider">
            Tindak Lanjut &amp; Catatan Penutup
          </label>
          <textarea
            rows={2}
            value={form.tindak_lanjut}
            onChange={(e) => setForm({ ...form, tindak_lanjut: e.target.value })}
            className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800/80 text-slate-800 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={() => router.push("/smki/notulen")}
          className="px-5 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-sm hover:shadow transition-all disabled:opacity-60"
        >
          {submitting ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          <span>{submitting ? "Menyimpan..." : "Simpan Notulen"}</span>
        </button>
      </div>

      <NotulenConfirmModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={handleConfirmSubmit}
        submitting={submitting}
        title="Konfirmasi Simpan Notulen"
        confirmText="Ya, Simpan Notulen"
        loadingText="Menyimpan..."
        accentColor="emerald"
        description={
          <>
            Apakah Anda yakin ingin menyimpan notulen rapat{" "}
            <strong className="text-slate-800 dark:text-white font-medium">
              "{form.judul_rapat}"
            </strong>{" "}
            (
            <span className="text-emerald-600 dark:text-emerald-400 font-mono font-semibold">
              {form.nomor_notulen}
            </span>
            )?
          </>
        }
      />
    </form>
  );
}
