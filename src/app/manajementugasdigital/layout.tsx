"use client";

import { ModuleWorkspaceShell } from "@/components/layout/ModuleWorkspaceShell";

export default function ManajemenTugasDigitalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ModuleWorkspaceShell
      title="Manajemen Tugas Digital"
      subtitle="Kelola proyek, pelacakan tugas, dan kolaborasi tim"
    >
      {children}
    </ModuleWorkspaceShell>
  );
}
