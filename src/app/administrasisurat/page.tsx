"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import ServiceRouteGuard from "@/components/auth/ServiceRouteGuard";
import { useAuthStore } from "@/store/useAuthStore";
import {
  buildSuratCards,
  loadSuratStatsSummary,
  type SuratCounts,
} from "@/components/administrasisurat/suratStatsService";
import {
  SuratHeroBanner,
  SuratCardsSection,
  SuratStatsBottomSection,
} from "@/components/administrasisurat/SuratSections";

const INITIAL_COUNTS: SuratCounts = {
  notaDinas: 0,
  pentest: 0,
  kerentanan: 0,
  spd: 0,
  ti: 0,
};

export default function AdministrasiSuratPage() {
  const router = useRouter();
  const { hasServicePermission } = useAuthStore();

  const [counts, setCounts] = useState<SuratCounts>(INITIAL_COUNTS);
  const [totalSurat, setTotalSurat] = useState(0);
  const [suratDiproses, setSuratDiproses] = useState(0);
  const [loadingStats, setLoadingStats] = useState(true);

  const fetchAllSuratStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const summary = await loadSuratStatsSummary();
      setCounts(summary.counts);
      setTotalSurat(summary.totalSurat);
      setSuratDiproses(summary.suratDiproses);
    } catch (err) {
      console.error("Gagal memuat ringkasan statistik surat:", err);
    } finally {
      setLoadingStats(false);
    }
  }, []);

  useEffect(() => {
    fetchAllSuratStats();
  }, [fetchAllSuratStats]);

  const cards = buildSuratCards(counts, hasServicePermission);

  return (
    <ServiceRouteGuard requiredService="ADMINISTRASI_SURAT">
      <div className="flex flex-col gap-6 pb-6 font-sans">
        <SuratHeroBanner />
        <SuratCardsSection cards={cards} onNavigate={(path) => router.push(path)} />
        <SuratStatsBottomSection
          cards={cards}
          totalSurat={totalSurat}
          suratDiproses={suratDiproses}
          loadingStats={loadingStats}
          onRefresh={fetchAllSuratStats}
          onNavigate={(path) => router.push(path)}
        />
      </div>
    </ServiceRouteGuard>
  );
}
