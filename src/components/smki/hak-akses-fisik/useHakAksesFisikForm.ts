"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import {
  HakAksesFisikItem,
  HakAksesFisikLookupData,
  createHakAksesFisik,
  updateHakAksesFisik,
} from "@/services/api";
import {
  buildHakAksesFisikPayload,
  normalizeFisikInitialValues,
  readStoredUserProfile,
} from "./hakAksesFisikHelpers";

interface UseHakAksesFisikFormParams {
  open: boolean;
  item: HakAksesFisikItem | null;
  lookups: HakAksesFisikLookupData | null;
  onSuccess: () => void;
  onClose: () => void;
}

const toggleInList = (list: string[], entry: string) =>
  list.includes(entry) ? list.filter((x) => x !== entry) : [...list, entry];

export function useHakAksesFisikForm({
  open,
  item,
  lookups,
  onSuccess,
  onClose,
}: UseHakAksesFisikFormParams) {
  const isEditing = Boolean(item?.id);
  const [loading, setLoading] = useState(false);

  const [nomorDokumen, setNomorDokumen] = useState("");
  const [tanggalPengajuan, setTanggalPengajuan] = useState(new Date().toISOString().slice(0, 10));
  const [selectedPegawaiId, setSelectedPegawaiId] = useState<string>("");
  const [namaPemohon, setNamaPemohon] = useState("");
  const [nip, setNip] = useState("");
  const [jabatan, setJabatan] = useState("");
  const [unitKerja, setUnitKerja] = useState("Bidang Aplikasi Informatika");
  const [noHandphone, setNoHandphone] = useState("");
  const [email, setEmail] = useState("");

  const [jenisPermintaan, setJenisPermintaan] = useState<string>("Pendaftaran");
  const [sifatAkses, setSifatAkses] = useState<string>("Permanen");
  const [waktuAkses, setWaktuAkses] = useState<string>("7 x 24 jam");
  const [waktuAksesLainnya, setWaktuAksesLainnya] = useState<string>("");
  const [berlakuSampai, setBerlakuSampai] = useState<string>("");

  const [ruanganAkses, setRuanganAkses] = useState<string[]>(["Data Center"]);
  const [keperluanAlasan, setKeperluanAlasan] = useState<string[]>(["Monitoring"]);
  const [keperluanLainnya, setKeperluanLainnya] = useState<string>("");

  const [atasanPegawaiId, setAtasanPegawaiId] = useState<string>("");
  const [atasanNama, setAtasanNama] = useState<string>("");
  const [atasanNip, setAtasanNip] = useState<string>("");

  const [pjPegawaiId, setPjPegawaiId] = useState<string>("");
  const [pjNama, setPjNama] = useState<string>("");
  const [pjNip, setPjNip] = useState<string>("");

  const [agenPegawaiId, setAgenPegawaiId] = useState<string>("");
  const [agenNama, setAgenNama] = useState<string>("");
  const [agenNip, setAgenNip] = useState<string>("");

  useEffect(() => {
    if (!open) return;
    const v = normalizeFisikInitialValues(item, lookups);
    setNomorDokumen(v.nomorDokumen);
    setTanggalPengajuan(v.tanggalPengajuan);
    setSelectedPegawaiId(v.selectedPegawaiId);
    setNamaPemohon(v.namaPemohon);
    setNip(v.nip);
    setJabatan(v.jabatan);
    setUnitKerja(v.unitKerja);
    setNoHandphone(v.noHandphone);
    setEmail(v.email);
    setJenisPermintaan(v.jenisPermintaan);
    setSifatAkses(v.sifatAkses);
    setWaktuAkses(v.waktuAkses);
    setWaktuAksesLainnya(v.waktuAksesLainnya);
    setBerlakuSampai(v.berlakuSampai);
    setRuanganAkses(v.ruanganAkses);
    setKeperluanAlasan(v.keperluanAlasan);
    setKeperluanLainnya(v.keperluanLainnya);
    setAtasanNama(v.atasanNama);
    setAtasanNip(v.atasanNip);
    setPjNama(v.pjNama);
    setPjNip(v.pjNip);
    setAgenNama(v.agenNama);
    setAgenNip(v.agenNip);
  }, [open, item, lookups]);

  const handleFillCurrentUser = () => {
    const u = readStoredUserProfile();
    if (!u) {
      toast("Silakan isi nama pemohon secara manual.", { icon: "ℹ️" });
      return;
    }
    setNamaPemohon((prev) => u.name || prev);
    setEmail((prev) => u.email || prev);
    setNip((prev) => u.nip || prev);
    setJabatan((prev) => u.jabatan || prev);
    setUnitKerja((prev) => u.instansi || u.unit_kerja || prev);
    toast.success("Data profil akun Anda berhasil diterapkan!");
  };

  const selectPegawai = (
    pegawaiIdStr: string,
    setId: (v: string) => void,
    setNama: (v: string) => void,
    setNipVal: (v: string) => void
  ) => {
    setId(pegawaiIdStr);
    const list = lookups?.pegawai;
    const p = list ? list.find((entry) => String(entry.id) === pegawaiIdStr) : undefined;
    if (p) {
      setNama(p.nama);
      setNipVal(p.nip || "");
    }
  };

  const toggleRuangan = (ruang: string) => setRuanganAkses((prev) => toggleInList(prev, ruang));
  const toggleKeperluan = (alasan: string) => setKeperluanAlasan((prev) => toggleInList(prev, alasan));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaPemohon.trim()) return void toast.error("Nama pemohon wajib diisi.");
    if (!tanggalPengajuan) return void toast.error("Tanggal pengajuan surat wajib diisi.");

    setLoading(true);
    try {
      const payload = buildHakAksesFisikPayload(
        {
          nomorDokumen, tanggalPengajuan, selectedPegawaiId, namaPemohon, nip,
          jabatan, unitKerja, noHandphone, email, jenisPermintaan, sifatAkses,
          waktuAkses, waktuAksesLainnya, berlakuSampai, ruanganAkses,
          keperluanAlasan, keperluanLainnya, atasanNama, atasanNip,
          pjNama, pjNip, agenNama, agenNip,
        },
        item
      );

      if (isEditing && item?.id) {
        await updateHakAksesFisik(item.id, payload);
        toast.success("Perubahan pengajuan Hak Akses Fisik berhasil disimpan!");
      } else {
        await createHakAksesFisik(payload);
        toast.success("Pengajuan Hak Akses Fisik (FR-019) berhasil dibuat!");
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Gagal menyimpan pengajuan.");
    } finally {
      setLoading(false);
    }
  };

  return {
    isEditing,
    loading,
    nomorDokumen,
    setNomorDokumen,
    tanggalPengajuan,
    setTanggalPengajuan,
    namaPemohon,
    setNamaPemohon,
    jabatan,
    setJabatan,
    unitKerja,
    setUnitKerja,
    noHandphone,
    setNoHandphone,
    email,
    setEmail,
    jenisPermintaan,
    setJenisPermintaan,
    sifatAkses,
    setSifatAkses,
    waktuAkses,
    setWaktuAkses,
    waktuAksesLainnya,
    setWaktuAksesLainnya,
    berlakuSampai,
    setBerlakuSampai,
    ruanganAkses,
    toggleRuangan,
    keperluanAlasan,
    toggleKeperluan,
    keperluanLainnya,
    setKeperluanLainnya,
    atasanPegawaiId,
    setAtasanPegawaiId,
    atasanNama,
    setAtasanNama,
    atasanNip,
    setAtasanNip,
    pjPegawaiId,
    setPjPegawaiId,
    pjNama,
    setPjNama,
    pjNip,
    setPjNip,
    agenPegawaiId,
    setAgenPegawaiId,
    agenNama,
    setAgenNama,
    agenNip,
    setAgenNip,
    handleFillCurrentUser,
    selectPegawai,
    handleSubmit,
  };
}
