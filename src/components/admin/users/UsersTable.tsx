import * as React from "react";
import { Pencil, Trash2, UserCog } from "lucide-react";

import Avatar from "@/components/ui/Avatar";
import type { AdminUser } from "../adminTypes";

export interface UsersTableProps {
  users: AdminUser[];
  loading?: boolean;
  isSuperAdmin: boolean;
  onEdit: (user: AdminUser) => void;
  onDelete: (user: AdminUser) => void;
  onImpersonate: (user: AdminUser) => void;
}

/** Organism: tabel daftar pengguna dengan aksi baris. */
export function UsersTable({
  users,
  loading = false,
  isSuperAdmin,
  onEdit,
  onDelete,
  onImpersonate,
}: UsersTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#526077] text-left dark:border-[#243A5E] dark:bg-white/5">
            {["Pengguna", "Bidang", "Jabatan", "Role", "Status"].map((label) => (
              <th
                key={label}
                className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider"
              >
                {label}
              </th>
            ))}
            <th className="px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-right">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F1F5F9] dark:divide-[#243A5E]">
          {loading ? (
            Array.from({ length: 5 }).map((_, index) => (
              <tr key={index}>
                <td colSpan={6} className="px-5 py-3.5">
                  <div className="h-6 animate-pulse rounded-lg bg-[#F1F5F9]" />
                </td>
              </tr>
            ))
          ) : users.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-5 py-14 text-center text-[#526077]">
                <p className="text-sm font-bold text-[#0E2454] dark:text-white">
                  Tidak ada pengguna ditemukan
                </p>
                <p className="mt-1 text-xs">
                  Ubah kata kunci pencarian atau filter untuk melihat akun lain.
                </p>
              </td>
            </tr>
          ) : (
            users.map((user) => (
              <tr
                key={user.id}
                className="hover:bg-[#F8FAFC] transition-colors dark:hover:bg-white/5"
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <Avatar name={user.name} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate font-bold text-[#0F172A] dark:text-white">
                        {user.name}
                      </p>
                      <p className="truncate text-[11px] text-[#526077]">
                        {user.email}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-5 py-3.5">
                  {user.bidang ? (
                    <span className="inline-flex rounded-md border border-[#CBD5E1] bg-[#EEF3FA] px-2 py-0.5 text-[10px] font-extrabold text-[#0E2454] dark:border-[#243A5E] dark:bg-[#1B3B82]/30 dark:text-[#93C5FD]">
                      {user.bidang.code}
                    </span>
                  ) : (
                    <span className="text-[#64748B]">-</span>
                  )}
                </td>
                <td className="px-5 py-3.5 font-medium text-[#334155] dark:text-slate-200">
                  {user.position || "-"}
                </td>
                <td className="whitespace-nowrap px-5 py-3.5">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      user.role === "admin"
                        ? "border-[#CBD5E1] bg-[#EEF3FA] text-[#0E2454]"
                        : user.role === "magang"
                          ? "border-[#BBF7D0] bg-[#E7F6EE] text-[#006B37]"
                        : "border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]"
                    }`}
                  >
                    {user.role}
                  </span>
                </td>
                <td className="whitespace-nowrap px-5 py-3.5">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                      user.is_active
                        ? "border-[#BBF7D0] bg-[#E7F6EE] text-[#006B37]"
                        : "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
                    }`}
                  >
                    {user.is_active ? "Aktif" : "Nonaktif"}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(user)}
                      aria-label={`Edit ${user.name}`}
                      title="Edit pengguna"
                      className="flex size-8 items-center justify-center rounded-lg text-[#526077] hover:bg-[#EEF3FA] hover:text-[#0E2454] transition-colors cursor-pointer"
                    >
                      <Pencil size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(user)}
                      aria-label={`Hapus ${user.name}`}
                      title="Hapus pengguna"
                      className="flex size-8 items-center justify-center rounded-lg text-[#526077] hover:bg-[#FEF2F2] hover:text-[#B91C1C] transition-colors cursor-pointer"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                    {isSuperAdmin && (
                      <button
                        type="button"
                        onClick={() => onImpersonate(user)}
                        aria-label={`Masuk sebagai ${user.name}`}
                        title="Impersonate"
                        className="flex size-8 items-center justify-center rounded-lg text-[#526077] hover:bg-[#E0F2FE] hover:text-[#075985] transition-colors cursor-pointer"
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
  );
}
