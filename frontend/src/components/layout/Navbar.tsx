'use client';

import Link from 'next/link';
import { Menu } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { GlobalSearch } from '@/components/layout/GlobalSearch';
import { roleAccent } from '@/lib/roles';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';

export function Navbar() {
  const { user } = useAuthStore();
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-gray-200 bg-surface-card px-4 shadow-sm lg:px-6">
      <button
        className="flex h-11 w-11 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 lg:hidden"
        onClick={toggleSidebar}
        aria-label="Abrir menú"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="hidden flex-1 justify-center px-6 lg:flex">
        <GlobalSearch />
      </div>

      <div className="flex items-center gap-4 lg:ml-0">
        <Link href="/dashboard/profile" className="flex items-center gap-2.5 rounded-lg px-2 py-1 hover:bg-gray-50">
          <Avatar name={user?.name ?? '?'} photoUrl={user?.profile_photo_url} role={user?.role} size="sm" />
          <div className="text-right">
            <p className="text-sm font-medium text-gray-800">{user?.name}</p>
            <span className={`inline-block rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${roleAccent(user?.role).badgeClass}`}>
              {user?.role_label}
            </span>
          </div>
        </Link>
      </div>
    </header>
  );
}
