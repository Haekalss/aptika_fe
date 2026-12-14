"use client";

import { useEffect, useMemo, useState } from "react";

import { getAdminUsers, getBidangs } from "@/services/api";
import type { SelectOption } from "@/components/ui/CustomSelect";
import type { AdminBidang, AdminUser } from "../adminTypes";

const PAGE_SIZE = 9;

/** Hook: data daftar pengguna + bidang, filter, dan paginasi. */
export function useAdminUsersData() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [bidangs, setBidangs] = useState<AdminBidang[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const [search, setSearchValue] = useState("");
  const [filterBidang, setFilterBidangValue] = useState("");
  const [filterRole, setFilterRoleValue] = useState("");
  const [page, setPage] = useState(1);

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
        setError(null);
      })
      .catch(() => {
        if (active) setError("Gagal memuat data pengguna. Coba muat ulang.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [refreshKey]);

  const bidangOptions = useMemo<SelectOption[]>(
    () => [
      { value: "", label: "Semua Bidang" },
      ...bidangs.map((bidang) => ({
        value: String(bidang.id),
        label: bidang.name,
      })),
    ],
    [bidangs]
  );

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) => {
      const matchSearch =
        !query ||
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        (user.position ?? "").toLowerCase().includes(query);
      const matchBidang =
        !filterBidang || String(user.bidang_id) === filterBidang;
      const matchRole = !filterRole || user.role === filterRole;
      return matchSearch && matchBidang && matchRole;
    });
  }, [users, search, filterBidang, filterRole]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const pagedUsers = useMemo(
    () =>
      filteredUsers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filteredUsers, page]
  );

  const reload = () => {
    setLoading(true);
    setError(null);
    setRefreshKey((key) => key + 1);
  };

  const setSearch = (value: string) => {
    setSearchValue(value);
    setPage(1);
  };
  const setFilterBidang = (value: string) => {
    setFilterBidangValue(value);
    setPage(1);
  };
  const setFilterRole = (value: string) => {
    setFilterRoleValue(value);
    setPage(1);
  };

  return {
    users,
    bidangs,
    loading,
    error,
    reload,
    search,
    setSearch,
    filterBidang,
    setFilterBidang,
    filterRole,
    setFilterRole,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    filteredUsers,
    pagedUsers,
    totalPages,
    bidangOptions,
  };
}
