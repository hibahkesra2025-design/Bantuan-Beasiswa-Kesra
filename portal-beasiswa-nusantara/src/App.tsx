import { useEffect, useState } from 'react';
import { HeroSection } from './components/HeroSection.tsx';
import { RegistrationForm } from './components/RegistrationForm.tsx';
import { RequirementsSection } from './components/RequirementsSection.tsx';
import { StatusLookupView } from './components/StatusLookupView.tsx';
import { type ActiveView, TopBar } from './components/TopBar.tsx';
import { VerificationConsole } from './components/VerificationConsole.tsx';

const RECENT_REG_STORAGE_KEY = 'portal_beasiswa_recent_reg';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('pendaftaran');
  const [statusPrefillQuery, setStatusPrefillQuery] = useState('');
  const [recentRegNumber, setRecentRegNumber] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(RECENT_REG_STORAGE_KEY);
      if (saved) setRecentRegNumber(saved);
    } catch {
      // Ignore storage access failures
    }
  }, []);

  const scrollToElement = (id: string) => {
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleNavigate = (view: ActiveView, scrollToId?: string) => {
    setActiveView(view);
    if (scrollToId) {
      scrollToElement(scrollToId);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmittedSuccess = (regNumber: string) => {
    setRecentRegNumber(regNumber);
    try {
      localStorage.setItem(RECENT_REG_STORAGE_KEY, regNumber);
    } catch {
      // Ignore storage failures
    }
  };

  const handleGoToStatusWithReg = (regNumber: string) => {
    setStatusPrefillQuery(regNumber);
    setActiveView('status');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <TopBar activeView={activeView} onNavigate={handleNavigate} />

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6">
        {activeView === 'pendaftaran' && (
          <>
            <HeroSection
              onStartForm={() => scrollToElement('formulir')}
              onViewRequirements={() => scrollToElement('persyaratan')}
            />
            <RequirementsSection />
            <RegistrationForm
              onSubmittedSuccess={handleSubmittedSuccess}
              onGoToStatus={handleGoToStatusWithReg}
            />
          </>
        )}

        {activeView === 'status' && (
          <StatusLookupView
            initialQuery={statusPrefillQuery}
            recentRegNumber={recentRegNumber}
          />
        )}

        {activeView === 'verifikasi' && (
          <VerificationConsole
            onGoToRegister={() => handleNavigate('pendaftaran', 'formulir')}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white print:hidden">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div>Portal Beasiswa Nusantara · Sistem Informasi Pendaftaran Bantuan Beasiswa</div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => handleNavigate('pendaftaran', 'persyaratan')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Persyaratan
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('status')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Cek Status
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('verifikasi')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Panel Verifikasi
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
