import React from 'react';

export type ActiveView = 'pendaftaran' | 'status' | 'verifikasi';

interface TopBarProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView, scrollToId?: string) => void;
}

export const TopBar: React.FC<TopBarProps> = ({ activeView, onNavigate }) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200 print:hidden">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('pendaftaran')}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] rounded-md px-1 -ml-1 cursor-pointer"
        >
          Portal Beasiswa
        </button>

        {/* Zone 2: 4 concise single-line text navigation links */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => onNavigate('pendaftaran', 'hero')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] ${
              activeView === 'pendaftaran'
                ? 'border-[#1E3A8A] text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            Pendaftaran
          </button>
          <button
            type="button"
            onClick={() => onNavigate('pendaftaran', 'persyaratan')}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
          >
            Persyaratan
          </button>
          <button
            type="button"
            onClick={() => onNavigate('status')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] ${
              activeView === 'status'
                ? 'border-[#1E3A8A] text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            Cek Status
          </button>
          <button
            type="button"
            onClick={() => onNavigate('verifikasi')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] ${
              activeView === 'verifikasi'
                ? 'border-[#1E3A8A] text-slate-900 font-semibold'
                : 'border-transparent hover:text-slate-900 hover:border-slate-300'
            }`}
          >
            Verifikasi
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          {activeView === 'pendaftaran' ? (
            <button
              type="button"
              onClick={() => onNavigate('status')}
              className="px-4 py-2 min-h-[40px] text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#172554] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2"
            >
              Cek Status
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('pendaftaran', 'formulir')}
              className="px-4 py-2 min-h-[40px] text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#172554] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2"
            >
              Daftar Beasiswa
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile navigation row keeping aggregate height <= 15% */}
      <div className="md:hidden border-t border-slate-100 px-4 py-1.5 flex items-center justify-between gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => onNavigate('pendaftaran', 'hero')}
          className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
            activeView === 'pendaftaran' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600'
          }`}
        >
          Pendaftaran
        </button>
        <button
          type="button"
          onClick={() => onNavigate('pendaftaran', 'persyaratan')}
          className="px-2.5 py-1 text-xs font-medium rounded-md text-slate-600 whitespace-nowrap shrink-0"
        >
          Persyaratan
        </button>
        <button
          type="button"
          onClick={() => onNavigate('status')}
          className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
            activeView === 'status' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600'
          }`}
        >
          Cek Status
        </button>
        <button
          type="button"
          onClick={() => onNavigate('verifikasi')}
          className={`px-2.5 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
            activeView === 'verifikasi' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-600'
          }`}
        >
          Verifikasi
        </button>
      </div>
    </header>
  );
};
