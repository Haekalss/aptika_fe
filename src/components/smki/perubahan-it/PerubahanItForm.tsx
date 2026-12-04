"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import toast from "react-hot-toast";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import { useAuthStore } from "@/store/useAuthStore";
import {
  extractFieldErrors,
  extractMessage,
  getPerubahanIt,
  getPerubahanItLookup,
  simpanPerubahanIt,
  type Lampiran,
  type PerubahanIt,
  type PerubahanItInput,
  type PerubahanItLookup,
} from "@/services/smki/perubahanIt";
import PerubahanItAksiModal from "./PerubahanItAksiModal";
import { EMPTY, LIST_PATH, focusFirstError, inputCls, validate, type Errors } from "./formHelpers";
import {
  applyDefaultCreateValues,
  filterPickedLampiran,
  formatLoadError,
  mapDetailToPerubahanInput,
} from "./perubahanItFormLogic";
import {
  PerubahanItFormFooter,
  PerubahanItFormHeader,
  PerubahanItReturnBanner,
  PerubahanItStatusView,
} from "./PerubahanItFormChrome";
import { useViewportScrollLock } from "./useViewportScrollLock";
import { FormSections01To03 } from "./sections/FormSections01To03";
import { FormSection04 } from "./sections/FormSection04";
import TahapanOtorisasiSection from "./sections/TahapanOtorisasiSection";

export default function PerubahanItForm(props: { mode: "create" | "edit" }) {
  const { mode } = props;
  const router = useRouter();
  const params = useParams();
  const rawId = params?.id;
  const id = mode === "edit" ? (typeof rawId === "string" ? rawId : undefined) : undefined;
  const auth = useAuthStore() as unknown as { user: { id: number; name: string } | null };
  const rootRef = useViewportScrollLock();

  const [values, setValues] = useState<PerubahanItInput>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState<null | "draft" | "ajukan">(null);
  const [item, setItem] = useState<PerubahanIt | null>(null);
  const [lookup, setLookup] = useState<PerubahanItLookup>({ unit_kerja: [], perangkat_daerah: [], pengguna: [] });

  const [lampiranLama, setLampiranLama] = useState<Lampiran[]>([]);
  const [hapusIds, setHapusIds] = useState<number[]>([]);
  const [berkasBaru, setBerkasBaru] = useState<File[]>([]);
  const [konfirmasiAjukan, setKonfirmasiAjukan] = useState(false);

  const pemohonNama = item?.pemohon || auth.user?.name || "-";

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const detailPromise = id ? getPerubahanIt(id) : Promise.resolve(null);
        const [opsi, data] = await Promise.all([getPerubahanItLookup("all"), detailPromise]);
        if (cancelled) return;
        setLookup(opsi);
        if (!data) {
          setValues((prev) => applyDefaultCreateValues(prev, opsi));
          return;
        }
        if (!data.izin.can_edit) {
          setLoadError("Formulir ini tidak dapat diubah. Hanya formulir berstatus Draft atau Dikembalikan yang bisa diubah.");
          return;
        }
        setItem(data);
        setLampiranLama(data.lampiran);
        setValues(mapDetailToPerubahanInput(data));
      } catch (err: any) {
        setLoadError(formatLoadError(err));
      } finally {
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  const set = <K extends keyof PerubahanItInput>(key: K, value: PerubahanItInput[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: "" } : prev));
  };

  const lampiranAktif = useMemo(() => lampiranLama.filter((l) => !hapusIds.includes(l.id)), [lampiranLama, hapusIds]);
  const totalLampiran = lampiranAktif.length + berkasBaru.length;
  const opsiPengguna = useMemo(
    () => lookup.pengguna.map((u) => ({ value: String(u.id), label: u.punya_spesimen ? u.nama : `${u.nama} (belum ada spesimen TTE)` })),
    [lookup.pengguna]
  );

  const refreshLookup = useCallback(async () => {
    try { setLookup(await getPerubahanItLookup("all")); } catch { /* abaikan */ }
  }, []);

  const tambahBerkas = (picked: File[]) => {
    const { accepted, errorMsg } = filterPickedLampiran(picked, totalLampiran);
    setBerkasBaru((prev) => [...prev, ...accepted]);
    setErrors((prev) => ({ ...prev, lampiran: errorMsg }));
  };

  const applyValidationErrors = (errs: Errors, msg: string) => {
    setErrors(errs);
    setKonfirmasiAjukan(false);
    toast.error(msg);
    requestAnimationFrame(() => focusFirstError(errs));
  };

  const ensureValidBeforeAjukan = () => {
    const errs = validate(values);
    const hasErr = Object.keys(errs).length > 0;
    if (hasErr) applyValidationErrors(errs, "Lengkapi isian wajib sebelum mengajukan.");
    return !hasErr;
  };

  const handleOpenKonfirmasiAjukan = () => {
    if (ensureValidBeforeAjukan()) setKonfirmasiAjukan(true);
  };

  const simpan = async (aksiSimpan: "draft" | "ajukan") => {
    if (saving) return;
    if (aksiSimpan === "ajukan" && !ensureValidBeforeAjukan()) return;
    setSaving(aksiSimpan);
    try {
      const { message } = await simpanPerubahanIt(values, { aksiSimpan, lampiranBaru: berkasBaru, hapusLampiranIds: hapusIds }, id);
      toast.success(message || "Berhasil disimpan.");
      router.push(LIST_PATH);
    } catch (err: any) {
      const mapped = extractFieldErrors(err);
      if (Object.keys(mapped).length > 0) {
        applyValidationErrors(mapped, "Periksa kembali isian yang ditandai.");
      } else {
        setKonfirmasiAjukan(false);
        toast.error(extractMessage(err, "Gagal menyimpan permintaan perubahan TI."));
      }
      setSaving(null);
    }
  };

  const bind = (key: keyof PerubahanItInput) => {
    const hasErr = Boolean(errors[key]);
    const invalidAttr = hasErr ? (true as const) : undefined;
    return {
      id: key as string,
      "aria-invalid": invalidAttr,
      "aria-describedby": `${key}-err`,
    };
  };
  const text = (key: keyof PerubahanItInput, placeholder: string, max = 255) => (
    <input {...bind(key)} maxLength={max} value={values[key]} onChange={(e) => set(key, e.target.value as never)} placeholder={placeholder} className={inputCls(!!errors[key])} />
  );
  const area = (key: keyof PerubahanItInput, placeholder: string, rows = 3) => (
    <textarea {...bind(key)} rows={rows} maxLength={5000} value={values[key]} onChange={(e) => set(key, e.target.value as never)} placeholder={placeholder} className={`${inputCls(!!errors[key])} resize-y`} />
  );

  const select = (key: keyof PerubahanItInput, placeholder: string, options: { value: string; label: string }[]) => (
    <div className="relative">
      <select {...bind(key)} value={values[key]} onChange={(e) => set(key, e.target.value as never)} className={`${inputCls(!!errors[key])} appearance-none pr-9`}>
        <option value="">{placeholder}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <ChevronDown size={15} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden="true" />
    </div>
  );

  const busy = saving !== null;
  const dikembalikan = item?.status === "dikembalikan";
  const showStatusView = Boolean(loading || loadError);

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div ref={rootRef} className="flex flex-col gap-5 overflow-hidden pb-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        <PerubahanItFormHeader mode={mode} item={item} loading={loading} loadError={loadError} />

        {showStatusView ? (
          <PerubahanItStatusView loading={loading} loadError={loadError} />
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); simpan("draft"); }} noValidate className="flex flex-col gap-5">
            <PerubahanItReturnBanner note={dikembalikan ? item?.catatan_pengembalian : null} />
            <FormSections01To03 pemohonNama={pemohonNama} values={values} errors={errors} lookup={lookup} set={set} text={text} area={area} select={select} />
            <FormSection04 values={values} errors={errors} lampiranAktif={lampiranAktif} berkasBaru={berkasBaru} hapusIds={hapusIds} set={set} bind={bind} area={area} onTambahBerkas={tambahBerkas} onHapusLama={(lid) => setHapusIds((p) => [...p, lid])} onBatalBaru={(idx) => setBerkasBaru((p) => p.filter((_, i) => i !== idx))} onBatalHapus={() => setHapusIds([])} />
            <TahapanOtorisasiSection authUserId={auth.user?.id} refreshLookup={refreshLookup} pemohonNama={pemohonNama} item={item} values={values} opsiPengguna={opsiPengguna} set={set} errors={errors} />
            <PerubahanItFormFooter busy={busy} saving={saving} mode={mode} dikembalikan={dikembalikan} onOpenAjukan={handleOpenKonfirmasiAjukan} />
          </form>
        )}
      </div>

      <PerubahanItAksiModal open={konfirmasiAjukan} aksi="ajukan" noRfc={item?.no_rfc || "Permintaan baru"} submitting={saving === "ajukan"} onCancel={() => setKonfirmasiAjukan(false)} onSubmit={() => simpan("ajukan")} />
    </ServiceRouteGuard>
  );
}
