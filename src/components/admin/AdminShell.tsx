'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';
import {
  LayoutDashboard,
  Users,
  FileText,
  GraduationCap,
  BookOpen,
  Building2,
  History,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  Menu,
  X,
  Clock,
  type LucideIcon,
} from 'lucide-react';
import LogoutButton from '@/components/LogoutButton';

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  color: string;
}

interface NavSection {
  section: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    section: 'Ringkasan Sistem',
    items: [
      {
        href: '/admin/dashboard',
        label: 'Dashboard Analitik',
        icon: LayoutDashboard,
        color: 'text-blue-400',
      },
    ],
  },
  {
    section: 'Operasional Harian',
    items: [
      {
        href: '/admin/students',
        label: 'Manajemen Mahasiswa',
        icon: Users,
        color: 'text-emerald-400',
      },
      {
        href: '/admin/submissions',
        label: 'Pengajuan & Arsip SKPI',
        icon: FileText,
        color: 'text-amber-400',
      },
    ],
  },
  {
    section: 'Pengaturan Master Data',
    items: [
      {
        href: '/admin/study-programs',
        label: '6 Program Studi',
        icon: GraduationCap,
        color: 'text-purple-400',
      },
      {
        href: '/admin/learning-outcomes',
        label: 'Capaian Pembelajaran (CP)',
        icon: BookOpen,
        color: 'text-cyan-400',
      },
      {
        href: '/admin/institution',
        label: 'Profil & SK Institusi',
        icon: Building2,
        color: 'text-indigo-400',
      },
      {
        href: '/admin/audit-logs',
        label: 'Audit Trail Aktivitas',
        icon: History,
        color: 'text-rose-400',
      },
    ],
  },
];

function getInitials(fullName: string): string {
  return fullName
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function LiveClock() {
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setMounted(true);
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!mounted || !now) {
    return (
      <div className="hidden lg:flex h-9 w-56 items-center gap-2 rounded-xl border border-slate-200/80 bg-white/70 px-3 shadow-sm">
        <span className="h-2 w-2 animate-pulse rounded-full bg-slate-300" />
      </div>
    );
  }

  const date = now.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const time = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <div className="hidden lg:flex animate-fade-in h-9 items-center gap-2 rounded-xl border border-slate-200/80 bg-white/80 px-3 shadow-sm">
      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-50">
        <Clock className="h-3.5 w-3.5 text-blue-600" />
      </span>
      <span className="text-[11px] font-semibold text-slate-600">{date}</span>
      <span className="text-[11px] font-bold tabular-nums text-slate-900">
        {time}
      </span>
      <span className="status-dot bg-emerald-500" />
    </div>
  );
}

interface AdminShellProps {
  admin: { fullName: string; username: string };
  institutionName?: string | null;
  children: ReactNode;
}

export default function AdminShell({
  admin,
  institutionName,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeItem = NAV_SECTIONS.flatMap((s) => s.items).find((item) =>
    isActive(pathname, item.href)
  );
  const activeSection =
    NAV_SECTIONS.find((s) => s.items.some((i) => i.href === activeItem?.href))
      ?.section || 'Portal Admin';

  // Tutup sidebar mobile saat pindah halaman
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Tutup sidebar mobile dengan tombol Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const initials = getInitials(admin.fullName);

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-800 md:flex-row">
      {/* ============ OVERLAY MOBILE ============ */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm animate-fade-in md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ============ SIDEBAR ============ */}
      <aside
        className={clsx(
          'fixed top-0 bottom-0 left-0 z-50 flex w-[264px] flex-col overflow-hidden',
          'bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-slate-300',
          'transition-transform duration-300 ease-out md:sticky md:top-0 md:z-auto md:h-screen md:translate-x-0 md:shadow-none',
          'shadow-2xl md:shadow-none',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Dekorasi latar sidebar */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -top-24 -left-16 h-56 w-56 rounded-full bg-blue-600/25 blur-3xl" />
          <div className="absolute bottom-16 -right-20 h-52 w-52 rounded-full bg-indigo-600/20 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(rgba(148,163,184,0.10)_1px,transparent_1px)] [background-size:18px_18px]" />
        </div>

        {/* Brand */}
        <div className="relative z-10 flex items-center gap-3 border-b border-white/10 px-5 py-5">
          <div className="relative flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-[11px] font-black tracking-tight text-white shadow-lg shadow-blue-600/40 ring-1 ring-white/20">
            SKPI
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-950 animate-glow-pulse" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-extrabold tracking-wide text-white">
              ADMIN PORTAL
            </p>
            <p className="truncate text-[10.5px] font-semibold text-blue-300/90">
              POLITEKNIK PGRI BANTEN
            </p>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="ml-auto rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white md:hidden"
            aria-label="Tutup menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigasi */}
        <nav className="sidebar-scroll relative z-10 flex-1 overflow-y-auto px-3 py-4">
          {NAV_SECTIONS.map((group, groupIdx) => (
            <div key={group.section} className={clsx(groupIdx > 0 && 'mt-5')}>
              <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                {group.section}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = isActive(pathname, item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={clsx(
                        'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold transition-all duration-200',
                        active
                          ? 'bg-gradient-to-r from-blue-600/30 via-blue-600/10 to-transparent text-white ring-1 ring-inset ring-blue-400/25'
                          : 'text-slate-400 hover:translate-x-0.5 hover:bg-white/5 hover:text-white'
                      )}
                    >
                      {active && (
                        <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-blue-400 shadow-[0_0_12px_2px_rgba(96,165,250,0.8)]" />
                      )}
                      <span
                        className={clsx(
                          'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg transition-all duration-200',
                          active
                            ? 'bg-white/10 shadow-sm'
                            : 'bg-white/5 group-hover:bg-white/10'
                        )}
                      >
                        <Icon
                          className={clsx(
                            'h-4 w-4 transition-transform duration-200 group-hover:scale-110',
                            active ? 'text-blue-300' : item.color
                          )}
                        />
                      </span>
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Kartu pengguna */}
        <div className="relative z-10 border-t border-white/10 bg-white/[0.04] px-4 py-4 backdrop-blur">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-xs font-black text-white ring-1 ring-white/20">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-white">
                {admin.fullName}
              </p>
              <p className="truncate font-mono text-[10px] text-slate-400">
                @{admin.username}
              </p>
            </div>
          </div>
          <LogoutButton className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-[11px] font-bold text-rose-300 transition hover:bg-rose-500/20 hover:text-rose-200 active:scale-95" />
        </div>
      </aside>

      {/* ============ KONTEN ============ */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header atas */}
        <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 shadow-sm transition hover:bg-slate-50 active:scale-95 md:hidden"
                aria-label="Buka menu navigasi"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                  <ShieldCheck className="h-3 w-3 text-blue-500" />
                  <span className="hidden sm:inline">Admin Portal</span>
                  <ChevronRight className="hidden h-3 w-3 sm:inline" />
                  <span className="truncate font-bold text-blue-600">
                    {activeItem?.label || activeSection}
                  </span>
                </div>
                <p className="truncate text-[13px] font-extrabold tracking-tight text-slate-900">
                  {institutionName || 'POLITEKNIK PGRI BANTEN'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <LiveClock />
              <Link
                href="/"
                target="_blank"
                className="btn-shine inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-[11px] font-bold text-blue-700 transition hover:border-blue-300 hover:bg-blue-100 active:scale-95"
              >
                <span className="relative z-10">Landing Page</span>
                <ExternalLink className="relative z-10 h-3.5 w-3.5" />
              </Link>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-[11px] font-black text-white shadow-md shadow-blue-600/30 ring-1 ring-white md:hidden">
                {initials}
              </div>
            </div>
          </div>
        </header>

        {/* Main */}
        <main className="relative w-full flex-1 bg-gradient-to-b from-slate-50 via-slate-100 to-slate-100">
          <div className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
            <div key={pathname} className="animate-fade-up">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
