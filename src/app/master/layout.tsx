"use client";

import { ModuleWorkspaceShell } from "@/components/layout/ModuleWorkspaceShell";

export default function MasterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ModuleWorkspaceShell
      title="Data Master Sistem"
      subtitle="Kelola referensi sentral kode rekening, alat angkutan, daftar pegawai, dan master NDA"
    >
      {children}
    </ModuleWorkspaceShell>
  );
}
