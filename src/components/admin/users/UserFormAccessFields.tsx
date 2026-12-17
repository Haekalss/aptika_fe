import * as React from "react";

import { CustomSelect } from "@/components/ui/CustomSelect";
import type { SelectOption } from "@/components/ui/CustomSelect";
import { FORM_ROLE_OPTIONS, FORM_STATUS_OPTIONS } from "./userFormConfig";

export interface UserFormAccessFieldsProps {
  role: string;
  onRoleChange: (value: string) => void;
  isActive: string;
  onIsActiveChange: (value: string) => void;
  bidangId: string;
  onBidangChange: (value: string) => void;
  bidangOptions: SelectOption[];
  isSuperAdmin?: boolean;
  lockedBidangName?: string;
}

const LABEL =
  "mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#334155]";

/** Molecule: pilihan role, status akun, dan unit kerja pada form pengguna. */
export function UserFormAccessFields({
  role,
  onRoleChange,
  isActive,
  onIsActiveChange,
  bidangId,
  onBidangChange,
  bidangOptions,
  isSuperAdmin = true,
  lockedBidangName,
}: UserFormAccessFieldsProps) {
  const availableRoleOptions = isSuperAdmin
    ? FORM_ROLE_OPTIONS
    : FORM_ROLE_OPTIONS.filter((opt) => opt.value !== "admin");

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="form-role-select" className={LABEL}>
            Role <span className="text-[#B91C1C]">*</span>
          </label>
          <CustomSelect
            id="form-role-select"
            value={role}
            options={availableRoleOptions}
            onChange={onRoleChange}
          />
        </div>
        <div>
          <label htmlFor="form-status-select" className={LABEL}>
            Status Akun <span className="text-[#B91C1C]">*</span>
          </label>
          <CustomSelect
            id="form-status-select"
            value={isActive}
            options={FORM_STATUS_OPTIONS}
            onChange={onIsActiveChange}
          />
        </div>
      </div>

      <div>
        <label htmlFor="form-bidang-select" className={LABEL}>
          Unit Kerja / Bidang <span className="text-[#B91C1C]">*</span>
        </label>
        {isSuperAdmin ? (
          <CustomSelect
            id="form-bidang-select"
            value={bidangId}
            options={bidangOptions}
            onChange={onBidangChange}
          />
        ) : (
          <div className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl border border-[#DCE4F0] bg-[#F8FAFC] text-xs font-semibold text-[#0E2454] flex items-center justify-between gap-2">
            <span className="truncate">{lockedBidangName || "Bidang Anda"}</span>
            <span className="text-[10px] font-medium text-[#64748B] shrink-0">
              Sesuai bidang Anda
            </span>
          </div>
        )}
      </div>
    </>
  );
}
