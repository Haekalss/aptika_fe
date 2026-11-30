"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { logout } from "@/services/api";
import Avatar from "@/components/ui/Avatar";
import { useSidebarStore } from "@/store/useSidebarStore";
import { useTaskStore } from "@/store/useTaskStore";
import { useAuthStore } from "@/store/useAuthStore";
import { runGuardedNavigation } from "@/utils/guardedNavigation";
import {
  APP_GROUP_KEYS,
  buildDynamicMenuItems,
  resolveSidebarTargetRoute,
} from "./sidebarMenuData";
import { SidebarSingleMenuItem, SidebarGroupMenuItem } from "./SidebarNavList";

function readCachedUserName(): string {
  if (typeof window === "undefined") return "User";
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return "User";
    const parsed = JSON.parse(raw);
    return parsed?.name || "User";
  } catch {
    return "User";
  }
}

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { isCollapsed, isOpenMobile, toggleCollapsed, setOpenMobile, initStore } = useSidebarStore();
  const { currentUser, loadCurrentUser } = useTaskStore();
  const { fetchProfile, bidang, isAdminAptika, hasServicePermission } = useAuthStore();

  const [isMounted, setIsMounted] = useState(false);
  const [userName, setUserName] = useState("User");

  const activeSegment = pathname.split("/")[1] || "dashboard";
  const isAppGroupActive = APP_GROUP_KEYS.includes(activeSegment);
  const [isAppGroupOpen, setIsAppGroupOpen] = useState(isAppGroupActive);

  const isSmkiActive = activeSegment === "smki" || activeSegment === "daftar-aset-ti";
  const [isSmkiGroupOpen, setIsSmkiGroupOpen] = useState(isSmkiActive);

  useEffect(() => {
    setIsMounted(true);
    initStore();
    setUserName(readCachedUserName());
    loadCurrentUser();
    fetchProfile();
  }, [initStore, loadCurrentUser, fetchProfile]);

  useEffect(() => {
    if (isAppGroupActive) setIsAppGroupOpen(true);
  }, [isAppGroupActive]);

  useEffect(() => {
    if (isSmkiActive) setIsSmkiGroupOpen(true);
  }, [isSmkiActive]);

  const dynamicMenuItems = buildDynamicMenuItems(isMounted, hasServicePermission);

  const handleTeamClick = (key: string) => {
    runGuardedNavigation(() => {
      setOpenMobile(false);
      router.push(resolveSidebarTargetRoute(key));
    });
  };

  const handleLogout = () =>
    runGuardedNavigation(async () => {
      try {
        await logout();
      } catch {}
      useAuthStore.getState().clearAuth();
      if (typeof document !== "undefined") {
        document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
      }
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      router.push("/");
    });

  const handleGroupToggle = (isSmki: boolean) => {
    const setOpen = isSmki ? setIsSmkiGroupOpen : setIsAppGroupOpen;
    if (isCollapsed) {
      toggleCollapsed();
      setOpen(true);
    } else {
      setOpen((prev) => !prev);
    }
  };

  const userSubtitle = isMounted
    ? currentUser?.position ||
      currentUser?.jabatan ||
      (isAdminAptika ? "Admin Aptika" : bidang?.name || "Anggota Tim")
    : "Anggota Tim";

  return (
    <>
      {!isOpenMobile && (
        <button
          className="fixed top-4 left-4 z-50 flex items-center justify-center lg:hidden w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[#0b2146] dark:text-white shadow-md hover:bg-slate-50 dark:hover:bg-slate-800 transition-all duration-200 print:hidden"
          onClick={() => setOpenMobile(true)}
          aria-label="Toggle Menu"
        >
          <PanelLeftOpen size={20} />
        </button>
      )}

      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm lg:hidden transition-opacity duration-200 print:hidden"
          onClick={() => setOpenMobile(false)}
        />
      )}

      <aside
        className={`
        fixed inset-y-0 left-0 z-40 flex flex-col h-dvh min-h-0
        bg-white text-[#0b2146] border-r border-slate-200 shadow-sm
        dark:bg-[#071733] dark:text-white dark:border-slate-800/80
        transition-all duration-300 ease-in-out lg:translate-x-0 lg:sticky lg:top-0 lg:flex-shrink-0 lg:h-full
        print:hidden
        ${isCollapsed ? "w-[76px]" : "w-[260px]"}
        ${isOpenMobile ? "translate-x-0" : "-translate-x-full"}
      `}
      >
        <div
          className={`flex flex-col border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-[#071733] ${
            isCollapsed ? "px-3 py-5 items-center" : "px-6 py-5"
          }`}
        >
          {isCollapsed ? (
            <button
              onClick={toggleCollapsed}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#0b2146] dark:text-white transition-all animate-in fade-in duration-200"
              title="Expand Sidebar"
            >
              <PanelLeftOpen size={20} />
            </button>
          ) : (
            <div className="flex flex-col gap-1.5 w-full">
              <div className="flex items-center justify-between w-full">
                <div
                  className="cursor-pointer flex-grow animate-in fade-in duration-200"
                  onClick={() => runGuardedNavigation(() => router.push("/dashboard"))}
                >
                  <h1 className="text-[15px] font-extrabold tracking-wide uppercase text-[#0b2146] dark:text-white">
                    Aptika Tools
                  </h1>
                </div>
                <button
                  onClick={toggleCollapsed}
                  suppressHydrationWarning
                  className="flex p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-[#0b2146] dark:hover:text-white transition-all ml-2"
                  title="Collapse Sidebar"
                >
                  <PanelLeftClose size={18} />
                </button>
              </div>

              {isMounted && bidang && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/60 w-fit">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                  <span className="text-[10.5px] font-bold text-blue-700 dark:text-blue-300 truncate max-w-[190px]">
                    {bidang.name}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto py-5 px-3 space-y-7 scrollbar-hide bg-white dark:bg-[#071733]">
          <div className="space-y-1">
            {!isCollapsed && (
              <span className="px-4 text-[10px] font-extrabold text-slate-400 dark:text-slate-400 tracking-widest uppercase select-none">
                Layanan
              </span>
            )}
            <div className="pt-2 space-y-1">
              {isMounted &&
                dynamicMenuItems.map((item) =>
                  item.type === "single" ? (
                    <SidebarSingleMenuItem
                      key={item.key}
                      item={item}
                      isCollapsed={isCollapsed}
                      activeSegment={activeSegment}
                      onSelect={handleTeamClick}
                    />
                  ) : (
                    <SidebarGroupMenuItem
                      key={item.name}
                      item={item}
                      isCollapsed={isCollapsed}
                      isOpen={item.name === "SMKI" ? isSmkiGroupOpen : isAppGroupOpen}
                      isActive={item.name === "SMKI" ? isSmkiActive : isAppGroupActive}
                      pathname={pathname}
                      activeSegment={activeSegment}
                      onToggleGroup={() => handleGroupToggle(item.name === "SMKI")}
                      onSelect={handleTeamClick}
                    />
                  )
                )}
            </div>
          </div>
        </div>

        <div
          className={`p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-[#071733] flex flex-col gap-3 ${
            isCollapsed ? "items-center" : ""
          }`}
        >
          <div
            className={`flex items-center gap-3 px-2 cursor-pointer group ${
              isCollapsed ? "justify-center" : ""
            }`}
            onClick={() => runGuardedNavigation(() => router.push("/profile"))}
            title="Ke Profil Saya"
          >
            <Avatar name={userName} src={currentUser?.avatar_url || currentUser?.avatar} size="sm" />
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-bold text-[#0b2146] dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                  {userName}
                </h4>
                <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                  {userSubtitle}
                </p>
              </div>
            )}
          </div>
          <button
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors text-xs font-bold ${
              isCollapsed ? "justify-center" : ""
            }`}
            onClick={handleLogout}
          >
            <LogOut size={14} />
            {!isCollapsed && "Keluar Aplikasi"}
          </button>
        </div>
      </aside>
    </>
  );
}
