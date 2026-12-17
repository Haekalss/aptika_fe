"use client";

import * as React from "react";
import { AlertCircle, Plus, RefreshCw } from "lucide-react";

import { SurfaceCard } from "@/components/atomic";
import ConfirmModal from "@/components/ui/ConfirmModal";
import { useAuthStore } from "@/store/useAuthStore";
import {
  AdminPageHeader,
  ImpersonateUserModal,
  ROLE_FILTER_OPTIONS,
  SessionsTable,
  UserFormModal,
  UsersTable,
  UsersTableFooter,
  UsersToolbar,
  UsersTabs,
  useAdminUsersPage,
} from "@/components/admin";

export default function AdminUsersPage() {
  const authBidang = useAuthStore((s) => s.bidang);
  const {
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
  } = useAdminUsersPage();

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Manajemen Pengguna"
        description={
          isSuperAdmin
            ? "Kelola akun pegawai, peran akses, dan sesi login aktif di seluruh unit kerja"
            : "Kelola akun pegawai dan status akses di unit kerja Anda"
        }
        actionLabel="Tambah Pengguna"
        onAction={openAdd}
        actionIcon={<Plus size={15} aria-hidden="true" />}
      />

      <SurfaceCard
        as="section"
        aria-label="Manajemen Pengguna dan Sesi"
        className="border-[#DCE4F0] shadow-[0_6px_22px_rgba(14,36,84,0.06)]"
      >
        <UsersTabs
          activeTab={activeTab}
          userCount={data.users.length}
          isSuperAdmin={isSuperAdmin}
          onSelect={selectTab}
        />

        {activeTab === "users" ? (
          <>
            <UsersToolbar
              search={data.search}
              onSearchChange={data.setSearch}
              bidangOptions={data.bidangOptions}
              showBidangFilter={isSuperAdmin && data.bidangs.length > 0}
              filterBidang={data.filterBidang}
              onFilterBidangChange={data.setFilterBidang}
              roleOptions={ROLE_FILTER_OPTIONS}
              filterRole={data.filterRole}
              onFilterRoleChange={data.setFilterRole}
              onRefresh={data.reload}
              loading={data.loading}
            />

            {data.error ? (
              <div className="space-y-3 px-5 py-12 text-center">
                <AlertCircle
                  size={24}
                  aria-hidden="true"
                  className="mx-auto text-[#B91C1C]"
                />
                <p className="text-xs font-semibold text-[#991B1B]">
                  {data.error}
                </p>
                <button
                  type="button"
                  onClick={data.reload}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#0E2454] px-4 text-xs font-bold text-white transition-colors hover:bg-[#1B3B82] cursor-pointer"
                >
                  <RefreshCw size={13} aria-hidden="true" />
                  <span>Muat Ulang</span>
                </button>
              </div>
            ) : (
              <>
                <UsersTable
                  users={data.pagedUsers}
                  loading={data.loading}
                  isSuperAdmin={isSuperAdmin}
                  onEdit={openEdit}
                  onDelete={setDeleteTarget}
                  onImpersonate={setImpersonateTarget}
                />
                <UsersTableFooter
                  currentPage={data.page}
                  totalPages={data.totalPages}
                  visibleCount={data.pageSize}
                  totalCount={data.filteredUsers.length}
                  onPageChange={data.setPage}
                />
              </>
            )}
          </>
        ) : (
          <SessionsTable
            sessions={sessions.sessions}
            loading={sessions.loading}
            error={sessions.error}
            onRefresh={sessions.reload}
            onForceLogout={sessions.setLogoutId}
          />
        )}
      </SurfaceCard>

      {formOpen && (
        <UserFormModal
          key={editingUser?.id ?? "new"}
          editingUser={editingUser}
          bidangs={data.bidangs}
          submitting={submitting}
          isSuperAdmin={isSuperAdmin}
          lockedBidangId={authBidang?.id}
          lockedBidangName={authBidang?.name}
          onClose={() => setFormOpen(false)}
          onSubmit={submitForm}
        />
      )}

      {deleteTarget && (
        <ConfirmModal
          isOpen={Boolean(deleteTarget)}
          title="Hapus Pengguna"
          message={`Anda yakin ingin menghapus akun "${deleteTarget.name}"? Tindakan ini tidak dapat dibatalkan.`}
          onConfirm={() => removeUser(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          confirmText="Hapus"
          isDanger={true}
        />
      )}

      {impersonateTarget && (
        <ImpersonateUserModal
          target={impersonateTarget}
          onClose={() => setImpersonateTarget(null)}
          onConfirm={impersonate}
        />
      )}

      {sessions.logoutId !== null && (
        <ConfirmModal
          isOpen={sessions.logoutId !== null}
          title="Force Logout Sesi"
          message="Apakah Anda yakin ingin memaksa pengguna ini keluar dari sesi aktif mereka?"
          onConfirm={() => {
            sessions.forceLogout(sessions.logoutId as number);
            sessions.setLogoutId(null);
          }}
          onClose={() => sessions.setLogoutId(null)}
          confirmText="Force Logout"
          isDanger={true}
        />
      )}
    </div>
  );
}
