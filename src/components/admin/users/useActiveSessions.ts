"use client";

import { useEffect, useState } from "react";

import { api } from "@/services/api";
import { showToast } from "@/components/ui/Toast";
import type { AdminSession } from "../adminTypes";

/** Hook: daftar sesi login aktif (Super Admin) + force logout. */
export function useActiveSessions(active: boolean, isSuperAdmin: boolean) {
  const [sessions, setSessions] = useState<AdminSession[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [logoutId, setLogoutId] = useState<number | null>(null);

  useEffect(() => {
    if (!active || !isSuperAdmin) return;
    let alive = true;

    api
      .get("/admin/active-sessions")
      .then((res) => {
        if (!alive) return;
        setSessions(Array.isArray(res.data?.data) ? res.data.data : []);
        setError(null);
      })
      .catch(() => {
        if (alive) setError("Gagal memuat daftar sesi aktif.");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [active, isSuperAdmin, refreshKey]);

  const reload = () => {
    setLoading(true);
    setError(null);
    setRefreshKey((key) => key + 1);
  };

  const forceLogout = async (tokenId: number) => {
    try {
      await api.delete(`/admin/active-sessions/${tokenId}`);
      showToast.success("Sesi pengguna telah diakhiri.");
      reload();
    } catch {
      showToast.error("Gagal mengakhiri sesi.");
    }
  };

  return {
    sessions,
    loading,
    error,
    reload,
    startLoading: () => setLoading(true),
    logoutId,
    setLogoutId,
    forceLogout,
  };
}
