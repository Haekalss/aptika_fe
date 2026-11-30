import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  getMatrixDetail,
  getMatrixLookup,
  updateMatrix,
  calcGap,
  standardForPeran,
  buildDefaultRoles,
  buildDefaultEmployees,
  DEFAULT_KORDINATOR_LEVELS,
  DEFAULT_TEAM_TEKNIS_LEVELS,
  errMsg,
  type MatrixDocument,
  type MatrixEmployeeRow,
  type MatrixLookup,
  type MatrixRoleRow,
} from "@/services/smki/matrixCompetencyService";
import { exportMatrixCompetencyXlsx } from "@/utils/smkiMatrixCompetencyXlsx";
import { normalizeDoc, snapshotOf, type TabId } from "./matrixHelpers";
import {
  applyAddEmployee,
  applyAddUnitGroup,
  applyPickPegawai,
  applyResizeComps,
  buildSavePayload,
  buildTrainingFromGaps,
} from "./matrixDetailActions";

export function useMatrixDetail(id: string) {
  const router = useRouter();
  const [doc, setDoc] = useState<MatrixDocument | null>(null);
  const [lookup, setLookup] = useState<MatrixLookup | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [tab, setTab] = useState<TabId>("roles");
  const [onlyNegativeGap, setOnlyNegativeGap] = useState(false);
  const [roleSearch, setRoleSearch] = useState("");
  const [savedSnapshot, setSavedSnapshot] = useState<string | null>(null);
  const [unitToDelete, setUnitToDelete] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getMatrixDetail(id), getMatrixLookup()])
      .then(([d, l]) => {
        const normalized = normalizeDoc(d);
        setDoc(normalized);
        setSavedSnapshot(snapshotOf(normalized));
        setLookup(l);
      })
      .catch(() => {
        toast.error("Dokumen tidak ditemukan.");
        router.push("/smki/matrix-competency");
      })
      .finally(() => setLoading(false));
  }, [id, router]);

  const isDirty = useMemo(
    () => !!doc && savedSnapshot !== null && snapshotOf(doc) !== savedSnapshot,
    [doc, savedSnapshot]
  );

  useEffect(() => {
    if (!isDirty) return;
    const handler = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  const goBack = () => {
    if (isDirty && !window.confirm("Ada perubahan yang belum disimpan. Keluar dari editor tanpa menyimpan?")) {
      return;
    }
    router.push("/smki/matrix-competency");
  };

  const discardChanges = async () => {
    if (!window.confirm("Buang semua perubahan yang belum disimpan dan muat ulang data tersimpan?")) {
      return;
    }
    try {
      const normalized = normalizeDoc(await getMatrixDetail(id));
      setDoc(normalized);
      setSavedSnapshot(snapshotOf(normalized));
      toast.success("Perubahan dibuang, data tersimpan dimuat ulang.");
    } catch {
      toast.error("Gagal memuat ulang data.");
    }
  };

  const isDefault16 = useMemo(() => {
    if (!doc) return true;
    return (
      doc.competencies.length === 16 &&
      doc.competencies.every((c, i) => c === `K-${String(i + 1).padStart(2, "0")}`)
    );
  }, [doc]);

  const nRoles = doc ? (isDefault16 ? 15 : doc.competencies.length) : 15;
  const nEmp = doc ? doc.competencies.length : 16;
  const nGap = doc ? (isDefault16 ? 15 : doc.competencies.length) : 15;

  const displayEmployees = useMemo<MatrixEmployeeRow[]>(() => {
    if (!doc) return [];
    return doc.employees.length > 0 ? doc.employees : buildDefaultEmployees(doc.competencies.length);
  }, [doc]);

  const gaps = useMemo(() => {
    const map = new Map<number, (number | null)[]>();
    if (!doc) return map;
    displayEmployees.forEach((e, idx) => {
      const std =
        standardForPeran(doc.roles, e.peran, doc.nama_unit_kerja) ??
        (e.peran === "Kordinator" ? DEFAULT_KORDINATOR_LEVELS : DEFAULT_TEAM_TEKNIS_LEVELS);
      map.set(idx, calcGap(e.levels.slice(0, nGap), std.slice(0, nGap)));
    });
    return map;
  }, [doc, displayEmployees, nGap]);

  const { gapCount, employeesWithGap } = useMemo(() => {
    let totalPoints = 0;
    let empCount = 0;
    gaps.forEach((g) => {
      const negs = g.filter((v) => (v ?? 0) < 0).length;
      totalPoints += negs;
      if (negs > 0) empCount += 1;
    });
    return { gapCount: totalPoints, employeesWithGap: empCount };
  }, [gaps]);

  const roleGroups = useMemo(() => {
    if (!doc) return [];
    const groups: { unit: string; items: { row: MatrixRoleRow; index: number }[] }[] = [];
    doc.roles.forEach((row, index) => {
      const u = row.unit_label || "SMKI Bidang.....";
      const found = groups.find((g) => g.unit === u);
      if (found) found.items.push({ row, index });
      else groups.push({ unit: u, items: [{ row, index }] });
    });
    return groups;
  }, [doc]);

  const filteredRoleGroups = useMemo(() => {
    const q = roleSearch.trim().toLowerCase();
    return q ? roleGroups.filter((g) => g.unit.toLowerCase().includes(q)) : roleGroups;
  }, [roleGroups, roleSearch]);

  const setField = (k: "nama_unit_kerja", v: string) =>
    setDoc((d) => (d ? { ...d, [k]: v } : d));

  const setComp = (i: number, v: string) =>
    setDoc((d) => (d ? { ...d, competencies: d.competencies.map((c, idx) => (idx === i ? v : c)) } : d));

  const resizeComps = (next: string[]) => setDoc((d) => (d ? applyResizeComps(d, next) : d));

  const updateRole = (i: number, patch: Partial<MatrixRoleRow>) =>
    setDoc((d) => (d ? { ...d, roles: d.roles.map((r, idx) => (idx === i ? { ...r, ...patch } : r)) } : d));

  const updateUnitNameInGroup = (oldUnit: string, newUnit: string) =>
    setDoc((d) =>
      d ? { ...d, roles: d.roles.map((r) => (r.unit_label === oldUnit ? { ...r, unit_label: newUnit } : r)) } : d
    );

  const removeUnitGroup = (unitName: string) =>
    setDoc((d) => (d ? { ...d, roles: d.roles.filter((r) => r.unit_label !== unitName) } : d));

  const updateEmp = (i: number, patch: Partial<MatrixEmployeeRow>) =>
    setDoc((d) => {
      if (!d) return d;
      const baseList = d.employees.length > 0 ? d.employees : buildDefaultEmployees(d.competencies.length);
      return { ...d, employees: baseList.map((e, idx) => (idx === i ? { ...e, ...patch } : e)) };
    });

  const pickPegawai = (i: number, asetId: string) =>
    setDoc((d) => (d ? applyPickPegawai(d, i, asetId, lookup) : d));

  const addUnitGroup = () =>
    setDoc((d) => (d ? applyAddUnitGroup(d, roleGroups.length) : d));

  const resetStandardRoles = () =>
    setDoc((d) => {
      if (!d) return d;
      toast.success("Standar 7 Bidang SMKI (FR-031) berhasil dimuat.");
      return { ...d, roles: buildDefaultRoles(d.competencies.length) };
    });

  const resetDefaultEmployees = () =>
    setDoc((d) => {
      if (!d) return d;
      toast.success("6 baris standar Employee Matrix FR-031 berhasil dimuat.");
      return { ...d, employees: buildDefaultEmployees(d.competencies.length) };
    });

  const addEmployee = () => setDoc((d) => (d ? applyAddEmployee(d) : d));

  const addTraining = () =>
    setDoc((d) =>
      d ? { ...d, trainings: [...d.trainings, { nama: "", jabatan: "", usulan_training: "" }] } : d
    );

  const generateTraining = () => {
    if (!doc) return;
    const rows = buildTrainingFromGaps(doc, displayEmployees, gaps);
    if (!rows.length) {
      toast("Seluruh pegawai sudah memenuhi standar (tidak ada gap negatif).");
      return;
    }
    setDoc((d) => (d ? { ...d, trainings: [...d.trainings, ...rows] } : d));
    setTab("training");
    toast.success(`${rows.length} usulan training berhasil ditarik dari Gap Analisis.`);
  };

  const save = async () => {
    if (!doc) return;
    const comps = doc.competencies.map((c) => c.trim()).filter(Boolean);
    if (!comps.length) return toast.error("Minimal 1 kompetensi wajib diisi.");
    for (const [i, r] of doc.roles.entries()) {
      if (!r.unit_label.trim()) return toast.error(`Standar Peran baris ${i + 1}: nama bidang wajib diisi.`);
    }
    setSaving(true);
    try {
      const saved = await updateMatrix(doc.id, buildSavePayload(doc, comps, displayEmployees));
      const normalized = normalizeDoc(saved);
      setDoc(normalized);
      setSavedSnapshot(snapshotOf(normalized));
      toast.success("Matriks kompetensi berhasil disimpan.");
      router.push("/smki/matrix-competency");
    } catch (err) {
      toast.error(errMsg(err, "Gagal menyimpan matriks."));
    } finally {
      setSaving(false);
    }
  };

  const doExport = async () => {
    if (!doc) return;
    setExporting(true);
    try {
      await exportMatrixCompetencyXlsx({ ...doc, employees: displayEmployees });
      toast.success("File Excel FR-031 berhasil diunduh.");
    } catch {
      toast.error("Gagal mengekspor Excel.");
    } finally {
      setExporting(false);
    }
  };

  return {
    doc, setDoc, lookup, loading, saving, exporting, tab, setTab,
    onlyNegativeGap, setOnlyNegativeGap, roleSearch, setRoleSearch,
    unitToDelete, setUnitToDelete, isDirty, goBack, discardChanges,
    nRoles, nEmp, nGap, displayEmployees, gaps, gapCount, employeesWithGap,
    roleGroups, filteredRoleGroups, setField, setComp, resizeComps,
    updateRole, updateUnitNameInGroup, removeUnitGroup, updateEmp, pickPegawai,
    addUnitGroup, resetStandardRoles, resetDefaultEmployees, addEmployee,
    addTraining, generateTraining, save, doExport,
  };
}
