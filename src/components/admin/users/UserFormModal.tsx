"use client";

import * as React from "react";
import { X } from "lucide-react";

import { showToast } from "@/components/ui/Toast";
import type { AdminBidang, AdminUser } from "../adminTypes";
import { UserFormField } from "./UserFormField";
import { UserFormAccessFields } from "./UserFormAccessFields";
import type { AdminUserFormPayload } from "./userFormConfig";

export interface UserFormModalProps {
  editingUser: AdminUser | null;
  bidangs: AdminBidang[];
  submitting: boolean;
  isSuperAdmin?: boolean;
  lockedBidangId?: number;
  lockedBidangName?: string;
  onClose: () => void;
  onSubmit: (payload: AdminUserFormPayload) => void;
}

/** Organism: modal tambah/edit pengguna (state form dimiliki modal). */
export function UserFormModal({
  editingUser,
  bidangs,
  submitting,
  isSuperAdmin = true,
  lockedBidangId,
  lockedBidangName,
  onClose,
  onSubmit,
}: UserFormModalProps) {
  const [name, setName] = React.useState(editingUser?.name ?? "");
  const [email, setEmail] = React.useState(editingUser?.email ?? "");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState(
    !isSuperAdmin && editingUser?.role === "admin"
      ? "user"
      : editingUser?.role ?? "user"
  );
  const [bidangId, setBidangId] = React.useState(
    isSuperAdmin
      ? String(editingUser?.bidang_id ?? "")
      : String(lockedBidangId ?? editingUser?.bidang_id ?? "")
  );
  const [isActive, setIsActive] = React.useState(
    String(editingUser?.is_active ?? 1)
  );
  const [position, setPosition] = React.useState(editingUser?.position ?? "");
  const [phone, setPhone] = React.useState(editingUser?.phone ?? "");

  const bidangOptions = React.useMemo(
    () => [
      { value: "", label: "Pilih Unit Kerja / Bidang" },
      ...bidangs.map((bidang) => ({
        value: String(bidang.id),
        label: bidang.name,
      })),
    ],
    [bidangs]
  );

  const handleSubmit = () => {
    if (!name.trim() || !email.trim() || (!editingUser && !password)) {
      showToast.error("Nama, email, dan kata sandi wajib diisi.");
      return;
    }
    onSubmit({
      name: name.trim(),
      email: email.trim(),
      role,
      bidang_id: bidangId ? Number(bidangId) : undefined,
      is_active: Number(isActive),
      position: position.trim(),
      phone: phone.trim(),
      ...(password ? { password } : {}),
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-form-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E2454]/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between bg-[#0E2454] px-6 py-4 text-white">
          <h2
            id="user-form-modal-title"
            className="text-sm font-extrabold text-white"
          >
            {editingUser ? "Edit Pengguna" : "Tambah Pengguna Baru"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form pengguna"
            className="flex size-8 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[75vh] space-y-3.5 overflow-y-auto p-6">
          <UserFormField
            id="user-name"
            label="Nama Lengkap"
            value={name}
            onChange={setName}
            placeholder="Masukkan nama..."
            required
          />
          <UserFormField
            id="user-email"
            label="Email"
            value={email}
            onChange={setEmail}
            type="email"
            placeholder="nama@domain.com"
            required
          />
          <UserFormField
            id="user-password"
            label={editingUser ? "Password Baru (opsional)" : "Password"}
            value={password}
            onChange={setPassword}
            type="password"
            placeholder={
              editingUser ? "Kosongkan jika tidak diubah" : "Min 8 karakter"
            }
            required={!editingUser}
          />
          <UserFormField
            id="user-position"
            label="Jabatan"
            value={position}
            onChange={setPosition}
            placeholder="Contoh: Pranata Komputer"
          />
          <UserFormField
            id="user-phone"
            label="No. Telepon"
            value={phone}
            onChange={setPhone}
            placeholder="08xx..."
          />

          <UserFormAccessFields
            role={role}
            onRoleChange={setRole}
            isActive={isActive}
            onIsActiveChange={setIsActive}
            bidangId={bidangId}
            onBidangChange={setBidangId}
            bidangOptions={bidangOptions}
            isSuperAdmin={isSuperAdmin}
            lockedBidangName={lockedBidangName}
          />

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] flex-1 rounded-xl bg-[#F1F5F9] text-xs font-bold text-[#334155] transition-colors hover:bg-[#E2E8F0] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="min-h-[42px] flex-1 rounded-xl bg-[#0E2454] text-xs font-bold text-white transition-colors hover:bg-[#1B3B82] disabled:opacity-50 cursor-pointer"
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
  );
}
