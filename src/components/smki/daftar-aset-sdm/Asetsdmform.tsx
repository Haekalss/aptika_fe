"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ChevronLeft, Loader2, Save } from "lucide-react";
import toast from "react-hot-toast";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import {
  PelatihanItem,
  createAsetSdm,
  getAsetSdm,
  getUnitKerjaOptions,
  updateAsetSdm,
} from "@/services/smki/daftarAsetSDM";
import {
  EMPTY_FORM,
  Errors,
  FormValues,
  LIST_PATH,
  UnitOption,
  buildAsetSdmPayload,
  focus,
  focusFirstError,
  validateAsetSdmForm,
} from "@/components/smki/daftar-aset-sdm/AsetSdmFormHelpers";
import { AsetSdmFormSections } from "@/components/smki/daftar-aset-sdm/AsetSdmFormSections";

export default function AsetSdmForm({ mode }: { mode: "create" | "edit" }) {
  const router = useRouter();
  const params = useParams<{ id?: string }>();
  const id = mode === "edit" ? params?.id : undefined;

  const [values, setValues] = useState<FormValues>(EMPTY_FORM);
  const [units, setUnits] = useState<UnitOption[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [kodeAset, setKodeAset] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const [unitOptions, found] = await Promise.all([
          getUnitKerjaOptions(),
          mode === "edit" && id ? getAsetSdm(id) : Promise.resolve(null),
        ]);
        if (cancelled) return;

        setUnits(unitOptions);

        if (found) {
          setKodeAset(found.kode_aset ?? null);
          setValues({
            nama: found.nama ?? "",
            nip: found.nip ?? "",
            pangkat_golongan: found.pangkat_golongan ?? "",
            jabatan: found.jabatan ?? "",
            tmt_jabatan: found.tmt_jabatan ?? "",
            unit_kerja_id: found.unit_kerja_id != null ? String(found.unit_kerja_id) : "",
            jabatan_smki: found.jabatan_smki ?? "",
            tanggung_jawab: found.tanggung_jawab ?? "",
            jenjang: found.jenjang ?? "",
            jurusan: found.jurusan ?? "",
            tahun_lulus: found.tahun_lulus ?? "",
            pelatihan:
              found.pelatihan.length > 0
                ? found.pelatihan.map((p) => ({ nama: p.nama, tahun: String(p.tahun) }))
                : [{ nama: "", tahun: "" }],
          });
        }
      } catch (err: any) {
        if (cancelled) return;
        setLoadError(
          err?.response?.status === 404
            ? "Data aset SDM tidak ditemukan atau sudah dihapus."
            : err?.response?.data?.message || err?.message || "Gagal memuat data aset SDM."
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [mode, id]);

  const set = <K extends keyof FormValues>(key: K, val: FormValues[K]) => {
    setValues((v) => ({ ...v, [key]: val }));
    if (errors[key as string]) setErrors((e) => ({ ...e, [key]: "" }));
  };

  const setPelatihan = (idx: number, patch: Partial<PelatihanItem>) => {
    setValues((v) => ({
      ...v,
      pelatihan: v.pelatihan.map((p, i) => (i === idx ? { ...p, ...patch } : p)),
    }));
    setErrors((e) => ({ ...e, [`pelatihan_nama_${idx}`]: "", [`pelatihan_tahun_${idx}`]: "" }));
  };

  const addPelatihan = () =>
    setValues((v) => ({ ...v, pelatihan: [...v.pelatihan, { nama: "", tahun: "" }] }));

  const removePelatihan = (idx: number) => {
    setValues((v) => ({
      ...v,
      pelatihan:
        v.pelatihan.length === 1
          ? [{ nama: "", tahun: "" }]
          : v.pelatihan.filter((_, i) => i !== idx),
    }));
    setErrors((e) => {
      const next: Errors = {};
      Object.entries(e).forEach(([k, msg]) => {
        if (!k.startsWith("pelatihan_")) next[k] = msg;
      });
      return next;
    });
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const found = validateAsetSdmForm(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      toast.error("Periksa kembali isian yang ditandai.");
      focusFirstError(found);
      return;
    }

    const { payload, keptRows } = buildAsetSdmPayload(values);
    setSaving(true);
    try {
      if (mode === "edit" && id) await updateAsetSdm(id, payload);
      else await createAsetSdm(payload);

      toast.success(mode === "edit" ? "Perubahan aset SDM tersimpan." : "Aset SDM berhasil ditambahkan.");
      router.push(LIST_PATH);
    } catch (err: any) {
      const serverErrors = err?.response?.data?.errors as Record<string, string[]> | undefined;
      if (err?.response?.status === 422 && serverErrors) {
        const mapped: Errors = {};
        Object.entries(serverErrors).forEach(([key, msgs]) => {
          const m = key.match(/^pelatihan\.(\d+)\.(nama|tahun)$/);
          if (m) {
            const original = keptRows[Number(m[1])]?.originalIndex ?? Number(m[1]);
            mapped[`pelatihan_${m[2]}_${original}`] = msgs[0];
          } else {
            mapped[key] = msgs[0];
          }
        });
        setErrors(mapped);
        toast.error("Periksa kembali isian yang ditandai.");
        requestAnimationFrame(() => focusFirstError(mapped));
      } else {
        toast.error(err?.response?.data?.message || err?.message || "Gagal menyimpan data aset SDM.");
      }
      setSaving(false);
    }
  };

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="flex flex-col gap-5 pb-12">
        <div>
          <Link
            href={LIST_PATH}
            className={`inline-flex items-center gap-1 rounded-md text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:text-emerald-700 ${focus}`}
          >
            <ChevronLeft size={13} aria-hidden="true" /> Manajemen Daftar Aset SDM
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {mode === "edit" ? "Ubah Data Aset SDM" : "Formulir Daftar Aset SDM"}
            </h1>
            {mode === "edit" && kodeAset && !loading && !loadError && (
              <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
                {kodeAset}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {mode === "edit"
              ? "Perbarui informasi kepegawaian, tim, pendidikan, dan pelatihan."
              : "Lengkapi informasi kepegawaian, tim, pendidikan, dan pelatihan."}
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/90 py-16" role="status">
            <Loader2 size={24} className="animate-spin text-emerald-600" aria-hidden="true" />
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Memuat data aset SDM...</span>
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/90 py-16 text-center" role="alert">
            <AlertCircle size={30} className="text-amber-600" aria-hidden="true" />
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{loadError}</p>
            <Link href={LIST_PATH} className={`mt-1 rounded-md text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline ${focus}`}>
              Kembali ke daftar
            </Link>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
            <AsetSdmFormSections
              values={values}
              errors={errors}
              units={units}
              set={set}
              setPelatihan={setPelatihan}
              addPelatihan={addPelatihan}
              removePelatihan={removePelatihan}
            />

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => router.push(LIST_PATH)}
                  disabled={saving}
                  className={`flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-6 py-2.5 text-xs font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 sm:flex-none ${focus}`}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-60 sm:flex-none ${focus}`}
                >
                  {saving ? <Loader2 size={15} className="animate-spin" aria-hidden="true" /> : <Save size={15} aria-hidden="true" />}
                  {mode === "edit" ? "Simpan Perubahan" : "Simpan Data SDM"}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </ServiceRouteGuard>
  );
}
