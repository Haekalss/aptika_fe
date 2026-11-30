import {
  Building2,
  GraduationCap,
  Layers,
  ShieldCheck,
  Users,
} from "lucide-react";

export const K006_TEXT =
  "Kemampuan yang terdapat pada K-006 Kebijakan Standar Kompetensi Sistem Manajemen Keamanan Informasi";

export const LEVEL_META: {
  level: number;
  short: string;
  desc: string;
  pillCls: string;
  selectCls: string;
}[] = [
  {
    level: 0,
    short: "Lv 0 • Tidak Perlu",
    desc: "Tidak perlu memiliki pengetahuan",
    pillCls:
      "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
    selectCls:
      "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
  },
  {
    level: 1,
    short: "Lv 1 • Dasar",
    desc: "Harus memiliki pengetahuan dasar",
    pillCls:
      "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300",
    selectCls:
      "border-amber-200 bg-amber-50/90 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200",
  },
  {
    level: 2,
    short: "Lv 2 • Didukung",
    desc: "Harus dilakukan dengan dukungan",
    pillCls:
      "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900/60 dark:bg-sky-950/50 dark:text-sky-300",
    selectCls:
      "border-sky-200 bg-sky-50/90 text-sky-900 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-200",
  },
  {
    level: 3,
    short: "Lv 3 • Mandiri",
    desc: "Harus memiliki pengetahuan & melakukannya secara mandiri",
    pillCls:
      "border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-indigo-300",
    selectCls:
      "border-indigo-200 bg-indigo-50/90 text-indigo-900 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-indigo-200",
  },
  {
    level: 4,
    short: "Lv 4 • Mahir & Melatih",
    desc: "Harus pandai teori dan praktis dan bisa melatih",
    pillCls:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300",
    selectCls:
      "border-emerald-300 bg-emerald-100/90 text-emerald-950 font-extrabold dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200",
  },
];

export function getLevelSelectCls(v: number | null | undefined): string {
  const idx = Math.min(4, Math.max(0, Number(v ?? 0)));
  return LEVEL_META[idx]?.selectCls ?? LEVEL_META[0].selectCls;
}

export function getGapBadgeCls(g: number | null | undefined): string {
  if (g === null || g === undefined) {
    return "border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-800/40";
  }
  if (g < 0) {
    return "border-rose-200 bg-rose-50 text-rose-700 font-extrabold dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300";
  }
  if (g === 0) {
    return "border-slate-200/80 bg-slate-100/80 text-slate-600 font-semibold dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300";
  }
  return "border-emerald-200 bg-emerald-50 text-emerald-700 font-bold dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300";
}

export function shortCompCode(label: string | undefined, index: number): string {
  const t = (label ?? "").trim();
  if (!t || /^K-\d+$/i.test(t)) {
    return `K-${String(index + 1).padStart(2, "0")}`;
  }
  return t.length > 10 ? `K-${String(index + 1).padStart(2, "0")}` : t;
}

export function fullCompTooltip(label: string | undefined, index: number): string {
  const code = `K-${String(index + 1).padStart(2, "0")}`;
  const t = (label ?? "").trim();
  if (!t || /^K-\d+$/i.test(t)) {
    return `${code} — ${K006_TEXT}`;
  }
  return `${code} — ${t}`;
}

export const TABS = [
  { id: "roles", label: "Standar Peran (Roles)", icon: ShieldCheck },
  { id: "employees", label: "Kompetensi Pegawai", icon: Users },
  { id: "gap", label: "Gap Analisis", icon: Layers },
  { id: "training", label: "Rencana Training", icon: GraduationCap },
  { id: "dokumen", label: "Daftar Kompetensi (K-006)", icon: Building2 },
] as const;

export type TabId = (typeof TABS)[number]["id"];

import {
  buildDefaultRoles,
  buildDefaultEmployees,
  DEFAULT_EMPLOYEE_LEVELS,
  DEFAULT_KORDINATOR_LEVELS,
  DEFAULT_TEAM_TEKNIS_LEVELS,
  type MatrixDocument,
} from "@/services/smki/matrixCompetencyService";

export function level0(v: number): number {
  const n = Number(v);
  if (!Number.isFinite(n)) return 0;
  return Math.min(4, Math.max(0, Math.round(n)));
}

export function fit(levels: number[], len: number, fallback?: number[]): number[] {
  const out = Array(len).fill(0);
  for (let i = 0; i < len; i++) {
    const v = levels[i] ?? fallback?.[i] ?? 0;
    out[i] = level0(v);
  }
  return out;
}

export function snapshotOf(d: MatrixDocument): string {
  return JSON.stringify({
    unit: d.nama_unit_kerja ?? "",
    comps: d.competencies,
    roles: d.roles.map((r) => [r.unit_label, r.peran, r.levels]),
    employees: d.employees.map((e) => [
      e.aset_sdm_id ?? null,
      e.nama,
      e.nip ?? "",
      e.jabatan,
      e.peran,
      e.levels,
      e.usulan_training ?? "",
    ]),
    trainings: d.trainings,
  });
}

export function normalizeDoc(d: MatrixDocument): MatrixDocument {
  const n = d.competencies?.length || 16;
  const rawRoles = d.roles ?? [];
  const allZero =
    rawRoles.length <= 2 &&
    rawRoles.every((r) => (r.levels ?? []).every((v) => Number(v) === 0));

  const roles = allZero
    ? buildDefaultRoles(n)
    : rawRoles.map((r) => ({ ...r, levels: fit(r.levels ?? [], n) }));

  const rawEmployees = d.employees ?? [];
  const allEmpZero =
    rawEmployees.length > 0 &&
    rawEmployees.every((e) => (e.levels ?? []).every((v) => Number(v) === 0));

  const employees =
    rawEmployees.length > 0 && !allEmpZero
      ? rawEmployees.map((e, idx) => ({
          ...e,
          levels: fit(
            e.levels ?? [],
            n,
            DEFAULT_EMPLOYEE_LEVELS[idx]?.levels ??
              (e.peran === "Kordinator"
                ? DEFAULT_KORDINATOR_LEVELS
                : DEFAULT_TEAM_TEKNIS_LEVELS)
          ),
        }))
      : buildDefaultEmployees(n);

  return {
    ...d,
    nama_unit_kerja: d.nama_unit_kerja ?? "",
    roles,
    employees,
  };
}
