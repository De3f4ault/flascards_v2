'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/lib/stores/auth.store';

interface NavItem {
  name: string;
  href: string;
}

const navItems: NavItem[] = [
  { name: 'Dashboard', href: '/dashboard' },
  { name: 'Decks', href: '/dashboard/decks' },
  { name: 'Documents', href: '/dashboard/documents' },
  { name: 'AI Chat', href: '/dashboard/chat' },
  { name: 'Study', href: '/dashboard/study' },
  { name: 'Multiple Choice', href: '/dashboard/mc' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);

  return (
    <aside className="fixed top-0 left-0 h-screen w-64 bg-slate-800 border-r border-slate-700 z-40">
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between h-16 px-4 border-b border-slate-700">
          <Link href="/dashboard" className="flex items-center gap-3">
            <span className="text-lg font-bold text-white">FlashFlow</span>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
            
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded text-sm
                  ${isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-700'
                  }
                `}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-700 p-4">
          <Link
            href="/dashboard/profile"
            className="flex items-center gap-3 hover:bg-slate-700 rounded p-2"
          >
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-semibold text-sm">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {user?.username || 'User'}
              </p>
              <p className="text-xs text-slate-400 truncate">
                {user?.email || 'user@example.com'}
              </p>
            </div>
          </Link>
        </div>
      </div>
    </aside>
  );
}