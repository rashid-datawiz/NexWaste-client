'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  User as UserIcon,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { NexWasteLogo } from '@/components/brand/nexwaste-logo';
import { notificationApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';
import { ROLE_PROFILE_ROUTES, ROLE_REDIRECTS } from '@/types';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Us' },
  { href: '/services', label: 'Services' },
  { href: '/waste-categories', label: 'Categories' },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, isAuthenticated, logout } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      return;
    }
    let mounted = true;
    notificationApi
      .list(5)
      .then((res) => {
        if (mounted && typeof res.meta?.unreadCount === 'number') {
          setUnreadCount(res.meta.unreadCount);
        }
      })
      .catch(() => {
        // Silent background fetch
      });
    return () => {
      mounted = false;
    };
  }, [isAuthenticated, pathname]);

  const dashboardHref = user ? ROLE_REDIRECTS[user.role] : '/dashboard';
  const profileHref = user ? ROLE_PROFILE_ROUTES[user.role] : '/dashboard/profile';

  const handleLogout = async () => {
    setDropdownOpen(false);
    setMobileOpen(false);
    await logout();
    toast.success('Signed out of NexWaste.');
    router.push('/');
  };

  const initials =
    user?.name
      ?.split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'NW';

  return (
    <header className="relative z-30 h-[78px] lg:h-[88px] bg-canvas-header border-b border-line-header">
      <div className="mx-auto flex h-full w-[calc(100%-32px)] sm:w-[calc(100%-64px)] xl:w-[calc(100%-100px)] max-w-[1560px] items-center justify-between gap-6">
        {/* Brand Logo */}
        <NexWasteLogo size="md" />

        {/* Desktop Nav Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-8 ml-auto mr-3"
        >
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'relative py-1.5 text-[12.5px] font-medium tracking-[0.01em] transition-colors duration-200',
                  isActive
                    ? 'text-brand-mintSoft'
                    : 'text-[#c2c7cc] hover:text-brand-green'
                )}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-indicator"
                    className="absolute inset-x-0 -bottom-1 h-[1.5px] bg-brand-green"
                  />
                )}
              </Link>
            );
          })}

          {isAuthenticated && user && (
            <Link
              href={dashboardHref}
              className={cn(
                'relative py-1.5 text-[12.5px] font-medium tracking-[0.01em] transition-colors duration-200 inline-flex items-center gap-1.5',
                pathname.startsWith('/dashboard') ||
                  pathname.startsWith('/operator') ||
                  pathname.startsWith('/admin')
                  ? 'text-brand-mintSoft'
                  : 'text-[#c2c7cc] hover:text-brand-green'
              )}
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-brand-green" />
              Dashboard
            </Link>
          )}
        </nav>

        {/* Desktop Auth Controls */}
        <div className="hidden lg:flex items-center gap-3">
          {isLoading ? (
            <div className="h-10 w-40 rounded-md bg-[#0b1f3a]/70 border border-line animate-pulse" />
          ) : isAuthenticated && user ? (
            <div className="flex items-center gap-2.5">
              {/* Notification Bell Shortcut */}
              <Link
                href={dashboardHref}
                aria-label="Notifications"
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#244369] bg-[#081a34] text-ink-muted hover:border-brand-green hover:text-ink transition-colors"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-brand-greenPrimary px-1 text-[10px] font-semibold text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>

              {/* User Profile Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2.5 rounded-md border border-[#26466d] bg-[#081b36] px-3 py-1.5 text-left hover:border-brand-green/70 transition-colors cursor-pointer"
                >
                  {user.image ? (
                    <Image
                      src={user.image}
                      alt={user.name}
                      width={28}
                      height={28}
                      className="h-7 w-7 rounded-full object-cover border border-brand-green/40"
                    />
                  ) : (
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#0e3528] border border-brand-green/40 text-[11px] font-semibold text-brand-mintSoft">
                      {initials}
                    </span>
                  )}
                  <span className="flex flex-col leading-tight max-w-[130px]">
                    <span className="truncate text-[12px] font-medium text-ink">
                      {user.name}
                    </span>
                    <span className="text-[9px] font-medium uppercase tracking-[1.3px] text-brand-green">
                      {user.role}
                    </span>
                  </span>
                  <ChevronDown
                    className={cn(
                      'h-3.5 w-3.5 text-ink-muted transition-transform duration-200',
                      dropdownOpen && 'rotate-180 text-brand-green'
                    )}
                  />
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2 w-56 rounded-lg border border-[#2b4d77] bg-[#06152dfa] p-1.5 shadow-2xl backdrop-blur-xl z-50"
                    >
                      <div className="px-3 py-2 border-b border-[#193252]">
                        <p className="truncate text-xs font-medium text-ink">
                          {user.name}
                        </p>
                        <p className="truncate text-[11px] text-ink-muted">
                          {user.email}
                        </p>
                      </div>

                      <div className="py-1">
                        <Link
                          href={dashboardHref}
                          className="flex items-center gap-2.5 rounded-md px-3 py-2 text-xs text-ink-body hover:bg-[#0d2444] hover:text-brand-mintSoft transition-colors"
                        >
                          <LayoutDashboard className="h-3.5 w-3.5 text-brand-green" />
                          <span>Dashboard</span>
                        </Link>
                        <Link
                          href={profileHref}
                          className="flex items-center gap-2.5 rounded-md px-3 py-2 text-xs text-ink-body hover:bg-[#0d2444] hover:text-brand-mintSoft transition-colors"
                        >
                          <UserIcon className="h-3.5 w-3.5 text-brand-blueBright" />
                          <span>Profile</span>
                        </Link>
                      </div>

                      <div className="pt-1 border-t border-[#193252]">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-xs text-[#f28b82] hover:bg-[#2a121c] transition-colors cursor-pointer"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          <span>Logout</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-[41px] items-center justify-center rounded-md border border-[#44678d] bg-[#08213c]/40 px-4 py-2 text-[11.5px] font-medium text-[#eef1f4] hover:border-brand-green hover:text-white transition-all"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="nw-btn-green !min-h-[41px] !px-4 !py-2 !text-[11.5px]"
              >
                <span>Register</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          type="button"
          aria-label="Toggle Menu"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-md border border-[#274870] bg-[#081b36] text-ink hover:border-brand-green transition-colors cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="lg:hidden absolute inset-x-0 top-full border-b border-line-header bg-[#06152dfa] backdrop-blur-xl px-5 py-5 shadow-2xl z-40"
          >
            <nav className="flex flex-col space-y-1">
              {NAV_LINKS.map((item) => {
                const isActive =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'rounded-md px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-[#0e3428]/70 text-brand-mintSoft border border-brand-green/30'
                        : 'text-ink-body hover:bg-[#0c2240] hover:text-white'
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}

              {isAuthenticated && user && (
                <>
                  <Link
                    href={dashboardHref}
                    className="flex items-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium text-brand-mintSoft hover:bg-[#0c2240]"
                  >
                    <LayoutDashboard className="h-4 w-4 text-brand-green" />
                    <span>Dashboard ({user.role})</span>
                  </Link>
                  <Link
                    href={profileHref}
                    className="flex items-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium text-ink-body hover:bg-[#0c2240]"
                  >
                    <UserIcon className="h-4 w-4 text-brand-blueBright" />
                    <span>Profile</span>
                  </Link>
                </>
              )}
            </nav>

            <div className="mt-4 pt-4 border-t border-[#183152]">
              {isAuthenticated && user ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-ink">
                      {user.name}
                    </p>
                    <p className="truncate text-[11px] text-ink-muted">
                      {user.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#5a2632] bg-[#241019] px-3 py-2 text-xs font-medium text-[#f28b82]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link href="/login" className="nw-btn-glass !min-h-[42px]">
                    Login
                  </Link>
                  <Link href="/register" className="nw-btn-green !min-h-[42px]">
                    Register
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
