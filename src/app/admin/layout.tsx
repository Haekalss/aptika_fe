"use client";

import React, { useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSessionIdentity } from "@/hooks/useSessionIdentity";
import { DashboardTopBar } from "@/components/dashboard/DashboardTopBar";
import { usePersistentShell } from "@/components/layout/PersistentAppShell";
import { showToast } from "@/components/ui/Toast";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname() || "/admin/users";
  const { openMobileRail } = usePersistentShell();
  const warnedRef = useRef<string | null>(null);

  const {
    mounted,
    initialized,
    isAdmin,
    isSuperAdmin,
    fullName,
    roleLabel,
    unitName,
    avatarUrl,
  } = useSessionIdentity({ autoFetch: true });

  useEffect(() => {
    const token = localStorage.getItem("token");
    let storedRole: string | undefined;
    try {
      const parsed = JSON.parse(localStorage.getItem("user") || "{}") as {
        role?: string;
      };
      storedRole = parsed?.role;
    } catch {
      storedRole = undefined;
    }

    if (!token) {
      router.replace("/");
      return;
    }

    if (storedRole === "magang") {
      router.replace("/portal-magang");
      return;
    }

    if (storedRole !== "admin") {
      if (warnedRef.current !== "admin-only") {
        warnedRef.current = "admin-only";
        showToast.warning("Akses ditolak. Halaman ini khusus Administrator.");
      }
      router.replace("/dashboard");
    }
  }, [router]);

  useEffect(() => {
    if (!mounted || !initialized) return;
    if (pathname.startsWith("/admin/service-matrix") && !isSuperAdmin) {
      if (warnedRef.current !== "super-admin-only") {
        warnedRef.current = "super-admin-only";
        showToast.warning("Halaman Matriks Layanan hanya dapat diakses oleh Super Admin.");
      }
      router.replace("/dashboard");
    }
  }, [mounted, initialized, pathname, isSuperAdmin, router]);

  if (!mounted) return null;

  return (
    <div className="flex-1 min-w-0 flex flex-col bg-[#0E2454]">
      <DashboardTopBar
        fullName={fullName}
        roleLabel={roleLabel}
        unitName={unitName}
        avatarUrl={avatarUrl}
        isAdmin={isAdmin}
        isSuperAdmin={isSuperAdmin}
        showRefresh={false}
        onOpenMobileRail={openMobileRail}
        onOpenProfile={() => router.push("/profile")}
      />

      <div className="flex-1 min-w-0 bg-[#EEF2F7] text-[#0F172A] lg:rounded-tl-[24px] shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]">
        <main className="px-4 sm:px-6 lg:px-7 py-6 max-w-[1360px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
