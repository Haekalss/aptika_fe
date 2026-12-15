"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { useTaskStore } from "@/store/useTaskStore";
import { logout } from "@/services/api";

const emptySubscribe = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

export interface SessionIdentityOptions {
  autoFetch?: boolean;
}

/**
 * Single source of truth for hydrated user identity, admin role flags,
 * and clean session logout across PersistentAppShell, ModuleWorkspaceShell, and Dashboard.
 */
export function useSessionIdentity(options: SessionIdentityOptions = {}) {
  const { autoFetch = false } = options;
  const router = useRouter();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    getClientMounted,
    getServerMounted
  );

  const {
    user,
    bidang,
    services,
    initialized,
    isAdminAptika,
    hasServicePermission,
    fetchProfile,
    clearAuth,
  } = useAuthStore();
  const { currentUser, loadCurrentUser } = useTaskStore();

  useEffect(() => {
    if (!autoFetch) return;
    if (typeof window === "undefined") return;

    // Jangan memanggil /me pada halaman publik / sesi anonim. Tanpa penjagaan
    // ini, request 401 di landing page dapat memicu redirect-reload berulang.
    const hasSession =
      Boolean(localStorage.getItem("token")) ||
      document.cookie
        .split("; ")
        .some((cookie) => cookie.startsWith("token=") && cookie.length > 6);

    if (!hasSession) {
      loadCurrentUser();
      return;
    }

    fetchProfile();
    loadCurrentUser();
  }, [autoFetch, fetchProfile, loadCurrentUser]);

  const isSuperAdmin = Boolean(
    isAdminAptika ||
      (user?.role === "admin" &&
        (bidang?.code === "APTIKA" ||
          (user as { bidang_id?: number } | null)?.bidang_id === 3))
  );

  const isAdmin = Boolean(
    isSuperAdmin || user?.role === "admin" || currentUser?.role === "admin"
  );
  const isMagang = Boolean(mounted && user?.role === "magang");

  const fullName = mounted
    ? user?.name || currentUser?.name || "Pegawai"
    : "Pegawai";

  const firstName = fullName.trim().split(/\s+/)[0] || "Pegawai";

  const roleLabel = mounted
    ? currentUser?.position ||
      currentUser?.jabatan ||
      (isSuperAdmin
        ? "Super Admin"
        : user?.role === "admin"
        ? "Administrator"
        : isMagang
        ? "Peserta Magang"
        : "Pegawai")
    : "Pegawai";

  const unitName =
    mounted && bidang?.name ? bidang.name : "Diskominfo Provinsi Jawa Barat";

  const avatarUrl = currentUser?.avatar_url || currentUser?.avatar;

  const performLogout = useCallback(async () => {
    try {
      await logout();
    } catch {}
    clearAuth();
    if (typeof document !== "undefined") {
      document.cookie =
        "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
    }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/");
  }, [clearAuth, router]);

  return {
    mounted,
    initialized,
    services,
    isSuperAdmin,
    isAdmin,
    isMagang,
    fullName,
    firstName,
    roleLabel,
    unitName,
    avatarUrl,
    hasServicePermission,
    performLogout,
  };
}
