import { useState } from "react";
import toast from "react-hot-toast";
import { DetailMediaItem } from "@/services/api";

export function useBeritaAcaraMedia() {
  const [mediaItems, setMediaItems] = useState<DetailMediaItem[]>([]);
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [mediaModalMode, setMediaModalMode] = useState<"add" | "edit">("add");
  const [editingMediaIndex, setEditingMediaIndex] = useState<number | null>(null);

  const [mediaNama, setMediaNama] = useState("");
  const [mediaSpesifikasi, setMediaSpesifikasi] = useState("");
  const [mediaJenis, setMediaJenis] = useState("Storage");
  const [mediaJumlah, setMediaJumlah] = useState<number | "">(1);
  const [mediaSatuan, setMediaSatuan] = useState("Unit");
  const [mediaSerial, setMediaSerial] = useState("");
  const [mediaKeterangan, setMediaKeterangan] = useState("");

  const resetMediaFields = () => {
    setMediaNama("");
    setMediaSpesifikasi("");
    setMediaJenis("Storage");
    setMediaJumlah(1);
    setMediaSatuan("Unit");
    setMediaSerial("");
    setMediaKeterangan("");
  };

  const handleOpenAddMediaModal = () => {
    setMediaModalMode("add");
    setEditingMediaIndex(null);
    resetMediaFields();
    setIsMediaModalOpen(true);
  };

  const handleOpenEditMediaModal = (index: number) => {
    const target = mediaItems[index];
    if (!target) return;
    setMediaModalMode("edit");
    setEditingMediaIndex(index);
    setMediaNama(target.nama_perangkat || "");
    setMediaSpesifikasi(target.spesifikasi || "");
    setMediaJenis(target.jenis_media || "Storage");
    setMediaJumlah(target.jumlah || 1);
    setMediaSatuan(target.satuan || "Unit");
    setMediaSerial(target.serial_number || "");
    setMediaKeterangan(target.keterangan || "");
    setIsMediaModalOpen(true);
  };

  const handleDeleteMediaRow = (index: number) => {
    const next = [...mediaItems];
    next.splice(index, 1);
    setMediaItems(next);
  };

  const handleSaveChildMedia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mediaNama.trim()) {
      toast.error("Nama perangkat media wajib diisi!");
      return;
    }
    if (!mediaJumlah || Number(mediaJumlah) <= 0) {
      toast.error("Jumlah perangkat minimal 1!");
      return;
    }

    const newItem: DetailMediaItem = {
      nama_perangkat: mediaNama.trim(),
      spesifikasi: mediaSpesifikasi.trim() || null,
      jenis_media: mediaJenis,
      serial_number: mediaSerial.trim() || null,
      jumlah: Number(mediaJumlah),
      satuan: "Unit",
      keterangan: mediaKeterangan.trim() || null,
      spesifikasi_serial_display: `${mediaSpesifikasi.trim()}${mediaSerial.trim() ? ` / S/N: ${mediaSerial.trim()}` : ""}`,
    };

    if (mediaModalMode === "add") {
      setMediaItems((prev) => [...prev, newItem]);
      toast.success("Media berhasil ditambahkan ke daftar.");
    } else if (mediaModalMode === "edit" && editingMediaIndex !== null) {
      const next = [...mediaItems];
      next[editingMediaIndex] = newItem;
      setMediaItems(next);
      setMediaModalMode("add");
      setEditingMediaIndex(null);
      toast.success("Rincian media berhasil diperbarui.");
    }
    resetMediaFields();
  };

  return {
    mediaItems,
    setMediaItems,
    isMediaModalOpen,
    setIsMediaModalOpen,
    mediaModalMode,
    editingMediaIndex,
    mediaNama,
    setMediaNama,
    mediaSpesifikasi,
    setMediaSpesifikasi,
    mediaJenis,
    setMediaJenis,
    mediaJumlah,
    setMediaJumlah,
    mediaSatuan,
    mediaKeterangan,
    setMediaKeterangan,
    handleOpenAddMediaModal,
    handleOpenEditMediaModal,
    handleDeleteMediaRow,
    handleSaveChildMedia,
  };
}
