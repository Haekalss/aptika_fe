import { useCallback, useEffect, useRef, useState } from "react";
import {
  extractMessage,
  getPerubahanItList,
  getPerubahanItLookup,
  type PerubahanIt,
  type PerubahanItListMeta,
  type PerubahanItStats,
  type UnitKerjaOption,
} from "@/services/smki/perubahanIt";

const EMPTY_STATS: PerubahanItStats = {
  total: 0,
  draft: 0,
  diajukan: 0,
  dikembalikan: 0,
  diterima: 0,
  ditolak: 0,
  disetujui: 0,
  dilaksanakan: 0,
};

const EMPTY_META: PerubahanItListMeta = { current_page: 1, last_page: 1, per_page: 10, total: 0 };

export function usePerubahanItList() {
  const [items, setItems] = useState<PerubahanIt[]>([]);
  const [stats, setStats] = useState<PerubahanItStats>(EMPTY_STATS);
  const [meta, setMeta] = useState<PerubahanItListMeta>(EMPTY_META);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [unit, setUnit] = useState("");
  const [risiko, setRisiko] = useState("");
  const [unitOptions, setUnitOptions] = useState<UnitKerjaOption[]>([]);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);
    return () => window.clearTimeout(t);
  }, [search]);

  const requestId = useRef(0);

  const load = useCallback(async () => {
    const myId = ++requestId.current;
    setLoading(true);
    setError(null);
    try {
      const res = await getPerubahanItList({
        search: debouncedSearch,
        status,
        unit_kerja_id: unit,
        tingkat_risiko: risiko,
        page,
        per_page: perPage,
      });
      if (myId !== requestId.current) return;
      setItems(res.data);
      setStats(res.stats);
      setMeta(res.meta);
      if (res.data.length === 0 && res.meta.current_page > 1 && res.meta.last_page < res.meta.current_page) {
        setPage(res.meta.last_page);
      }
    } catch (err: any) {
      if (myId !== requestId.current) return;
      setError(extractMessage(err, "Gagal memuat daftar perubahan TI."));
    } finally {
      if (myId === requestId.current) setLoading(false);
    }
  }, [debouncedSearch, status, unit, risiko, page, perPage]);

  useEffect(() => {
    load();
  }, [load]);

  const loadUnits = useCallback(async () => {
    try {
      setUnitOptions((await getPerubahanItLookup("all")).unit_kerja);
    } catch {
      /* filter unit kerja boleh kosong; daftar tetap bisa dipakai */
    }
  }, []);

  useEffect(() => {
    loadUnits();
  }, [loadUnits]);

  const hasFilter = !!(search || status || unit || risiko);
  const resetFilter = () => {
    setSearch("");
    setDebouncedSearch("");
    setStatus("");
    setUnit("");
    setRisiko("");
    setPage(1);
  };

  return {
    items,
    stats,
    meta,
    loading,
    error,
    search,
    setSearch,
    debouncedSearch,
    status,
    setStatus,
    unit,
    setUnit,
    risiko,
    setRisiko,
    unitOptions,
    page,
    setPage,
    perPage,
    setPerPage,
    hasFilter,
    resetFilter,
    load,
    loadUnits,
  };
}
