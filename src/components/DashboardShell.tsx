import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, Menu, X, type LucideIcon } from 'lucide-react';
import { EDITORIAL_ASSETS } from '../constants/assets.ts';
import type { UserProfile } from '../types/domain.ts';

export interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
}

interface DashboardShellProps {
  areaLabel: string;
  items: NavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  profile: UserProfile;
  onLogout: () => Promise<void>;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

export function DashboardShell({
  areaLabel,
  items,
  activeId,
  onSelect,
  profile,
  onLogout,
  headerAction,
  children,
}: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const activeItem = items.find((i) => i.id === activeId) || items[0];

  const renderNavContent = () => (
    <div className="flex flex-col h-full">
      <div className="h-14 px-5 flex items-center justify-between border-b border-neutral-200">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 font-serif text-xl font-semibold text-neutral-900 tracking-tight whitespace-nowrap"
        >
          <img
            src={EDITORIAL_ASSETS.brandLogo}
            alt="JIGSA TECH logo"
            className="w-7 h-7 object-contain mix-blend-multiply shrink-0"
          />
          <span>JIGSA TECH</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 text-neutral-500 hover:text-neutral-900"
          aria-label="Tutup menu"
        >
          <X className="w-5 h-5" strokeWidth={1.5} />
        </button>
      </div>

      <div className="px-4 pt-4 pb-2">
        <p className="px-2 text-[11px] font-medium text-neutral-500">{areaLabel}</p>
      </div>

      <nav className="flex-1 px-3 py-1 space-y-0.5 overflow-y-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-md transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-neutral-900 text-white font-medium'
                  : 'text-neutral-600 hover:bg-neutral-200/60 hover:text-neutral-900'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-neutral-200 space-y-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-neutral-900 truncate">{profile.fullName}</p>
          <p className="text-xs text-neutral-500 truncate">{profile.email}</p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-neutral-700 bg-white border border-neutral-200 rounded-md hover:border-neutral-400 hover:text-neutral-900 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-neutral-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[252px] shrink-0 bg-[#F9FAFB] border-r border-neutral-200 sticky top-0 h-screen">
        {renderNavContent()}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-[264px] max-w-[85vw] bg-[#F9FAFB] h-full shadow-lg z-10">
            {renderNavContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-neutral-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 text-neutral-600 hover:text-neutral-900"
              aria-label="Buka navigasi"
            >
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-neutral-500 hidden sm:inline">{areaLabel}</span>
              <span className="text-neutral-300 hidden sm:inline">/</span>
              <span className="font-medium text-neutral-900 truncate">
                {activeItem?.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">{headerAction}</div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1200px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
