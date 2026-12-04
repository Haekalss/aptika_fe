"use client";

import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import ConfirmModal from "@/components/ui/ConfirmModal";
import MatrixRolesTab from "@/components/smki/matrix-competency/tabs/MatrixRolesTab";
import MatrixEmployeesTab from "@/components/smki/matrix-competency/tabs/MatrixEmployeesTab";
import MatrixGapTab from "@/components/smki/matrix-competency/tabs/MatrixGapTab";
import MatrixTrainingTab from "@/components/smki/matrix-competency/tabs/MatrixTrainingTab";
import MatrixDokumenTab from "@/components/smki/matrix-competency/tabs/MatrixDokumenTab";
import MatrixDetailHeader from "@/components/smki/matrix-competency/MatrixDetailHeader";
import MatrixDetailTabsNav from "@/components/smki/matrix-competency/MatrixDetailTabsNav";
import { useMatrixDetail } from "@/components/smki/matrix-competency/useMatrixDetail";

export default function MatrixDetailPage() {
  const params = useParams<{ id: string }>();
  const {
    doc,
    setDoc,
    lookup,
    loading,
    saving,
    exporting,
    tab,
    setTab,
    onlyNegativeGap,
    setOnlyNegativeGap,
    roleSearch,
    setRoleSearch,
    unitToDelete,
    setUnitToDelete,
    isDirty,
    goBack,
    discardChanges,
    nRoles,
    nEmp,
    nGap,
    displayEmployees,
    gaps,
    gapCount,
    employeesWithGap,
    roleGroups,
    filteredRoleGroups,
    setField,
    setComp,
    resizeComps,
    updateRole,
    updateUnitNameInGroup,
    removeUnitGroup,
    updateEmp,
    pickPegawai,
    addUnitGroup,
    resetStandardRoles,
    resetDefaultEmployees,
    addEmployee,
    addTraining,
    generateTraining,
    save,
    doExport,
  } = useMatrixDetail(params.id);

  if (loading || !doc) {
    return (
      <ServiceRouteGuard requiredService="SMKI">
        <div className="rounded-2xl border border-slate-200 bg-white p-14 text-center text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-900">
          <Loader2 size={24} className="mx-auto mb-2 animate-spin text-emerald-600" />
          Memuat dokumen matriks kompetensi...
        </div>
      </ServiceRouteGuard>
    );
  }

  const unitTitle = doc.nama_unit_kerja?.trim() || "SMKI Bidang (Semua Unit)";

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="flex min-w-0 flex-col gap-4 pb-6">
        <MatrixDetailHeader
          doc={doc}
          lookup={lookup}
          unitTitle={unitTitle}
          isDirty={isDirty}
          saving={saving}
          exporting={exporting}
          roleGroupsCount={roleGroups.length}
          employeesCount={displayEmployees.length}
          gapCount={gapCount}
          employeesWithGap={employeesWithGap}
          onBack={goBack}
          onDiscard={discardChanges}
          onExport={doExport}
          onSave={save}
          onUnitChange={(value) => setField("nama_unit_kerja", value)}
        />

        <MatrixDetailTabsNav
          tab={tab}
          onSelectTab={setTab}
          roleGroupsCount={roleGroups.length}
          employeesCount={displayEmployees.length}
          gapCount={gapCount}
          trainingsCount={doc.trainings.length}
        />

        {tab === "roles" && (
          <MatrixRolesTab
            doc={doc}
            nRoles={nRoles}
            roleSearch={roleSearch}
            setRoleSearch={setRoleSearch}
            resetStandardRoles={resetStandardRoles}
            addUnitGroup={addUnitGroup}
            filteredRoleGroups={filteredRoleGroups}
            updateUnitNameInGroup={updateUnitNameInGroup}
            setUnitToDelete={setUnitToDelete}
            updateRole={updateRole}
            setComp={setComp}
          />
        )}

        {tab === "employees" && (
          <MatrixEmployeesTab
            unitTitle={unitTitle}
            resetDefaultEmployees={resetDefaultEmployees}
            addEmployee={addEmployee}
            nEmp={nEmp}
            doc={doc}
            setDoc={setDoc}
            displayEmployees={displayEmployees}
            lookup={lookup}
            pickPegawai={pickPegawai}
            updateEmp={updateEmp}
            setComp={setComp}
          />
        )}

        {tab === "gap" && (
          <MatrixGapTab
            unitTitle={unitTitle}
            onlyNegativeGap={onlyNegativeGap}
            setOnlyNegativeGap={setOnlyNegativeGap}
            nGap={nGap}
            doc={doc}
            gaps={gaps}
            employeesWithGap={employeesWithGap}
            generateTraining={generateTraining}
            displayEmployees={displayEmployees}
          />
        )}

        {tab === "training" && (
          <MatrixTrainingTab
            unitTitle={unitTitle}
            generateTraining={generateTraining}
            addTraining={addTraining}
            doc={doc}
            setDoc={setDoc}
            employeesWithGap={employeesWithGap}
            displayEmployees={displayEmployees}
            lookup={lookup}
          />
        )}

        {tab === "dokumen" && (
          <MatrixDokumenTab
            doc={doc}
            resizeComps={resizeComps}
            setComp={setComp}
          />
        )}
      </div>

      <ConfirmModal
        isOpen={!!unitToDelete}
        title={`Hapus bidang ${unitToDelete ?? ""}?`}
        message="Seluruh baris standar Kordinator dan Team Teknis pada bidang ini akan dihapus dari draf. Klik Simpan untuk menyimpan perubahan."
        confirmText="Ya, hapus bidang"
        cancelText="Batal"
        isDanger
        onClose={() => setUnitToDelete(null)}
        onConfirm={() => {
          if (unitToDelete) {
            removeUnitGroup(unitToDelete);
            toast(`Bidang ${unitToDelete} dihapus dari draf — klik Simpan untuk menyimpan.`);
            setUnitToDelete(null);
          }
        }}
      />
    </ServiceRouteGuard>
  );
}
