"use client";

import React from "react";
import { Loader2, ShieldCheck, PenTool } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";

interface BoardMemberItem {
  id: number;
  user_id?: number;
  role?: string;
  can_create_task?: boolean | number;
  user?: {
    id?: number;
    name?: string;
    email?: string;
  };
}

interface JoinRequestItem {
  id: number;
  user_id: number;
  user?: {
    name?: string;
    email?: string;
  };
}

interface BoardMembersModalProps {
  isOpen: boolean;
  onClose: () => void;
  members: BoardMemberItem[];
  joinRequests: JoinRequestItem[];
  currentUserId?: number;
  isPm: boolean;
  togglingPermissionUserId: number | null;
  processingRequestId: number | null;
  onTogglePermission: (userId: number, currentPermission: boolean) => void;
  onApproveRequest: (userId: number) => void;
  onRejectRequest: (userId: number) => void;
}

export function BoardMembersModal({
  isOpen,
  onClose,
  members,
  joinRequests,
  currentUserId,
  isPm,
  togglingPermissionUserId,
  processingRequestId,
  onTogglePermission,
  onApproveRequest,
  onRejectRequest,
}: BoardMembersModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Anggota Proyek & Permintaan Bergabung"
      size="md"
      footer={
        <Button
          onClick={onClose}
          className="bg-slate-900 text-white text-xs font-semibold px-4 h-9 hover:bg-slate-800 rounded-lg"
        >
          Tutup
        </Button>
      }
    >
      <div className="space-y-6 text-left">
        <div>
          <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest mb-3">
            Daftar Anggota ({members.length})
          </h4>
          <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
            {members.map((m) => {
              const memberUserId = m.user?.id ?? m.user_id ?? m.id;
              const isMemberPm = m.role === "pm";
              const isToggling = togglingPermissionUserId === memberUserId;
              const hasTaskPermission = Boolean(m.can_create_task);

              return (
                <div
                  key={m.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700/60 rounded-xl gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar name={m.user?.name || "User"} size="sm" />
                    <div className="truncate">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                          {m.user?.name}
                        </p>
                        {memberUserId === currentUserId && (
                          <span className="text-[9px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/15 px-1.5 py-0.2 rounded border border-blue-200 dark:border-blue-500/30">
                            Anda
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 truncate mt-0.5">{m.user?.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap self-end sm:self-auto">
                    <span
                      className={`px-2 py-0.5 text-[9px] font-extrabold rounded-md uppercase tracking-wider ${
                        isMemberPm
                          ? "bg-blue-50 text-blue-600 border border-blue-100 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/25"
                          : "bg-slate-100 text-slate-500 border border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700"
                      }`}
                    >
                      {isMemberPm ? "Project Manager" : "Member"}
                    </span>

                    {!isMemberPm && isPm && (
                      <button
                        type="button"
                        disabled={isToggling}
                        onClick={() => onTogglePermission(memberUserId, hasTaskPermission)}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all border shadow-2xs ${
                          hasTaskPermission
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30"
                            : "bg-white text-slate-500 border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700"
                        } ${isToggling ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
                        title={
                          hasTaskPermission
                            ? "Klik untuk mencabut hak membuat tugas"
                            : "Klik untuk memberikan hak membuat tugas"
                        }
                      >
                        {isToggling ? (
                          <Loader2 size={11} className="animate-spin text-blue-600" />
                        ) : hasTaskPermission ? (
                          <ShieldCheck size={12} className="text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <PenTool size={11} className="text-slate-400" />
                        )}
                        <span>
                          {hasTaskPermission ? "Izin Buat Tugas: Aktif" : "Izin Buat Tugas: Nonaktif"}
                        </span>
                      </button>
                    )}

                    {!isMemberPm && !isPm && (
                      <span
                        className={`px-2 py-0.5 text-[9px] font-bold rounded-md border ${
                          hasTaskPermission
                            ? "bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/25"
                            : "bg-slate-50 text-slate-400 border-slate-100 dark:bg-slate-800/60 dark:text-slate-500 dark:border-slate-700"
                        }`}
                      >
                        {hasTaskPermission ? "Bisa Buat Tugas" : "Lihat Saja"}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
            {members.length === 0 && (
              <p className="text-xs text-slate-400 italic">Belum ada anggota.</p>
            )}
          </div>
        </div>

        {isPm && (
          <div className="border-t border-slate-100 pt-4">
            <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <span>Permintaan Bergabung ({joinRequests.length})</span>
              {joinRequests.length > 0 && (
                <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping" />
              )}
            </h4>
            <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
              {joinRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex items-center justify-between p-2.5 bg-amber-50/20 border border-amber-100/50 rounded-xl"
                >
                  <div className="flex items-center gap-2.5">
                    <Avatar name={req.user?.name || "User"} size="sm" />
                    <div>
                      <p className="text-xs font-bold text-slate-800">{req.user?.name}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{req.user?.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      disabled={processingRequestId !== null}
                      onClick={() => onApproveRequest(req.user_id)}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] px-2.5 py-1.5 h-7 rounded-lg"
                    >
                      {processingRequestId === req.user_id ? "..." : "Setuju"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={processingRequestId !== null}
                      onClick={() => onRejectRequest(req.user_id)}
                      className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 font-bold text-[10px] px-2.5 py-1.5 h-7 rounded-lg bg-white"
                    >
                      Tolak
                    </Button>
                  </div>
                </div>
              ))}
              {joinRequests.length === 0 && (
                <p className="text-xs text-slate-400 italic">
                  Tidak ada permintaan bergabung yang pending.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
