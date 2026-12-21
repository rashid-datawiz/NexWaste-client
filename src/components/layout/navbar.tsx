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
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
        // Silent background check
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
    <header
      className={cn(
        'sticky top-0 z-50 h-20 bg-[#04331d]/95 backdrop-blur-xl border-b border-white/10 transition-shadow duration-300',
        scrolled && 'shadow-[0_10px_32px_rgba(3,28,16,0.34)]'
      )}
    >
      <div className="nw-container flex h-full items-center justify-between gap-6">
        {/* Persistent Dark-Surface Brand Mark */}
        <NexWasteLogo size="md" variant="dark" />

        {/* Desktop Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-8 ml-auto mr-5"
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
                  'group relative py-1.5 text-[13px] font-bold tracking-[-0.01em] transition-colors duration-200',
                  isActive ? 'text-white' : 'text-white/80 hover:text-white'
                )}
              >
                {item.label}
                <span
                  className={cn(
                    'absolute left-0 -bottom-0.5 h-[2px] bg-eco-lime transition-all duration-300',
                    isActive ? 'w-full' : 'w-0 group-hover:w-full'
                  )}
                />
              </Link>
            );
          })}

          {isAuthenticated && user && (
            <Link
              href={dashboardHref}
              className="group relative py-1.5 text-[13px] font-bold text-eco-light hover:text-white inline-flex items-center gap-1.5 transition-colors duration-200"
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-eco-lime" />
              <span>Dashboard</span>
              <span
                className={cn(
                  'absolute left-0 -bottom-0.5 h-[2px] bg-eco-lime transition-all duration-300',
                  pathname.startsWith('/dashboard') ||
                    pathname.startsWith('/operator') ||
                    pathname.startsWith('/admin')
                    ? 'w-full'
                    : 'w-0 group-hover:w-full'
                )}
              />
            </Link>
          )}
        </nav>

        {/* Desktop Auth Controls */}
        <div className="hidden lg:flex items-center gap-3">
          {isLoading ? (
            <div className="h-10 w-36 rounded-sm bg-white/10 animate-pulse" />
          ) : isAuthenticated && user ? (
            <div className="flex items-center gap-2.5">
              <Link
                href={dashboardHref}
                aria-label="Notifications"
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-sm border border-white/20 bg-white/5 text-white hover:border-eco-lime hover:bg-white/10 transition-colors"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-eco-lime px-1 text-[10px] font-extrabold text-forest-deep">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>

              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2.5 rounded-sm border border-white/20 bg-white/5 px-3 py-1.5 text-left hover:border-eco-lime hover:bg-white/10 transition-colors cursor-pointer"
                >
                  {user.image ? (
                    <Image
                      src={user.image}
                      alt={user.name}
                      width={28}
                      height={28}
                      className="h-7 w-7 rounded-full object-cover border border-eco-lime"
                    />
                  ) : (
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-eco-light text-[11px] font-extrabold text-forest">
                      {initials}
                    </span>
                  )}
                  <span className="flex flex-col leading-tight max-w-[132px]">
                    <span className="truncate text-xs font-bold text-white">
                      {user.name}
                    </span>
                    <span className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-eco-lime">
                      {user.role}
                    </span>
                  </span>
                  <ChevronDown
                    className={cn(
                      'h-3.5 w-3.5 text-white/70 transition-transform duration-200',
                      dropdownOpen && 'rotate-180 text-eco-lime'
                    )}
                  />
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.98 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2 w-56 rounded-sm border border-white/15 bg-[#04331d]/98 p-1.5 shadow-2xl backdrop-blur-xl z-50"
                    >
                      <div className="px-3 py-2.5 border-b border-white/10">
                        <p className="truncate text-xs font-extrabold text-white">
                          {user.name}
                        </p>
                        <p className="truncate text-[11px] text-white/65">
                          {user.email}
                        </p>
                      </div>

                      <div className="py-1">
                        <Link
                          href={dashboardHref}
                          className="flex items-center gap-2.5 rounded-sm px-3 py-2 text-xs font-bold text-white/85 hover:bg-white/10 hover:text-eco-lime transition-colors"
                        >
                          <LayoutDashboard className="h-3.5 w-3.5 text-eco-lime" />
                          <span>Dashboard</span>
                        </Link>
                        <Link
                          href={profileHref}
                          className="flex items-center gap-2.5 rounded-sm px-3 py-2 text-xs font-bold text-white/85 hover:bg-white/10 hover:text-eco-lime transition-colors"
                        >
                          <UserIcon className="h-3.5 w-3.5 text-eco-light" />
                          <span>Profile</span>
                        </Link>
                      </div>

                      <div className="pt-1 border-t border-white/10">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 rounded-sm px-3 py-2 text-xs font-bold text-[#ff9b94] hover:bg-red-500/15 transition-colors cursor-pointer"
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
                className="inline-flex min-h-[42px] items-center justify-center rounded-sm border border-white/25 bg-white/5 px-4 py-2 text-xs font-bold text-white hover:border-eco-lime hover:bg-white/10 transition-all"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="nw-btn-green !min-h-[42px] !px-5 !py-2 !text-xs"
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
          aria-label="Toggle navigation"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-sm border border-white/25 bg-white/5 text-white hover:border-eco-lime transition-colors cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Consistent Dark Glass Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="lg:hidden border-b border-white/15 bg-[#04331d]/98 backdrop-blur-xl px-5 py-5 shadow-2xl"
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
                      'rounded-sm px-3 py-2.5 text-sm font-bold transition-colors',
                      isActive
                        ? 'bg-eco-lime/20 text-eco-light border-l-2 border-eco-lime'
                        : 'text-white/85 hover:bg-white/10 hover:text-white'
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
                    className="flex items-center gap-2 rounded-sm px-3 py-2.5 text-sm font-bold text-eco-light hover:bg-white/10"
                  >
                    <LayoutDashboard className="h-4 w-4 text-eco-lime" />
                    <span>Dashboard ({user.role})</span>
                  </Link>
                  <Link
                    href={profileHref}
                    className="flex items-center gap-2 rounded-sm px-3 py-2.5 text-sm font-bold text-white/85 hover:bg-white/10"
                  >
                    <UserIcon className="h-4 w-4 text-eco-light" />
                    <span>Profile</span>
                  </Link>
                </>
              )}
            </nav>

            <div className="mt-4 pt-4 border-t border-white/10">
              {isAuthenticated && user ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-white">
                      {user.name}
                    </p>
                    <p className="truncate text-[11px] text-white/65">
                      {user.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-red-400/30 bg-red-500/15 px-3 py-2 text-xs font-bold text-[#ff9b94]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link href="/login" className="nw-btn-ghost-light !min-h-[44px]">
                    Login
                  </Link>
                  <Link href="/register" className="nw-btn-green !min-h-[44px]">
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
