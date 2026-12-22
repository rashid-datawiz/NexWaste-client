'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ClipboardList,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  UserCircle2,
  X,
} from 'lucide-react';
import { NexWasteLogo } from '@/components/brand/nexwaste-logo';
import { NotificationsDropdown } from '@/components/layout/notifications-dropdown';
import { cn } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';

const CUSTOMER_NAV = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/dashboard/request-pickup', label: 'Request Pickup', icon: PlusCircle, exact: false },
  { href: '/dashboard/requests', label: 'My Requests', icon: ClipboardList, exact: false },
  { href: '/dashboard/payments', label: 'Payment History', icon: CreditCard, exact: false },
  { href: '/dashboard/profile', label: 'My Profile', icon: UserCircle2, exact: false },
] as const;

export function CustomerShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeItem =
    CUSTOMER_NAV.find((item) =>
      item.exact ? pathname === item.href : pathname.startsWith(item.href)
    ) ?? CUSTOMER_NAV[0];

  const handleSignOut = async () => {
    await logout();
    router.replace('/login');
  };

  const renderSidebarBody = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col bg-[#04331d] text-white">
      <div className="flex h-[74px] items-center justify-between px-5 border-b border-white/10">
        <NexWasteLogo
          size="sm"
          variant="dark"
          showTagline={true}
          href="/dashboard"
        />
        {onNavigate && (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={onNavigate}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xs text-white/75 hover:bg-white/10 hover:text-white cursor-pointer lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="px-4 pt-6 pb-2">
        <p className="px-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-eco-lime/80">
          Customer Portal
        </p>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2 overflow-y-auto">
        {CUSTOMER_NAV.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                'group flex items-center gap-3 rounded-[3px] px-3.5 py-2.5 text-[13px] font-bold transition-all',
                isActive
                  ? 'bg-eco-lime text-forest-deep shadow-sm'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
              )}
            >
              <Icon
                className={cn(
                  'h-4 w-4 shrink-0',
                  isActive
                    ? 'text-forest-deep'
                    : 'text-eco-lime/80 group-hover:text-eco-lime'
                )}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-2.5">
        <Link
          href="/"
          className="flex items-center justify-between rounded-[3px] border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-white/85 hover:bg-white/10 hover:text-white transition-colors"
        >
          <span>View Public Site</span>
          <ExternalLink className="h-3.5 w-3.5 text-eco-lime" />
        </Link>

        <div className="flex items-center gap-3 rounded-[3px] bg-white/5 px-3 py-2.5">
          {user?.image ? (
            <img
              src={user.image}
              alt={user.name}
              className="h-9 w-9 rounded-full object-cover border border-eco-lime/50 shrink-0"
            />
          ) : (
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-eco-lime text-xs font-extrabold text-forest-deep">
              {(user?.name ?? 'CU').slice(0, 2).toUpperCase()}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-extrabold text-white">
              {user?.name ?? 'Customer'}
            </p>
            <p className="truncate text-[10.5px] font-semibold uppercase tracking-[0.12em] text-eco-lime">
              {user?.role ?? 'CUSTOMER'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="flex w-full items-center justify-center gap-2 rounded-[3px] border border-white/15 px-3.5 py-2 text-xs font-bold text-white/80 hover:border-red-400/60 hover:bg-red-500/15 hover:text-red-200 transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-eco-mist">
      <aside className="hidden lg:block lg:w-[272px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-[#0f4b2f]">
        {renderSidebarBody()}
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#032b18]/70 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.22 }}
              className="relative z-10 h-full w-[280px] max-w-[85vw] shadow-2xl"
            >
              {renderSidebarBody(() => setMobileOpen(false))}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-[74px] flex items-center justify-between gap-4 px-4 sm:px-7 bg-[#04331d]/95 backdrop-blur-xl border-b border-white/10 text-white">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xs border border-white/15 bg-white/5 text-white hover:bg-white/10 lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-eco-lime">
                Customer Workspace
              </p>
              <h1 className="truncate text-base sm:text-lg font-extrabold tracking-[-0.02em] text-white">
                {activeItem.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <NotificationsDropdown />
            <Link
              href="/dashboard/request-pickup"
              className="nw-btn-green !min-h-[38px] !px-3.5 !py-1.5 !text-xs shrink-0"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Request Pickup</span>
              <span className="sm:hidden">New</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1380px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
