"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, RefreshCw } from "lucide-react";
import {
  getTaskNotifications,
  getTaskNotificationUnreadCount,
  getTaskNotificationRedirectPath,
  markAllTaskNotificationsAsRead,
  markTaskNotificationAsRead,
} from "@/services/notifications/NotificationAPI";
import type { NotificationItem } from "@/services/notifications/NotificationTypes";
import { formatRelativeTimeId } from "./dashboardStaticData";

export function NavbarNotificationBell() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const fetchList = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const [listRes, countRes] = await Promise.all([
        getTaskNotifications({ limit: 8, offset: 0 }),
        getTaskNotificationUnreadCount(),
      ]);
      setItems(Array.isArray(listRes?.data) ? listRes.data : []);
      setUnreadCount(Number(countRes?.count) || 0);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const pollUnread = () => {
      getTaskNotificationUnreadCount()
        .then((res) => {
          if (active) setUnreadCount(Number(res?.count) || 0);
        })
        .catch(() => {
          // Keep badge silent if notification service is temporarily unavailable
        });
    };

    pollUnread();
    const timer = window.setInterval(pollUnread, 60000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleToggle = () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen) {
      fetchList();
    }
  };

  const handleItemClick = async (item: NotificationItem) => {
    setOpen(false);
    if (!item.is_read) {
      try {
        await markTaskNotificationAsRead(item.id);
        setUnreadCount((c) => Math.max(0, c - 1));
        setItems((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n))
        );
      } catch {
        // Proceed to destination even if mark-as-read fails
      }
    }
    router.push(getTaskNotificationRedirectPath(item));
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllTaskNotificationsAsRead();
      setUnreadCount(0);
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch {
      // Ignore transient errors
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        aria-label={
          unreadCount > 0
            ? `Notifikasi (${unreadCount} belum dibaca)`
            : "Notifikasi"
        }
        aria-expanded={open}
        aria-haspopup="dialog"
        title="Notifikasi"
        className="relative w-9 h-9 rounded-xl bg-white/10 hover:bg-white/18 border border-white/10 text-[#E2E8F0] hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
      >
        <Bell size={15} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FACC15] text-[#0E2454] text-[10px] font-extrabold flex items-center justify-center tabular-nums shadow-sm">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Daftar Notifikasi"
          className="absolute right-0 top-[calc(100%+10px)] z-50 w-[330px] sm:w-[360px] rounded-2xl bg-white text-[#0F172A] border border-[#DCE4F0] shadow-[0_18px_42px_rgba(14,36,84,0.22)] overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-[#0E2454]">
                Notifikasi
              </span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-[#EEF3FA] text-[10px] font-extrabold text-[#0E2454] tabular-nums">
                  {unreadCount} baru
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="text-[11px] font-bold text-[#1B3B82] hover:text-[#0E2454] inline-flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3B82] rounded"
              >
                <CheckCheck size={13} aria-hidden="true" />
                <span>Tandai semua dibaca</span>
              </button>
            )}
          </div>

          <div className="max-h-[340px] overflow-y-auto">
            {loading ? (
              <div className="p-5 text-center text-xs font-medium text-[#526077]">
                Memuat notifikasi...
              </div>
            ) : error ? (
              <div className="p-6 text-center space-y-2.5">
                <p className="text-xs font-bold text-[#0F172A]">
                  Gagal memuat notifikasi
                </p>
                <button
                  type="button"
                  onClick={fetchList}
                  className="px-3.5 h-9 rounded-xl bg-[#0E2454] hover:bg-[#1B3B82] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw size={12} aria-hidden="true" />
                  <span>Coba Lagi</span>
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="p-7 text-center">
                <p className="text-xs font-bold text-[#0F172A]">
                  Belum ada notifikasi
                </p>
                <p className="text-[11px] text-[#526077] mt-1">
                  Pembaruan tugas dan aktivitas tim akan tampil di sini.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#F1F5F9]">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleItemClick(item)}
                      className={`w-full text-left px-4 py-3 hover:bg-[#F8FAFC] transition-colors cursor-pointer flex items-start gap-2.5 ${
                        item.is_read ? "bg-white" : "bg-[#EEF3FA]/55"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                          item.is_read ? "bg-transparent" : "bg-[#0E2454]"
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#0F172A] leading-snug line-clamp-1">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-[#475569] leading-relaxed line-clamp-2 mt-0.5">
                          {item.message}
                        </p>
                        <span className="block text-[10px] font-medium text-[#526077] mt-1">
                          {formatRelativeTimeId(item.created_at)}
                        </span>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
