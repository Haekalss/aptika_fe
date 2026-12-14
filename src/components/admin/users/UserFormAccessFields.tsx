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
}: UserFormAccessFieldsProps) {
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
            options={FORM_ROLE_OPTIONS}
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
        <CustomSelect
          id="form-bidang-select"
          value={bidangId}
          options={bidangOptions}
          onChange={onBidangChange}
        />
      </div>
    </>
  );
}
