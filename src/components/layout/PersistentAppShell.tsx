"use client";

import React, {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSessionIdentity } from "@/hooks/useSessionIdentity";
import {
  ALL_DASHBOARD_CARDS,
  type DashboardCardItem,
} from "@/components/dashboard/dashboardFeedService";
import { DashboardGlobalRail } from "@/components/dashboard/DashboardGlobalRail";
import { LogoutConfirmModal } from "@/components/auth/LogoutConfirmModal";
import { isPersistentWorkspaceRoute } from "@/components/dashboard/moduleNavConfig";
import { PageTransition } from "@/components/ui/PageTransition";
import { Skeleton } from "@/components/ui/Skeleton";
import { TriColorBar } from "@/components/atomic";

interface PersistentShellContextValue {
  openMobileRail: () => void;
  setCustomSidebarCards: (cards: DashboardCardItem[] | null) => void;
}

const PersistentShellContext = createContext<PersistentShellContextValue>({
  openMobileRail: () => {},
  setCustomSidebarCards: () => {},
});

export function usePersistentShell() {
  return useContext(PersistentShellContext);
}

export function PersistentAppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "";
  const router = useRouter();

  // Landing page, login, dan form publik tidak boleh memicu fetch profil
  // otomatis. Request /me yang 401 di halaman publik dulu menyebabkan loop
  // reload karena interceptor mengarahkan kembali ke "/".
  const isPublicRoute =
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/form-perubahan-it" ||
    pathname.startsWith("/form-perubahan-it/");

  const {
    mounted,
    initialized,
    services,
    isAdmin,
    isSuperAdmin,
    isMagang,
    hasServicePermission,
    performLogout,
  } = useSessionIdentity({ autoFetch: !isPublicRoute });

  useEffect(() => {
    if (
      mounted &&
      initialized &&
      isMagang &&
      isPersistentWorkspaceRoute(pathname)
    ) {
      router.replace("/portal-magang");
    }
  }, [mounted, initialized, isMagang, pathname, router]);

  const [mobileRailOpen, setMobileRailOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [customSidebarCards, setCustomSidebarCards] = useState<
    DashboardCardItem[] | null
  >(null);

  const handleConfirmLogout = useCallback(async () => {
    setLoggingOut(true);
    await performLogout();
    setLoggingOut(false);
    setLogoutModalOpen(false);
  }, [performLogout]);

  const defaultAllowedCards = useMemo(() => {
    if (!mounted || !initialized) return ALL_DASHBOARD_CARDS;
    if (isSuperAdmin) return ALL_DASHBOARD_CARDS;
    if (services.length === 0) return ALL_DASHBOARD_CARDS;
    return ALL_DASHBOARD_CARDS.filter(
      (c) =>
        c.code === "DATA_MASTER" ||
        c.code === "WHATSAPP_BOT" ||
        hasServicePermission(c.code)
    );
  }, [mounted, initialized, services, isSuperAdmin, hasServicePermission]);

  const activeCards = customSidebarCards ?? defaultAllowedCards;
  const openMobileRail = useCallback(() => setMobileRailOpen(true), []);

  const contextValue = useMemo(
    () => ({
      openMobileRail,
      setCustomSidebarCards,
    }),
    [openMobileRail]
  );

  if (!isPersistentWorkspaceRoute(pathname)) {
    return <PageTransition>{children}</PageTransition>;
  }

  if (mounted && initialized && isMagang) {
    return null;
  }

  return (
    <PersistentShellContext.Provider value={contextValue}>
      <div className="min-h-dvh w-full flex flex-col bg-[#0E2454] text-[#0F172A]">
        <TriColorBar className="sticky top-0 z-50 print:hidden" />

        <div className="flex-1 min-h-0 w-full flex bg-[#0E2454]">
          <Suspense
            fallback={
              <aside className="hidden lg:flex w-[256px] p-4 flex-col justify-between bg-[#0E2454] shrink-0">
                <div className="space-y-5">
                  <Skeleton tone="navy" className="h-10 w-40 rounded-xl" />
                  <div className="space-y-2">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <Skeleton
                        key={i}
                        tone="navy"
                        className="h-10 w-full rounded-xl"
                      />
                    ))}
                  </div>
                </div>
                <Skeleton tone="navy" className="h-10 w-full rounded-xl" />
              </aside>
            }
          >
            <DashboardGlobalRail
              cards={activeCards}
              loading={!mounted || !initialized}
              isAdmin={isAdmin}
              isSuperAdmin={isSuperAdmin}
              mobileOpen={mobileRailOpen}
              onCloseMobile={() => setMobileRailOpen(false)}
              onNavigate={(path) => router.push(path)}
              onLogout={() => setLogoutModalOpen(true)}
            />
          </Suspense>

          <div
            key={pathname}
            className="page-enter-transition flex-1 min-w-0 flex flex-col bg-[#0E2454]"
          >
            {children}
          </div>
        </div>
      </div>

      <LogoutConfirmModal
        isOpen={logoutModalOpen}
        loading={loggingOut}
        onCancel={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </PersistentShellContext.Provider>
  );
}
