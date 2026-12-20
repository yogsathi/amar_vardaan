'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  FolderTree,
  Image as ImageIcon,
  Users,
  Settings,
  Megaphone,
  Mail,
  ShieldAlert,
  Radio,
  Flame,
  Newspaper,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Bell,
} from 'lucide-react';
import { hasPermission, getRoleLabel, type Permission, type UserRole } from '@/lib/rbac';

interface CurrentUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  twoFactorEnabled: boolean;
}

const NAV_ITEMS: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  permission: Permission;
}[] = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, permission: 'dashboard:view' },
  { href: '/admin/articles', label: 'Articles', icon: FileText, permission: 'articles:read' },
  { href: '/admin/live', label: 'Live Broadcast Studio', icon: Radio, permission: 'settings:manage' },
  { href: '/admin/live-blogs', label: 'Live Blogs', icon: Flame, permission: 'articles:publish' },
  { href: '/admin/epaper', label: 'e-Paper / Newspaper', icon: Newspaper, permission: 'articles:publish' },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree, permission: 'categories:manage' },
  { href: '/admin/media', label: 'Media & Gallery', icon: ImageIcon, permission: 'media:manage' },
  { href: '/admin/ads', label: 'Advertisements', icon: Megaphone, permission: 'ads:manage' },
  { href: '/admin/subscribers', label: 'Audience & Inbox', icon: Mail, permission: 'subscribers:manage' },
  { href: '/admin/users', label: 'Users & 2FA', icon: Users, permission: 'users:manage' },
  { href: '/admin/settings', label: 'Site & Homepage', icon: Settings, permission: 'settings:manage' },
  { href: '/admin/logs', label: 'Activity Logs', icon: ShieldAlert, permission: 'logs:view' },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const cached = sessionStorage.getItem('av_admin_user');
        if (cached) return JSON.parse(cached) as CurrentUser;
      } catch {
        // ignore storage errors
      }
    }
    return null;
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifs, setNotifs] = useState({
    pendingUsers: 0,
    draftArticles: 0,
    unreadContacts: 0,
    total: 0,
  });

  useEffect(() => {
    const fetchNotifs = () => {
      fetch('/api/admin/notifications')
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.success && d.data) {
            setNotifs({
              pendingUsers: Number(d.data.pendingUsers || 0),
              draftArticles: Number(d.data.draftArticles || 0),
              unreadContacts: Number(d.data.unreadContacts || 0),
              total: Number(d.data.total || 0),
            });
          }
        })
        .catch(() => {});
    };

    fetchNotifs();
    const timer = setInterval(fetchNotifs, 30000);
    return () => clearInterval(timer);
  }, [pathname]);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setUser(d.data.user);
          try {
            sessionStorage.setItem('av_admin_user', JSON.stringify(d.data.user));
          } catch {
            // ignore
          }
        } else {
          try {
            sessionStorage.removeItem('av_admin_user');
          } catch {
            // ignore
          }
          router.push('/admin/login');
        }
      })
      .catch(() => router.push('/admin/login'));
  }, [router]);

  const handleLogout = async () => {
    try {
      sessionStorage.removeItem('av_admin_user');
    } catch {
      // ignore
    }
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };

  const visibleNav = user
    ? NAV_ITEMS.filter((item) => hasPermission(user.role, item.permission))
    : NAV_ITEMS;

  return (
    <div className="flex min-h-screen bg-neutral-100">
      {/* Sidebar (Fixed on Desktop) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col transform bg-neutral-950 text-neutral-300 transition-transform lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-neutral-800 px-5">
          <Link href="/admin" className="font-serif text-lg font-black text-white">
            Amar Vardan <span className="text-[#c8102e]">CMS</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="text-neutral-400 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
            const badgeCount =
              item.href === '/admin/users'
                ? notifs.pendingUsers
                : item.href === '/admin/articles'
                ? notifs.draftArticles
                : item.href === '/admin/subscribers'
                ? notifs.unreadContacts
                : 0;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between gap-2 rounded px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#c8102e] text-white'
                    : 'text-neutral-300 hover:bg-neutral-900 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {badgeCount > 0 && (
                  <span
                    className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-black leading-none ${
                      active ? 'bg-white text-[#c8102e]' : 'bg-[#c8102e] text-white'
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-neutral-800 p-4 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-center gap-2 rounded border border-neutral-700 py-2 text-xs font-semibold text-neutral-300 hover:border-white hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Live Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded bg-red-950/70 border border-red-900 py-2 text-xs font-bold text-red-200 hover:bg-[#c8102e] hover:text-white transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0 lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-neutral-200 bg-white px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded border border-neutral-300 p-2 text-neutral-700 lg:hidden"
            aria-label="Open admin sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="hidden lg:block text-sm font-semibold text-neutral-600">
            Editorial &amp; Portal Management
          </div>

          {user && (
            <div className="flex items-center gap-4">
              {/* Notification Bell with Live Red Counter */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((v) => !v)}
                  aria-label="Admin Notifications"
                  className="relative rounded-full border border-neutral-300 p-2 text-neutral-700 hover:border-[#c8102e] hover:text-[#c8102e]"
                >
                  <Bell className="h-4 w-4" />
                  {notifs.total > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c8102e] px-1 text-[10px] font-black text-white shadow">
                      {notifs.total}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-72 rounded-lg border border-neutral-200 bg-white p-3 shadow-xl z-50 space-y-2">
                    <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
                      <span className="text-xs font-extrabold uppercase text-neutral-900">
                        Notifications ({notifs.total})
                      </span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-neutral-400 hover:text-neutral-700"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <Link
                      href="/admin/users"
                      onClick={() => setNotifOpen(false)}
                      className="flex items-center justify-between rounded p-2 text-xs hover:bg-neutral-50"
                    >
                      <span className="font-semibold text-neutral-800">Pending User Approvals</span>
                      <span className="rounded-full bg-[#c8102e] px-2 py-0.5 text-[10px] font-black text-white">
                        {notifs.pendingUsers}
                      </span>
                    </Link>
                    <Link
                      href="/admin/articles"
                      onClick={() => setNotifOpen(false)}
                      className="flex items-center justify-between rounded p-2 text-xs hover:bg-neutral-50"
                    >
                      <span className="font-semibold text-neutral-800">Draft / Pending Articles</span>
                      <span className="rounded-full bg-[#c8102e] px-2 py-0.5 text-[10px] font-black text-white">
                        {notifs.draftArticles}
                      </span>
                    </Link>
                    <Link
                      href="/admin/subscribers"
                      onClick={() => setNotifOpen(false)}
                      className="flex items-center justify-between rounded p-2 text-xs hover:bg-neutral-50"
                    >
                      <span className="font-semibold text-neutral-800">New Contact / Ad Messages</span>
                      <span className="rounded-full bg-[#c8102e] px-2 py-0.5 text-[10px] font-black text-white">
                        {notifs.unreadContacts}
                      </span>
                    </Link>
                  </div>
                )}
              </div>

              <div className="text-right">
                <p className="text-sm font-bold text-neutral-900">{user.name}</p>
                <p className="text-[11px] font-semibold uppercase text-[#c8102e]">
                  {getRoleLabel(user.role)}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:border-[#c8102e] hover:text-[#c8102e]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          )}
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
