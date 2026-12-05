import React from 'react';
import {
  BarChart3,
  Lightbulb,
  Search,
  Settings,
  X,
} from 'lucide-react';
import { NavSection, WorkspaceSettings } from '../types/advertising';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  settings: WorkspaceSettings;
  openFindingCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  count?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  settings,
  openFindingCount,
  mobileOpen,
  onCloseMobile,
}) => {
  const navItems: NavItem[] = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'search-terms', label: 'Search Term Analysis', icon: Search },
    { id: 'recommendations', label: 'Recommendations', icon: Lightbulb, count: openFindingCount },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const initials = settings.sellerName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const handleNavClick = (section: NavSection) => {
    onSelectSection(section);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0E131D] border-r border-slate-800/80 text-slate-200">
      <div>
        {/* Brand lockup */}
        <div className="flex items-start justify-between px-5 pt-6 pb-6 border-b border-slate-800/70">
          <div>
            <button
              type="button"
              onClick={() => handleNavClick('overview')}
              className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md"
            >
              <span
                className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-600/15 border border-blue-500/30 text-blue-400 shrink-0"
                aria-hidden="true"
              >
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <rect x="2" y="10" width="3" height="6" rx="0.75" fill="currentColor" opacity="0.55" />
                  <rect x="7.5" y="6" width="3" height="10" rx="0.75" fill="currentColor" opacity="0.8" />
                  <rect x="13" y="2" width="3" height="14" rx="0.75" fill="currentColor" />
                </svg>
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap">
                AdsSignal
              </span>
            </button>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Turn Ad Data Into Better Decisions.
            </p>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800/70 transition-colors"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="px-3 py-5 space-y-1" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isActive
                    ? 'bg-blue-500/12 text-blue-400 border border-blue-500/20'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-blue-400' : 'text-slate-500'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span
                    className={`font-mono-tabular text-xs ${
                      isActive ? 'text-blue-300' : 'text-slate-500'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Subtle account / workspace footer */}
      <div className="px-4 py-4 border-t border-slate-800/80">
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-200 font-display"
            aria-hidden="true"
          >
            {initials || 'AS'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-200 truncate">
              {settings.sellerName}
            </p>
            <p className="text-xs text-slate-400 truncate">
              {settings.storeName} · {settings.marketplace}
            </p>
          </div>
        </div>
        <p className="mt-3 text-[11px] text-slate-500 leading-normal">
          Demo workspace · Sample Sponsored Products data
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block w-[252px] shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[268px] max-w-[85vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
