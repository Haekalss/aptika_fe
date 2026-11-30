import { Plus, Trash2 } from "lucide-react";
import { blankRole, type Errors, type RoleRow } from "./model";
import { Section, control, secondary } from "./ui";

interface MatrixRolesTableProps {
  roles: RoleRow[];
  errors: Errors;
  onChangeRoles: (roles: RoleRow[]) => void;
  onUpdateRole: (index: number, key: keyof RoleRow, value: string) => void;
  onClearErrors: () => void;
}

export default function MatrixRolesTable({
  roles,
  errors,
  onChangeRoles,
  onUpdateRole,
  onClearErrors,
}: MatrixRolesTableProps) {
  return (
    <Section
      number="03"
      title="Daftar Role dan Hak Akses"
      description="Cantumkan role dan akses pada sistem di unit kerja."
    >
      {errors.roles && (
        <p role="alert" className="text-xs text-red-600 mb-3">{errors.roles}</p>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] border-collapse text-xs">
          <thead>
            <tr className="bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-white">
              <th className="w-[30%] border border-slate-300 px-4 py-2.5 text-center font-extrabold dark:border-slate-600">Role</th>
              <th className="border border-slate-300 px-4 py-2.5 text-center font-extrabold dark:border-slate-600">Akses pada sistem</th>
              <th className="w-12 border border-slate-300 dark:border-slate-600" aria-label="Aksi" />
            </tr>
          </thead>
          <tbody>
            {roles.map((row, index) => {
              const roleError = errors[`roles.${index}.role`];
              const accessError = errors[`roles.${index}.access`];
              return (
                <tr key={row.id}>
                  <td className="border border-slate-300 p-2 dark:border-slate-600">
                    <input
                      aria-label={`Nama role ${index + 1}`}
                      placeholder="Nama role"
                      value={row.role}
                      onChange={(event) => onUpdateRole(index, "role", event.target.value)}
                      className={`${control} bg-white text-center dark:bg-slate-900`}
                      aria-invalid={!!roleError}
                    />
                    {roleError && <p className="text-red-600 text-[10px] mt-1">{roleError}</p>}
                  </td>
                  <td className="border border-slate-300 p-2 dark:border-slate-600">
                    <textarea
                      aria-label={`Hak akses untuk ${row.role || `role ${index + 1}`}`}
                      placeholder="Jelaskan akses pada sistem..."
                      value={row.access}
                      onChange={(event) => onUpdateRole(index, "access", event.target.value)}
                      className={`${control} min-h-16 bg-white dark:bg-slate-900`}
                      aria-invalid={!!accessError}
                    />
                    {accessError && <p className="text-red-600 text-[10px] mt-1">{accessError}</p>}
                  </td>
                  <td className="border border-slate-300 p-1 text-center dark:border-slate-600">
                    <button
                      type="button"
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Hapus role ${index + 1}`}
                      onClick={() => {
                        onChangeRoles(roles.filter((item) => item.id !== row.id));
                        onClearErrors();
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <button
        type="button"
        className={`${secondary} mt-4`}
        onClick={() => onChangeRoles([...roles, blankRole()])}
      >
        <Plus size={15} /> Tambah Role
      </button>
    </Section>
  );
}
