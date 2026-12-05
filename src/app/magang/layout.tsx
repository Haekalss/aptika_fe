"use client";

import { ModuleWorkspaceShell } from "@/components/layout/ModuleWorkspaceShell";

export default function MagangLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ModuleWorkspaceShell
      title="Magang"
      subtitle="Dashboard monitoring dan pendataan Magang"
    >
      {children}
    </ModuleWorkspaceShell>
  );
}
