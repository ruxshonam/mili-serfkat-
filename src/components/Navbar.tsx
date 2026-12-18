import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppView, User } from '../types';

interface NavbarProps {
  currentView: AppView;
  user: User | null;
  onNavigate: (view: AppView) => void;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  user,
  onNavigate,
  onOpenAuth,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; view: AppView; matchTypes: AppView['type'][] }[] = [
    { label: 'Bosh sahifa', view: { type: 'home' }, matchTypes: ['home'] },
    { label: 'Fanlar', view: { type: 'subjects' }, matchTypes: ['subjects', 'subject-detail', 'exam', 'essay', 'speaking', 'results'] },
    { label: 'Milliy sertifikat', view: { type: 'certificates' }, matchTypes: ['certificates'] },
    { label: 'Reyting', view: { type: 'leaderboard' }, matchTypes: ['leaderboard'] },
    { label: 'Jonli panel', view: { type: 'monitoring' }, matchTypes: ['monitoring'] },
  ];

  const handleNav = (view: AppView) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav({ type: 'home' })}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-lg py-1 cursor-pointer"
        >
          <svg
            width="32"
            height="32"
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <path d="M18 3L32 10.5V25.5L18 33L4 25.5V10.5L18 3Z" fill="#0B1F3A" />
            <path d="M18 3L32 10.5L18 18L4 10.5L18 3Z" fill="#1D4ED8" />
            <path d="M18 18L32 10.5V25.5L18 33V18Z" fill="#0284C7" />
            <path d="M12.5 19.5L16.5 23.5L24.5 14.5" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="font-display text-lg font-extrabold tracking-tight text-[#0B1F3A] whitespace-nowrap shrink-0">
            MILLIY TEST PRO
          </span>
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          {navItems.map((item) => {
            const isActive = item.matchTypes.includes(currentView.type);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-blue-700 border-blue-700 font-semibold'
                    : 'text-slate-600 border-transparent hover:text-[#0B1F3A] hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => handleNav({ type: 'profile' })}
              className={`hidden sm:inline-flex items-center gap-2.5 px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                currentView.type === 'profile'
                  ? 'bg-blue-700 text-white'
                  : 'bg-[#0B1F3A] text-white hover:bg-blue-800'
              }`}
            >
              <img
                src={user.avatarUrl}
                alt={user.firstName}
                referrerPolicy="no-referrer"
                className="w-5 h-5 rounded object-cover bg-blue-600"
              />
              <span className="max-w-[140px] truncate">{user.firstName}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="hidden sm:inline-flex items-center px-5 py-2 rounded-lg text-sm font-semibold bg-blue-700 text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Kirish
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Menyuni ochish"
            className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const isActive = item.matchTypes.includes(currentView.type);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium min-h-[44px] ${
                  isActive ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleNav({ type: 'admin' })}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium min-h-[44px] ${
              currentView.type === 'admin' ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            Admin panel
          </button>
          <div className="pt-2 border-t border-slate-100">
            {user ? (
              <button
                type="button"
                onClick={() => handleNav({ type: 'profile' })}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold bg-[#0B1F3A] text-white min-h-[44px]"
              >
                Shaxsiy kabinet · {user.firstName} {user.lastName}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAuth();
                }}
                className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-semibold bg-blue-700 text-white min-h-[44px]"
              >
                Kirish / Ro‘yxatdan o‘tish
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
