"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { AdminUsersTab } from "./UsersTabs";

import {
  api,
  createAdminUser,
  deleteAdminUser,
  updateAdminUser,
} from "@/services/api";
import { showToast } from "@/components/ui/Toast";
import { useSessionIdentity } from "@/hooks/useSessionIdentity";
import type { AdminUser } from "../adminTypes";
import {
  extractErrorMessage,
  type AdminUserFormPayload,
} from "./userFormConfig";
import { useAdminUsersData } from "./useAdminUsersData";
import { useActiveSessions } from "./useActiveSessions";

/** Hook komposisi: seluruh state & aksi halaman Manajemen Pengguna. */
export function useAdminUsersPage() {
  const router = useRouter();
  const { isSuperAdmin } = useSessionIdentity({ autoFetch: false });
  const data = useAdminUsersData();

  const [activeTab, setActiveTab] = useState<AdminUsersTab>("users");
  const sessions = useActiveSessions(activeTab === "sessions", isSuperAdmin);

  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
  const [impersonateTarget, setImpersonateTarget] =
    useState<AdminUser | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!formOpen && !impersonateTarget) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setFormOpen(false);
        setImpersonateTarget(null);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [formOpen, impersonateTarget]);

  const openAdd = () => {
    setEditingUser(null);
    setFormOpen(true);
  };

  const openEdit = (user: AdminUser) => {
    setEditingUser(user);
    setFormOpen(true);
  };

  const submitForm = async (payload: AdminUserFormPayload) => {
    setSubmitting(true);
    try {
      if (editingUser) {
        await updateAdminUser(editingUser.id, payload);
        showToast.success("Data pengguna berhasil diperbarui.");
      } else {
        await createAdminUser(payload);
        showToast.success("Akun pengguna baru berhasil dibuat.");
      }
      setFormOpen(false);
      data.reload();
    } catch (err: unknown) {
      showToast.error(extractErrorMessage(err, "Gagal menyimpan data."));
    } finally {
      setSubmitting(false);
    }
  };

  const removeUser = async (user: AdminUser) => {
    try {
      await deleteAdminUser(user.id);
      showToast.success(`Akun "${user.name}" berhasil dihapus.`);
      setDeleteTarget(null);
      data.reload();
    } catch {
      showToast.error("Gagal menghapus pengguna.");
    }
  };

  const impersonate = async (user: AdminUser) => {
    try {
      const res = await api.post(`/admin/impersonate/${user.id}`);
      const impToken = res.data?.impersonate_token;
      if (!impToken) {
        showToast.error("Gagal mendapatkan token impersonasi.");
        return;
      }

      localStorage.setItem(
        "admin_token_backup",
        localStorage.getItem("token") ?? ""
      );
      localStorage.setItem(
        "admin_user_backup",
        localStorage.getItem("user") ?? ""
      );
      localStorage.setItem("token", impToken);
      localStorage.setItem("user", JSON.stringify(res.data.target_user));
      localStorage.setItem("impersonating_user_id", String(user.id));

      showToast.success(`Anda sekarang masuk sebagai ${user.name}`);
      setImpersonateTarget(null);
      router.push("/dashboard");
    } catch {
      showToast.error("Gagal memulai sesi impersonasi.");
    }
  };

  const selectTab = (tab: AdminUsersTab) => {
    setActiveTab(tab);
    if (tab === "sessions") sessions.startLoading();
  };

  return {
    router,
    isSuperAdmin,
    data,
    activeTab,
    selectTab,
    sessions,
    formOpen,
    setFormOpen,
    editingUser,
    deleteTarget,
    setDeleteTarget,
    impersonateTarget,
    setImpersonateTarget,
    submitting,
    openAdd,
    openEdit,
    submitForm,
    removeUser,
    impersonate,
  };
}
