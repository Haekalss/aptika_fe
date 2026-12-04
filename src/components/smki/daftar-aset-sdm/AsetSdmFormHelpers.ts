import { AsetSdmInput, PelatihanItem } from "@/services/smki/daftarAsetSDM";

export const LIST_PATH = "/smki/daftar-aset-sdm";
export const MIN_YEAR = 1950;

export const focus =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-1";

export const inputCls = (invalid: boolean) =>
  `w-full rounded-xl border bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 placeholder-slate-500 dark:placeholder-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
    invalid ? "border-rose-400 dark:border-rose-600" : "border-slate-200 dark:border-slate-700"
  }`;

export type FormValues = {
  nama: string;
  nip: string;
  pangkat_golongan: string;
  jabatan: string;
  tmt_jabatan: string;
  unit_kerja_id: string;
  jabatan_smki: string;
  tanggung_jawab: string;
  jenjang: string;
  jurusan: string;
  tahun_lulus: string;
  pelatihan: PelatihanItem[];
};

export type UnitOption = { id: number; nama: string };
export type Errors = Record<string, string>;

export const EMPTY_FORM: FormValues = {
  nama: "",
  nip: "",
  pangkat_golongan: "",
  jabatan: "",
  tmt_jabatan: "",
  unit_kerja_id: "",
  jabatan_smki: "",
  tanggung_jawab: "",
  jenjang: "",
  jurusan: "",
  tahun_lulus: "",
  pelatihan: [
    { nama: "", tahun: "" },
    { nama: "", tahun: "" },
  ],
};

const FIELD_ORDER = [
  "nama",
  "nip",
  "pangkat_golongan",
  "jabatan",
  "tmt_jabatan",
  "unit_kerja_id",
  "jabatan_smki",
  "tanggung_jawab",
  "jenjang",
  "jurusan",
  "tahun_lulus",
];

export function validateAsetSdmForm(v: FormValues): Errors {
  const e: Errors = {};
  const year = new Date().getFullYear();
  const req = (key: keyof FormValues, msg: string) => {
    if (!String(v[key]).trim()) e[key] = msg;
  };

  req("nama", "Nama wajib diisi.");
  req("pangkat_golongan", "Pangkat / golongan wajib diisi.");
  req("jabatan", "Jabatan wajib diisi.");
  req("unit_kerja_id", "Pilih unit kerja.");
  req("jabatan_smki", "Jabatan di SMKI wajib diisi.");
  req("tanggung_jawab", "Tanggung jawab wajib diisi.");
  req("jenjang", "Pilih jenjang pendidikan.");
  req("jurusan", "Jurusan wajib diisi.");

  if (!v.nip.trim()) e.nip = "NIP wajib diisi.";
  else if (!/^\d{18}$/.test(v.nip.trim())) e.nip = "NIP harus 18 digit angka.";

  if (!v.tahun_lulus.trim()) e.tahun_lulus = "Tahun lulus wajib diisi.";
  else if (!/^\d{4}$/.test(v.tahun_lulus) || +v.tahun_lulus < MIN_YEAR || +v.tahun_lulus > year)
    e.tahun_lulus = `Masukkan tahun antara ${MIN_YEAR} dan ${year}.`;

  v.pelatihan.forEach((p, i) => {
    const hasNama = p.nama.trim() !== "";
    const hasTahun = p.tahun.trim() !== "";
    if (!hasNama && !hasTahun) return;
    if (!hasNama) e[`pelatihan_nama_${i}`] = "Nama pelatihan wajib diisi.";
    if (!hasTahun || !/^\d{4}$/.test(p.tahun.trim()) || +p.tahun < MIN_YEAR || +p.tahun > year)
      e[`pelatihan_tahun_${i}`] = `Tahun ${MIN_YEAR}–${year}.`;
  });
  return e;
}

export function focusFirstError(errs: Errors) {
  const keys = [
    ...FIELD_ORDER,
    ...Object.keys(errs).filter((k) => k.startsWith("pelatihan_")).sort(),
  ];
  const first = keys.find((k) => errs[k]);
  if (first) document.getElementById(first)?.focus();
}

export function buildAsetSdmPayload(values: FormValues) {
  const keptRows = values.pelatihan
    .map((p, originalIndex) => ({ p, originalIndex }))
    .filter(({ p }) => p.nama.trim() && p.tahun.trim());

  const payload: AsetSdmInput = {
    nama: values.nama.trim(),
    nip: values.nip.trim(),
    pangkat_golongan: values.pangkat_golongan.trim(),
    jabatan: values.jabatan.trim(),
    tmt_jabatan: values.tmt_jabatan || null,
    unit_kerja_id: Number(values.unit_kerja_id),
    jabatan_smki: values.jabatan_smki.trim(),
    tanggung_jawab: values.tanggung_jawab.trim(),
    jenjang: values.jenjang,
    jurusan: values.jurusan.trim(),
    tahun_lulus: Number(values.tahun_lulus),
    pelatihan: keptRows.map(({ p }) => ({ nama: p.nama.trim(), tahun: Number(p.tahun) })),
  };

  return { payload, keptRows };
}
