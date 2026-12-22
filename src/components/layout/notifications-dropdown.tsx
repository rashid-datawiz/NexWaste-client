'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell,
  CheckCheck,
  CreditCard,
  Loader2,
  Recycle,
  Truck,
} from 'lucide-react';
import { toast } from 'sonner';
import { notificationApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';
import type { NotificationItem } from '@/types';

function NotificationIcon({ type }: { type: NotificationItem['type'] }) {
  if (type === 'PAYMENT') {
    return (
      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
        <CreditCard className="h-3.5 w-3.5" />
      </span>
    );
  }
  if (type === 'RECYCLING') {
    return (
      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-eco-light text-forest">
        <Recycle className="h-3.5 w-3.5" />
      </span>
    );
  }
  return (
    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sky-700">
      <Truck className="h-3.5 w-3.5" />
    </span>
  );
}

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(isoDate).toLocaleDateString();
}

export function NotificationsDropdown({ className }: { className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const loadNotifications = useCallback(async (showSpinner = false) => {
    if (!isAuthenticated) return;
    if (showSpinner) setLoading(true);
    try {
      const res = await notificationApi.list(20);
      setItems(res.data);
      const count =
        typeof res.meta?.unreadCount === 'number'
          ? res.meta.unreadCount
          : res.data.filter((n) => !n.isRead).length;
      setUnreadCount(count);
    } catch {
      // Quietly fail background polls
    } finally {
      if (showSpinner) setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isAuthenticated) {
      setItems([]);
      setUnreadCount(0);
      return;
    }
    void loadNotifications(false);
    const interval = setInterval(() => {
      void loadNotifications(false);
    }, 30_000);
    return () => clearInterval(interval);
  }, [isAuthenticated, pathname, loadNotifications]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const handleToggle = () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen) {
      void loadNotifications(true);
    }
  };

  const handleClickItem = async (item: NotificationItem) => {
    if (!item.isRead) {
      try {
        await notificationApi.markRead(item._id);
        setItems((prev) =>
          prev.map((n) => (n._id === item._id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch {
        // Still allow navigation
      }
    }
    if (item.link) {
      setOpen(false);
      router.push(item.link);
    }
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return;
    setMarkingAll(true);
    try {
      await notificationApi.markAllRead();
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read.');
    } catch {
      toast.error('Unable to mark notifications read.');
    } finally {
      setMarkingAll(false);
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div className={cn('relative', className)} ref={containerRef}>
      <button
        type="button"
        onClick={handleToggle}
        aria-label="Open notifications"
        aria-expanded={open}
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-sm border border-white/20 bg-white/5 text-white hover:border-eco-lime hover:bg-white/10 transition-colors cursor-pointer"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-eco-lime px-1 text-[10px] font-extrabold text-forest-deep shadow">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 mt-2.5 w-[340px] max-w-[calc(100vw-2rem)] rounded-[3px] border border-[#d6e5db] bg-white text-ink-body shadow-2xl z-50 overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2 px-4 py-3 bg-[#04331d] text-white">
              <div>
                <p className="text-xs font-extrabold text-white">Notifications</p>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-eco-lime">
                  {unreadCount} unread
                </p>
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  disabled={markingAll}
                  onClick={() => void handleMarkAllRead()}
                  className="inline-flex items-center gap-1 rounded-xs border border-white/20 bg-white/10 px-2.5 py-1 text-[10.5px] font-bold text-white hover:bg-white/20 cursor-pointer disabled:opacity-50"
                >
                  {markingAll ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <CheckCheck className="h-3 w-3 text-eco-lime" />
                  )}
                  <span>Mark all read</span>
                </button>
              )}
            </div>

            <div className="max-h-[380px] overflow-y-auto divide-y divide-[#edf3ef]">
              {loading && items.length === 0 ? (
                <div className="py-10 flex flex-col items-center gap-2 text-xs text-ink-muted">
                  <Loader2 className="h-5 w-5 animate-spin text-forest-mid" />
                  <span>Loading notifications...</span>
                </div>
              ) : items.length === 0 ? (
                <div className="py-10 px-5 text-center space-y-1.5">
                  <Bell className="mx-auto h-6 w-6 text-ink-subtle" />
                  <p className="text-xs font-extrabold text-forest">
                    You&apos;re all caught up
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    Pickup approvals, weight invoices, and payment updates appear
                    here.
                  </p>
                </div>
              ) : (
                items.map((item) => (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => void handleClickItem(item)}
                    className={cn(
                      'w-full text-left px-4 py-3 flex items-start gap-3 transition-colors cursor-pointer hover:bg-eco-mist/70',
                      !item.isRead && 'bg-eco-light/30'
                    )}
                  >
                    <NotificationIcon type={item.type} />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-extrabold text-forest leading-snug">
                          {item.title}
                        </p>
                        {!item.isRead && (
                          <span className="mt-1 h-2 w-2 rounded-full bg-eco-lime shrink-0" />
                        )}
                      </div>
                      <p className="text-[11.5px] leading-snug text-ink-muted line-clamp-2">
                        {item.message}
                      </p>
                      <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-subtle pt-0.5">
                        {formatRelativeTime(item.createdAt)}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
