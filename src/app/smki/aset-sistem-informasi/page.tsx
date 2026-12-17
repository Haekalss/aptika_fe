"use client";

import { notifyAlert } from "@/components/ui/Toast";
import React, { useState, useEffect } from "react";
import { useAutoOpenCreateModal } from "@/hooks/useAutoOpenCreateModal";
import AsetSistemHeroBanner from "@/components/smki/aset-sistem-informasi/AsetSistemHeroBanner";
import AsetSistemStatCards from "@/components/smki/aset-sistem-informasi/AsetSistemStatCards";
import AsetSistemTable from "@/components/smki/aset-sistem-informasi/AsetSistemTable";
import AddAsetSistemModal from "@/components/smki/aset-sistem-informasi/AddAsetSistemModal";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://aptika-be.wasmer.dev/api";

const INITIAL_FORM = {
  kode_aset_ti: "",
  kode_virtualisasi: "",
  kode_sistem_info: "",
  nama_sistem: "",
  ip_address: "",
  deskripsi: "",
  spesifikasi: "",
  kategori_sistem: "",
  pemilik: "",
  klasifikasi: "",
};

export default function AsetSistemInformasiPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  useAutoOpenCreateModal(() => setIsModalOpen(true));
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [dataAset, setDataAset] = useState<any[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    aplikasi_web: 0,
    server_vm: 0,
    sistem_rahasia: 0,
  });
  const [formData, setFormData] = useState(INITIAL_FORM);

  const getAuthHeader = () => {
    const token = localStorage.getItem("token");
    return {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  const fetchAset = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/smki/aset-sistem-informasi`, {
        method: "GET",
        headers: getAuthHeader(),
      });
      const res = await response.json();
      if (res.status === "success") {
        setDataAset(res.data);
        setStats(res.stats);
      }
    } catch (error) {
      console.error("Gagal mengambil data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAset();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/smki/aset-sistem-informasi`, {
        method: "POST",
        headers: getAuthHeader(),
        body: JSON.stringify(formData),
      });
      const res = await response.json();

      if (response.ok && res.status === "success") {
        notifyAlert("Data Aset Sistem Informasi berhasil disimpan!");
        setIsModalOpen(false);
        setFormData(INITIAL_FORM);
        fetchAset();
      } else {
        notifyAlert("Gagal menyimpan: " + (res.message || "Terjadi kesalahan"));
      }
    } catch (error) {
      console.error("Gagal menyimpan data:", error);
      notifyAlert("Gagal menghubungi server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 bg-[#f8fafc] min-h-screen font-sans space-y-6">
      <AsetSistemHeroBanner />
      <AsetSistemStatCards isLoading={isLoading} stats={stats} />
      <AsetSistemTable
        dataAset={dataAset}
        isLoading={isLoading}
        onRefresh={fetchAset}
        onOpenModal={() => setIsModalOpen(true)}
      />
      <AddAsetSistemModal
        isOpen={isModalOpen}
        isSubmitting={isSubmitting}
        formData={formData}
        onClose={() => setIsModalOpen(false)}
        onChange={handleChange}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
