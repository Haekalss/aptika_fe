import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  createHakAksesTi,
  updateHakAksesTi,
  getHakAksesTiDetail,
  getHakAksesTiLookup,
  HakAksesTiLookupData,
} from "@/services/api";
import {
  JENIS_ORDER,
  SIFAT_OPTIONS,
  buildHakAksesTiPayload,
  normalizeTiDetailValues,
  sortJenisAksesList,
  validateHakAksesTiForm,
} from "./hakAksesTiHelpers";

export { JENIS_ORDER, SIFAT_OPTIONS };

const getErrMsg = (err: any, fallback: string) => err?.response?.data?.message || fallback;

export function useHakAksesTiForm(isEdit: boolean, id?: string | number) {
  const router = useRouter();
  const [lookups, setLookups] = useState<HakAksesTiLookupData | null>(null);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  const [namaPemohon, setNamaPemohon] = useState("");
  const [nip, setNip] = useState("");
  const [kontak, setKontak] = useState("");
  const [jabatan, setJabatan] = useState("");
  const [unitKerja, setUnitKerja] = useState<string>("");
  const [email, setEmail] = useState("");

  const [atasanNama, setAtasanNama] = useState("");
  const [atasanNip, setAtasanNip] = useState("");
  const [pjNama, setPjNama] = useState("");
  const [pjNip, setPjNip] = useState("");
  const [agenNama, setAgenNama] = useState("");
  const [agenNip, setAgenNip] = useState("");

  const [jenisPermohonan, setJenisPermohonan] = useState<string>("");
  const [masaMulai, setMasaMulai] = useState("");
  const [masaSelesai, setMasaSelesai] = useState("");
  const [selectedJenis, setSelectedJenis] = useState<number[]>([]);
  const [sistemLainnya, setSistemLainnya] = useState("");
  const [keperluan, setKeperluan] = useState("");
  const [sifat, setSifat] = useState<string>("Permanen");
  const [level, setLevel] = useState<string>("");
  const [waktu, setWaktu] = useState<string>("Jam Kerja");
  const [waktuLainnya, setWaktuLainnya] = useState<string>("");
  const [persetujuan, setPersetujuan] = useState(false);

  const jenisAksesList = useMemo(() => sortJenisAksesList(lookups), [lookups]);

  useEffect(() => {
    (async () => {
      try {
        const res = await getHakAksesTiLookup();
        if (res?.success) setLookups(res.data);
      } catch (err) {
        console.error("Gagal memuat master hak akses", err);
      }
    })();
  }, []);

  useEffect(() => {
    if (!isEdit || !id) return;
    (async () => {
      setLoading(true);
      try {
        const res = await getHakAksesTiDetail(id);
        if (res?.data) {
          const v = normalizeTiDetailValues(res.data);
          setNamaPemohon(v.namaPemohon);
          setNip(v.nip);
          setKontak(v.kontak);
          setJabatan(v.jabatan);
          setUnitKerja(v.unitKerja);
          setEmail(v.email);
          setJenisPermohonan(v.jenisPermohonan);
          setMasaMulai(v.masaMulai);
          setMasaSelesai(v.masaSelesai);
          setSelectedJenis(v.selectedJenis);
          setSistemLainnya(v.sistemLainnya);
          setKeperluan(v.keperluan);
          setSifat(v.sifat);
          setLevel(v.level);
          setWaktu(v.waktu);
          setWaktuLainnya(v.waktuLainnya);
          setPersetujuan(v.persetujuan);
          setAtasanNama(v.atasanNama);
          setAtasanNip(v.atasanNip);
          setPjNama(v.pjNama);
          setPjNip(v.pjNip);
          setAgenNama(v.agenNama);
          setAgenNip(v.agenNip);
        }
      } catch (err: any) {
        toast.error(getErrMsg(err, "Gagal memuat data formulir"));
      } finally {
        setLoading(false);
      }
    })();
  }, [isEdit, id]);

  const toggleJenis = (jid: number) => {
    setSelectedJenis((prev) =>
      prev.includes(jid) ? prev.filter((x) => x !== jid) : [...prev, jid]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateHakAksesTiForm({
      namaPemohon, unitKerja, jenisPermohonan, selectedJenis, waktu, waktuLainnya, persetujuan,
    });
    if (err) return void toast.error(err);

    setSubmitting(true);
    try {
      const payload = buildHakAksesTiPayload({
        namaPemohon, nip, kontak, jabatan, unitKerja, email, jenisPermohonan,
        masaMulai, masaSelesai, selectedJenis, sistemLainnya, keperluan,
        sifat, level, waktu, waktuLainnya, persetujuan,
        atasanNama, atasanNip, pjNama, pjNip, agenNama, agenNip,
      });

      if (isEdit && id) {
        const res = await updateHakAksesTi(id, payload);
        toast.success(res?.message || "Data berhasil diperbarui!");
        router.push(`/smki/hak-akses-ti/detail/${id}`);
      } else {
        const res = await createHakAksesTi(payload);
        toast.success(res?.message || "Formulir berhasil disimpan!");
        const newId = res?.data?.id_hak_akses;
        router.push(newId ? `/smki/hak-akses-ti/detail/${newId}` : "/smki/hak-akses-ti");
      }
    } catch (err: any) {
      toast.error(getErrMsg(err, "Gagal menyimpan formulir"));
    } finally {
      setSubmitting(false);
    }
  };

  return {
    router,
    lookups,
    loading,
    submitting,
    namaPemohon,
    setNamaPemohon,
    nip,
    setNip,
    kontak,
    setKontak,
    jabatan,
    setJabatan,
    unitKerja,
    setUnitKerja,
    email,
    setEmail,
    atasanNama,
    setAtasanNama,
    atasanNip,
    setAtasanNip,
    pjNama,
    setPjNama,
    pjNip,
    setPjNip,
    agenNama,
    setAgenNama,
    agenNip,
    setAgenNip,
    jenisPermohonan,
    setJenisPermohonan,
    masaMulai,
    setMasaMulai,
    masaSelesai,
    setMasaSelesai,
    selectedJenis,
    toggleJenis,
    sistemLainnya,
    setSistemLainnya,
    keperluan,
    setKeperluan,
    sifat,
    setSifat,
    level,
    setLevel,
    waktu,
    setWaktu,
    waktuLainnya,
    setWaktuLainnya,
    persetujuan,
    setPersetujuan,
    jenisAksesList,
    handleSubmit,
  };
}
