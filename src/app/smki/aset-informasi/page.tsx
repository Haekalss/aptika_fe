"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import { useAuthStore } from "@/store/useAuthStore";
import ConfirmModal from "@/components/ui/ConfirmModal";
import {
  getAsetInformasiList,
  deleteAsetInformasi,
  FormulirAsetInformasiItem,
} from "@/services/smki/asetInformasiService";
import AsetInformasiHeroBanner from "@/components/smki/aset-informasi/AsetInformasiHeroBanner";
import AsetInformasiStatCards from "@/components/smki/aset-informasi/AsetInformasiStatCards";
import AsetInformasiTable from "@/components/smki/aset-informasi/AsetInformasiTable";
import AsetInformasiInfoModal from "@/components/smki/aset-informasi/AsetInformasiInfoModal";

export default function AsetInformasiPage() {
  const router = useRouter();
  useAuthStore();

  const [items, setItems] = useState<FormulirAsetInformasiItem[]>([]);
  const [stats, setStats] = useState({
    total_dokumen: 0,
    total_unit_kerja: 0,
    total_intangible: 0,
    total_rahasia: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
  });

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<FormulirAsetInformasiItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [selectedBidang, setSelectedBidang] = useState("Semua Unit");
  const [showInfoModal, setShowInfoModal] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAsetInformasiList({ search, page, per_page: 10 });
      if (res.status === "success") {
        setItems(res.data);
        setMeta(res.meta);
        setStats(res.stats);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Gagal memuat data formulir aset");
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchData();
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    setDeleting(true);
    try {
      await deleteAsetInformasi(itemToDelete.id);
      toast.success("Dokumen aset informasi berhasil dihapus");
      setIsDeleteModalOpen(false);
      setItemToDelete(null);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Gagal menghapus dokumen");
    } finally {
      setDeleting(false);
    }
  };

  const filteredItems = useMemo(() => {
    return items.filter(
      (item) =>
        selectedBidang === "Semua Unit" ||
        item.bidang_nama?.toLowerCase().includes(selectedBidang.toLowerCase())
    );
  }, [items, selectedBidang]);

  return (
    <ServiceRouteGuard requiredService="SMKI">
      <div className="space-y-6 pb-12 max-w-7xl mx-auto p-4 sm:p-6">
        <AsetInformasiHeroBanner onOpenInfo={() => setShowInfoModal(true)} />
        <AsetInformasiStatCards stats={stats} />

        <div className="flex justify-end">
          <button
            onClick={() => router.push("/smki/aset-informasi/input")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#065f46] hover:bg-[#047857] text-white font-semibold text-sm shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Aset Informasi</span>
          </button>
        </div>

        <AsetInformasiTable
          items={filteredItems}
          loading={loading}
          search={search}
          onSearchChange={setSearch}
          onSearchSubmit={handleSearchSubmit}
          selectedBidang={selectedBidang}
          onBidangChange={(val) => {
            setSelectedBidang(val);
            setPage(1);
          }}
          page={page}
          meta={meta}
          onPageChange={setPage}
          onView={(id) => router.push(`/smki/aset-informasi/${id}`)}
          onDelete={(item) => {
            setItemToDelete(item);
            setIsDeleteModalOpen(true);
          }}
        />

        <AsetInformasiInfoModal
          isOpen={showInfoModal}
          onClose={() => setShowInfoModal(false)}
        />

        <ConfirmModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={confirmDelete}
          title="Hapus Dokumen Aset Informasi?"
          message={`Seluruh data aset dokumen dan aset intangible di dalam nomor formulir "${itemToDelete?.no_formulir}" akan terhapus secara permanen.`}
          loading={deleting}
        />
      </div>
    </ServiceRouteGuard>
  );
}
