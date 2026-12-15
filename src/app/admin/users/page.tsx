"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  getAdminUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
  getBidangs,
  api,
} from "@/services/api";
import { showToast } from "@/components/ui/Toast";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Avatar from "@/components/ui/Avatar";
import { CustomSelect, type SelectOption } from "@/components/ui/CustomSelect";
import { SurfaceCard } from "@/components/atomic";
import { useSessionIdentity } from "@/hooks/useSessionIdentity";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Eye,
  UserCog,
  Wifi,
  WifiOff,
  RefreshCw,
  Users,
  X,
  AlertCircle,
} from "lucide-react";

interface UserRecord {
  id: number;
  name: string;
  email: string;
  role: string;
  position?: string;
  phone?: string;
  is_active: number;
  bidang_id?: number;
  bidang?: { id: number; name: string; code: string };
}

interface Bidang {
  id: number;
  name: string;
  code: string;
}

interface ActiveSession {
  token_id: number;
  user_id: number;
  user_name: string;
  user_email: string;
  last_used_at: string;
  created_at: string;
}

type TabType = "users" | "sessions";

const ROLE_FILTER_OPTIONS: SelectOption[] = [
  { value: "", label: "Semua Role" },
  { value: "admin", label: "Admin" },
  { value: "user", label: "User" },
  { value: "magang", label: "Peserta Magang" },
];

const FORM_ROLE_OPTIONS: SelectOption[] = [
  { value: "user", label: "User" },
  { value: "admin", label: "Admin" },
  { value: "magang", label: "Peserta Magang" },
];

const FORM_STATUS_OPTIONS: SelectOption[] = [
  { value: "1", label: "Aktif" },
  { value: "0", label: "Nonaktif" },
];

function extractErrorMessage(err: unknown, fallback: string): string {
  if (
    typeof err === "object" &&
    err !== null &&
    "response" in err &&
    typeof (err as { response?: { data?: { message?: unknown } } }).response
      ?.data?.message === "string"
  ) {
    return (err as { response: { data: { message: string } } }).response.data
      .message;
  }
  return fallback;
}

function InputField({
  id,
  label,
  value,
  onChange,
  type = "text",
  placeholder = "",
  required = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-[11px] font-bold text-[#334155] uppercase tracking-wider mb-1.5"
      >
        {label} {required && <span className="text-[#B91C1C]">*</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-10 px-3.5 text-sm rounded-xl bg-[#F8FAFC] border border-[#DCE4F0] text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:bg-white focus:border-[#1B3B82] focus:ring-2 focus:ring-[#1B3B82]/15 transition-colors"
      />
    </div>
  );
}

export default function AdminUsersPage() {
  const router = useRouter();
  const { isSuperAdmin } = useSessionIdentity({ autoFetch: false });

  const [activeTab, setActiveTab] = useState<TabType>("users");

  // Users State
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [bidangs, setBidangs] = useState<Bidang[]>([]);
  const [loading, setLoading] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [usersRefreshKey, setUsersRefreshKey] = useState(0);
  const [search, setSearch] = useState("");
  const [filterBidang, setFilterBidang] = useState("");
  const [filterRole, setFilterRole] = useState("");

  // Modals
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserRecord | null>(null);
  const [impersonateTarget, setImpersonateTarget] =
    useState<UserRecord | null>(null);

  // Form State
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formRole, setFormRole] = useState("user");
  const [formBidangId, setFormBidangId] = useState("");
  const [formIsActive, setFormIsActive] = useState("1");
  const [formPosition, setFormPosition] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Active Sessions State
  const [sessions, setSessions] = useState<ActiveSession[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [sessionsError, setSessionsError] = useState<string | null>(null);
  const [sessionsRefreshKey, setSessionsRefreshKey] = useState(0);
  const [forceLogoutId, setForceLogoutId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([getAdminUsers(), getBidangs()])
      .then(([usersRes, bidangsRes]) => {
        if (!active) return;
        const userList = usersRes?.data ?? usersRes;
        const bidangList =
          bidangsRes?.data?.data ?? bidangsRes?.data ?? bidangsRes;
        setUsers(Array.isArray(userList) ? userList : []);
        setBidangs(Array.isArray(bidangList) ? bidangList : []);
        setUsersError(null);
      })
      .catch(() => {
        if (!active) return;
        setUsersError("Gagal memuat data pengguna. Coba muat ulang.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [usersRefreshKey]);

  useEffect(() => {
    if (activeTab !== "sessions" || !isSuperAdmin) return;
    let active = true;
    api
      .get("/admin/active-sessions")
      .then((res) => {
        if (!active) return;
        setSessions(Array.isArray(res.data?.data) ? res.data.data : []);
        setSessionsError(null);
      })
      .catch(() => {
        if (!active) return;
        setSessionsError("Gagal memuat daftar sesi aktif.");
      })
      .finally(() => {
        if (active) setSessionsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeTab, isSuperAdmin, sessionsRefreshKey]);

  useEffect(() => {
    if (!showFormModal && !impersonateTarget) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowFormModal(false);
        setImpersonateTarget(null);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [showFormModal, impersonateTarget]);

  const bidangFilterOptions = useMemo<SelectOption[]>(
    () => [
      { value: "", label: "Semua Bidang" },
      ...bidangs.map((b) => ({
        value: String(b.id),
        label: b.name,
      })),
    ],
    [bidangs]
  );

  const formBidangOptions = useMemo<SelectOption[]>(
    () => [
      { value: "", label: "Pilih Unit Kerja / Bidang" },
      ...bidangs.map((b) => ({
        value: String(b.id),
        label: b.name,
      })),
    ],
    [bidangs]
  );

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.position ?? "").toLowerCase().includes(q);
      const matchBidang = !filterBidang || String(u.bidang_id) === filterBidang;
      const matchRole = !filterRole || u.role === filterRole;
      return matchSearch && matchBidang && matchRole;
    });
  }, [users, search, filterBidang, filterRole]);

  const reloadUsers = () => {
    setLoading(true);
    setUsersError(null);
    setUsersRefreshKey((k) => k + 1);
  };

  const reloadSessions = () => {
    setSessionsLoading(true);
    setSessionsError(null);
    setSessionsRefreshKey((k) => k + 1);
  };

  const openAddModal = () => {
    setEditingUser(null);
    setFormName("");
    setFormEmail("");
    setFormPassword("");
    setFormRole("user");
    setFormBidangId("");
    setFormIsActive("1");
    setFormPosition("");
    setFormPhone("");
    setShowFormModal(true);
  };

  const openEditModal = (u: UserRecord) => {
    setEditingUser(u);
    setFormName(u.name);
    setFormEmail(u.email);
    setFormPassword("");
    setFormRole(u.role);
    setFormBidangId(String(u.bidang_id ?? ""));
    setFormIsActive(String(u.is_active));
    setFormPosition(u.position ?? "");
    setFormPhone(u.phone ?? "");
    setShowFormModal(true);
  };

  const handleSubmitForm = async () => {
    if (!formName.trim() || !formEmail.trim() || (!editingUser && !formPassword)) {
      showToast.error("Nama, email, dan kata sandi wajib diisi.");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        name: formName.trim(),
        email: formEmail.trim(),
        role: formRole,
        bidang_id: formBidangId ? Number(formBidangId) : undefined,
        is_active: Number(formIsActive),
        position: formPosition.trim(),
        phone: formPhone.trim(),
        ...(formPassword ? { password: formPassword } : {}),
      };

      if (editingUser) {
        await updateAdminUser(editingUser.id, payload);
        showToast.success("Data pengguna berhasil diperbarui.");
      } else {
        await createAdminUser(payload);
        showToast.success("Akun pengguna baru berhasil dibuat.");
      }
      setShowFormModal(false);
      reloadUsers();
    } catch (err: unknown) {
      showToast.error(extractErrorMessage(err, "Gagal menyimpan data."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (u: UserRecord) => {
    try {
      await deleteAdminUser(u.id);
      showToast.success(`Akun "${u.name}" berhasil dihapus.`);
      setDeleteTarget(null);
      reloadUsers();
    } catch {
      showToast.error("Gagal menghapus pengguna.");
    }
  };

  const handleImpersonate = async (u: UserRecord) => {
    try {
      const res = await api.post(`/admin/impersonate/${u.id}`);
      const impToken = res.data?.impersonate_token;
      if (!impToken) {
        showToast.error("Gagal mendapatkan token impersonasi.");
        return;
      }

      const adminToken = localStorage.getItem("token");
      const adminUser = localStorage.getItem("user");
      localStorage.setItem("admin_token_backup", adminToken ?? "");
      localStorage.setItem("admin_user_backup", adminUser ?? "");

      localStorage.setItem("token", impToken);
      localStorage.setItem("user", JSON.stringify(res.data.target_user));
      localStorage.setItem("impersonating_user_id", String(u.id));

      showToast.success(`Anda sekarang masuk sebagai ${u.name}`);
      setImpersonateTarget(null);
      router.push("/dashboard");
    } catch {
      showToast.error("Gagal memulai sesi impersonasi.");
    }
  };

  const handleForceLogout = async (tokenId: number) => {
    try {
      await api.delete(`/admin/active-sessions/${tokenId}`);
      showToast.success("Sesi pengguna telah diakhiri.");
      reloadSessions();
    } catch {
      showToast.error("Gagal mengakhiri sesi.");
    }
  };

  return (
    <div className="space-y-5">
      <SurfaceCard
        as="section"
        aria-label="Manajemen Pengguna dan Sesi"
        className="border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)]"
      >
        {/* Row 1: Header + Primary CTA */}
        <div className="px-4 sm:px-5 pt-4 pb-3 border-b border-[#F1F5F9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-sm font-extrabold text-[#0E2454] tracking-tight">
              Manajemen Pengguna
            </h1>
            <p className="text-[11px] font-medium text-[#526077] mt-0.5">
              {isSuperAdmin
                ? "Kelola akun pegawai, peran akses, dan sesi login aktif di seluruh unit kerja"
                : "Kelola akun pegawai dan status akses di unit kerja Anda"}
            </p>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] text-white text-xs font-bold transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
          >
            <Plus size={15} aria-hidden="true" />
            <span>Tambah Pengguna</span>
          </button>
        </div>

        {/* Row 2: Underline Tabs */}
        <div
          role="tablist"
          aria-label="Kategori Manajemen Pengguna"
          className="px-4 sm:px-5 bg-[#F8FAFC]/70 border-b border-[#DCE4F0] flex flex-wrap items-center gap-x-1 gap-y-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "users"}
            onClick={() => setActiveTab("users")}
            className={`relative min-h-[42px] px-3 py-2 text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B3B82] ${
              activeTab === "users"
                ? "text-[#0E2454]"
                : "text-[#526077] hover:text-[#0E2454]"
            }`}
          >
            <Users
              size={14}
              aria-hidden="true"
              className={
                activeTab === "users" ? "text-[#1B3B82]" : "text-[#64748B]"
              }
            />
            <span>Daftar Pengguna</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold tabular-nums ${
                activeTab === "users"
                  ? "bg-[#0E2454] text-white"
                  : "bg-[#E2E8F0] text-[#334155]"
              }`}
            >
              {users.length}
            </span>
            {activeTab === "users" && (
              <span
                aria-hidden="true"
                className="absolute left-2 right-2 bottom-0 h-[2.5px] rounded-full bg-[#0E2454]"
              />
            )}
          </button>

          {isSuperAdmin && (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "sessions"}
              onClick={() => {
                setActiveTab("sessions");
                setSessionsLoading(true);
              }}
              className={`relative min-h-[42px] px-3 py-2 text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B3B82] ${
                activeTab === "sessions"
                  ? "text-[#0E2454]"
                  : "text-[#526077] hover:text-[#0E2454]"
              }`}
            >
              <Wifi
                size={14}
                aria-hidden="true"
                className={
                  activeTab === "sessions" ? "text-[#1B3B82]" : "text-[#64748B]"
                }
              />
              <span>Sesi Aktif</span>
              {activeTab === "sessions" && (
                <span
                  aria-hidden="true"
                  className="absolute left-2 right-2 bottom-0 h-[2.5px] rounded-full bg-[#0E2454]"
                />
              )}
            </button>
          )}
        </div>

        {/* TAB: USERS */}
        {activeTab === "users" && (
          <>
            {/* Filter Toolbar */}
            <div className="px-4 sm:px-5 py-3.5 border-b border-[#F1F5F9] flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[200px]">
                <label htmlFor="admin-user-search" className="sr-only">
                  Cari nama, email, atau jabatan pengguna
                </label>
                <Search
                  size={14}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#526077]"
                />
                <input
                  id="admin-user-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama, email, jabatan..."
                  className="w-full h-9 pl-9 pr-8 rounded-xl bg-[#F8FAFC] border border-[#DCE4F0] text-xs font-medium text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:bg-white focus:border-[#1B3B82] focus:ring-2 focus:ring-[#1B3B82]/15 transition-colors"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Bersihkan pencarian"
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full hover:bg-[#E2E8F0] text-[#526077] flex items-center justify-center cursor-pointer"
                  >
                    <X size={12} aria-hidden="true" />
                  </button>
                )}
              </div>

              {bidangs.length > 0 && (
                <div className="w-full sm:w-[210px]">
                  <CustomSelect
                    id="filter-bidang-select"
                    value={filterBidang}
                    options={bidangFilterOptions}
                    onChange={setFilterBidang}
                  />
                </div>
              )}

              <div className="w-full sm:w-[150px]">
                <CustomSelect
                  id="filter-role-select"
                  value={filterRole}
                  options={ROLE_FILTER_OPTIONS}
                  onChange={setFilterRole}
                />
              </div>

              <button
                type="button"
                onClick={reloadUsers}
                aria-label="Muat ulang daftar pengguna"
                title="Muat ulang daftar pengguna"
                className="w-9 h-9 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3FA] border border-[#DCE4F0] text-[#0E2454] flex items-center justify-center cursor-pointer transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82]"
              >
                <RefreshCw
                  size={14}
                  aria-hidden="true"
                  className={loading ? "animate-spin" : ""}
                />
              </button>
            </div>

            {usersError ? (
              <div className="px-5 py-12 text-center space-y-3">
                <AlertCircle
                  size={24}
                  aria-hidden="true"
                  className="text-[#B91C1C] mx-auto"
                />
                <p className="text-xs font-semibold text-[#991B1B]">
                  {usersError}
                </p>
                <button
                  type="button"
                  onClick={reloadUsers}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  <RefreshCw size={13} aria-hidden="true" />
                  <span>Muat Ulang</span>
                </button>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#526077] text-left">
                        <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px]">
                          Pengguna
                        </th>
                        <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px]">
                          Bidang
                        </th>
                        <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px]">
                          Jabatan
                        </th>
                        <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px]">
                          Role
                        </th>
                        <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px]">
                          Status
                        </th>
                        <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px] text-right">
                          Aksi
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1F5F9]">
                      {loading ? (
                        Array.from({ length: 5 }).map((_, i) => (
                          <tr key={i}>
                            <td colSpan={6} className="px-5 py-3.5">
                              <div className="h-6 rounded-lg bg-[#F1F5F9] animate-pulse" />
                            </td>
                          </tr>
                        ))
                      ) : filteredUsers.length === 0 ? (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-5 py-14 text-center text-[#526077]"
                          >
                            <p className="text-sm font-bold text-[#0E2454]">
                              Tidak ada pengguna ditemukan
                            </p>
                            <p className="text-xs text-[#526077] mt-1">
                              Ubah kata kunci pencarian atau filter untuk
                              melihat akun lain.
                            </p>
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map((u) => (
                          <tr
                            key={u.id}
                            className="hover:bg-[#F8FAFC] transition-colors"
                          >
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-3">
                                <Avatar name={u.name} size="sm" />
                                <div className="min-w-0">
                                  <p className="font-bold text-[#0F172A] truncate">
                                    {u.name}
                                  </p>
                                  <p className="text-[#526077] text-[11px] truncate">
                                    {u.email}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-3.5 whitespace-nowrap">
                              {u.bidang ? (
                                <span className="inline-flex px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-[#EEF3FA] text-[#0E2454] border border-[#CBD5E1]">
                                  {u.bidang.code}
                                </span>
                              ) : (
                                <span className="text-[#64748B]">-</span>
                              )}
                            </td>
                            <td className="px-5 py-3.5 text-[#334155] font-medium">
                              {u.position || "-"}
                            </td>
                            <td className="px-5 py-3.5 whitespace-nowrap">
                              <span
                                className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                                  u.role === "admin"
                                    ? "bg-[#EEF3FA] text-[#0E2454] border-[#CBD5E1]"
                                    : u.role === "magang"
                                    ? "bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0]"
                                    : "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]"
                                }`}
                              >
                                {u.role}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 whitespace-nowrap">
                              <span
                                className={`inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                  u.is_active
                                    ? "bg-[#E7F6EE] text-[#006B37] border-[#BBF7D0]"
                                    : "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]"
                                }`}
                              >
                                {u.is_active ? "Aktif" : "Nonaktif"}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(u)}
                                  aria-label={`Edit ${u.name}`}
                                  title="Edit pengguna"
                                  className="w-8 h-8 rounded-lg text-[#526077] hover:text-[#0E2454] hover:bg-[#EEF3FA] flex items-center justify-center transition-colors cursor-pointer"
                                >
                                  <Pencil size={14} aria-hidden="true" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(u)}
                                  aria-label={`Hapus ${u.name}`}
                                  title="Hapus pengguna"
                                  className="w-8 h-8 rounded-lg text-[#526077] hover:text-[#B91C1C] hover:bg-[#FEF2F2] flex items-center justify-center transition-colors cursor-pointer"
                                >
                                  <Trash2 size={14} aria-hidden="true" />
                                </button>
                                {isSuperAdmin && (
                                  <button
                                    type="button"
                                    onClick={() => setImpersonateTarget(u)}
                                    aria-label={`Masuk sebagai ${u.name}`}
                                    title="Impersonate"
                                    className="w-8 h-8 rounded-lg text-[#526077] hover:text-[#075985] hover:bg-[#E0F2FE] flex items-center justify-center transition-colors cursor-pointer"
                                  >
                                    <UserCog size={14} aria-hidden="true" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="px-5 py-3.5 border-t border-[#E2E8F0] bg-[#F8FAFC]/60 flex items-center justify-between">
                  <p className="text-xs font-medium text-[#526077] tabular-nums">
                    Menampilkan{" "}
                    <strong className="text-[#0E2454]">
                      {filteredUsers.length}
                    </strong>{" "}
                    dari{" "}
                    <strong className="text-[#0E2454]">{users.length}</strong>{" "}
                    pengguna
                  </p>
                </div>
              </>
            )}
          </>
        )}

        {/* TAB: ACTIVE SESSIONS */}
        {activeTab === "sessions" && isSuperAdmin && (
          <>
            <div className="px-4 sm:px-5 py-3.5 border-b border-[#F1F5F9] flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-[#526077]">
                Daftar token Sanctum aktif untuk seluruh pengguna yang sedang
                masuk.
              </p>
              <button
                type="button"
                onClick={reloadSessions}
                aria-label="Muat ulang sesi aktif"
                title="Muat ulang sesi aktif"
                className="w-9 h-9 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3FA] border border-[#DCE4F0] text-[#0E2454] flex items-center justify-center cursor-pointer transition-colors shrink-0"
              >
                <RefreshCw
                  size={14}
                  aria-hidden="true"
                  className={sessionsLoading ? "animate-spin" : ""}
                />
              </button>
            </div>

            {sessionsError ? (
              <div className="px-5 py-12 text-center space-y-3">
                <AlertCircle
                  size={24}
                  aria-hidden="true"
                  className="text-[#B91C1C] mx-auto"
                />
                <p className="text-xs font-semibold text-[#991B1B]">
                  {sessionsError}
                </p>
                <button
                  type="button"
                  onClick={reloadSessions}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-4 rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] text-white text-xs font-bold cursor-pointer transition-colors"
                >
                  <RefreshCw size={13} aria-hidden="true" />
                  <span>Muat Ulang</span>
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#526077] text-left">
                      <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px]">
                        Pengguna
                      </th>
                      <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px]">
                        Email
                      </th>
                      <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px]">
                        Terakhir Aktif
                      </th>
                      <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px]">
                        Login Pada
                      </th>
                      <th className="px-5 py-3 font-bold uppercase tracking-wider text-[11px] text-right">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {sessionsLoading ? (
                      Array.from({ length: 4 }).map((_, i) => (
                        <tr key={i}>
                          <td colSpan={5} className="px-5 py-3.5">
                            <div className="h-5 rounded-lg bg-[#F1F5F9] animate-pulse" />
                          </td>
                        </tr>
                      ))
                    ) : sessions.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-5 py-14 text-center text-[#526077]"
                        >
                          <WifiOff
                            size={24}
                            aria-hidden="true"
                            className="mx-auto mb-2 text-[#94A3B8]"
                          />
                          <p className="text-sm font-bold text-[#0E2454]">
                            Tidak ada sesi aktif saat ini
                          </p>
                        </td>
                      </tr>
                    ) : (
                      sessions.map((s) => (
                        <tr
                          key={s.token_id}
                          className="hover:bg-[#F8FAFC] transition-colors"
                        >
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-2">
                              <Wifi
                                size={13}
                                aria-hidden="true"
                                className="text-[#006B37] shrink-0"
                              />
                              <span className="font-bold text-[#0F172A]">
                                {s.user_name}
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-[#526077]">
                            {s.user_email}
                          </td>
                          <td className="px-5 py-3.5 text-[#526077] tabular-nums">
                            {s.last_used_at
                              ? new Date(s.last_used_at).toLocaleString(
                                  "id-ID",
                                  {
                                    dateStyle: "short",
                                    timeStyle: "short",
                                  }
                                )
                              : "-"}
                          </td>
                          <td className="px-5 py-3.5 text-[#526077] tabular-nums">
                            {new Date(s.created_at).toLocaleString("id-ID", {
                              dateStyle: "short",
                              timeStyle: "short",
                            })}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => setForceLogoutId(s.token_id)}
                              className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-lg text-[11px] font-bold bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                            >
                              <WifiOff size={12} aria-hidden="true" />
                              <span>Force Logout</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </SurfaceCard>

      {/* Modal: Form Add/Edit Pengguna */}
      {showFormModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-form-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E2454]/55 backdrop-blur-[2px] p-4"
          onClick={() => setShowFormModal(false)}
        >
          <div
            className="bg-white border border-[#DCE4F0] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 bg-[#0E2454] text-white flex items-center justify-between">
              <h2
                id="user-form-modal-title"
                className="text-sm font-extrabold"
              >
                {editingUser ? "Edit Pengguna" : "Tambah Pengguna Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                aria-label="Tutup form pengguna"
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 space-y-3.5 max-h-[75vh] overflow-y-auto">
              <InputField
                id="user-name"
                label="Nama Lengkap"
                value={formName}
                onChange={setFormName}
                placeholder="Masukkan nama..."
                required
              />
              <InputField
                id="user-email"
                label="Email"
                value={formEmail}
                onChange={setFormEmail}
                type="email"
                placeholder="nama@domain.com"
                required
              />
              <InputField
                id="user-password"
                label={editingUser ? "Password Baru (opsional)" : "Password"}
                value={formPassword}
                onChange={setFormPassword}
                type="password"
                placeholder={
                  editingUser ? "Kosongkan jika tidak diubah" : "Min 8 karakter"
                }
                required={!editingUser}
              />
              <InputField
                id="user-position"
                label="Jabatan"
                value={formPosition}
                onChange={setFormPosition}
                placeholder="Contoh: Pranata Komputer"
              />
              <InputField
                id="user-phone"
                label="No. Telepon"
                value={formPhone}
                onChange={setFormPhone}
                placeholder="08xx..."
              />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="form-role-select"
                    className="block text-[11px] font-bold text-[#334155] uppercase tracking-wider mb-1.5"
                  >
                    Role <span className="text-[#B91C1C]">*</span>
                  </label>
                  <CustomSelect
                    id="form-role-select"
                    value={formRole}
                    options={FORM_ROLE_OPTIONS}
                    onChange={setFormRole}
                  />
                </div>
                <div>
                  <label
                    htmlFor="form-status-select"
                    className="block text-[11px] font-bold text-[#334155] uppercase tracking-wider mb-1.5"
                  >
                    Status Akun <span className="text-[#B91C1C]">*</span>
                  </label>
                  <CustomSelect
                    id="form-status-select"
                    value={formIsActive}
                    options={FORM_STATUS_OPTIONS}
                    onChange={setFormIsActive}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="form-bidang-select"
                  className="block text-[11px] font-bold text-[#334155] uppercase tracking-wider mb-1.5"
                >
                  Unit Kerja / Bidang <span className="text-[#B91C1C]">*</span>
                </label>
                <CustomSelect
                  id="form-bidang-select"
                  value={formBidangId}
                  options={formBidangOptions}
                  onChange={setFormBidangId}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="flex-1 min-h-[42px] text-xs font-bold rounded-xl bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0] transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSubmitForm}
                  disabled={submitting}
                  className="flex-1 min-h-[42px] text-xs font-bold rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] text-white transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {submitting
                    ? "Menyimpan..."
                    : editingUser
                    ? "Simpan Perubahan"
                    : "Buat Akun"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Confirm Delete */}
      {deleteTarget && (
        <ConfirmModal
          isOpen={Boolean(deleteTarget)}
          title="Hapus Pengguna"
          message={`Anda yakin ingin menghapus akun "${deleteTarget.name}"? Tindakan ini tidak dapat dibatalkan.`}
          onConfirm={() => handleDelete(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          confirmText="Hapus"
          isDanger={true}
        />
      )}

      {/* Modal: Confirm Impersonate */}
      {impersonateTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="impersonate-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E2454]/55 backdrop-blur-[2px] p-4"
          onClick={() => setImpersonateTarget(null)}
        >
          <div
            className="bg-white border border-[#DCE4F0] rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#0E2454] text-white flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-white/12 flex items-center justify-center shrink-0">
                <Eye size={17} aria-hidden="true" className="text-[#FACC15]" />
              </span>
              <div>
                <h2
                  id="impersonate-modal-title"
                  className="text-sm font-extrabold"
                >
                  Mulai Impersonasi
                </h2>
                <p className="text-[11px] text-[#CBD5E1]">
                  Masuk sebagai pengguna terpilih
                </p>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div className="bg-[#F8FAFC] rounded-xl p-3.5 border border-[#E2E8F0]">
                <p className="text-xs text-[#334155]">
                  <strong className="text-[#0E2454]">
                    {impersonateTarget.name}
                  </strong>{" "}
                  ({impersonateTarget.email})
                  {impersonateTarget.bidang
                    ? `, Bidang ${impersonateTarget.bidang.name}`
                    : ""}
                </p>
                <p className="text-[11px] text-[#075985] mt-1.5 font-semibold">
                  Token impersonasi berlaku selama 2 jam.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setImpersonateTarget(null)}
                  className="flex-1 min-h-[42px] text-xs font-bold rounded-xl bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0] transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => handleImpersonate(impersonateTarget)}
                  className="flex-1 min-h-[42px] text-xs font-bold rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] text-white transition-colors cursor-pointer"
                >
                  Mulai Impersonasi
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Confirm Force Logout */}
      {forceLogoutId !== null && (
        <ConfirmModal
          isOpen={forceLogoutId !== null}
          title="Force Logout Sesi"
          message="Apakah Anda yakin ingin memaksa pengguna ini keluar dari sesi aktif mereka?"
          onConfirm={() => {
            handleForceLogout(forceLogoutId);
            setForceLogoutId(null);
          }}
          onClose={() => setForceLogoutId(null)}
          confirmText="Force Logout"
          isDanger={true}
        />
      )}
    </div>
  );
}
