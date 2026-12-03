import React, { useState } from 'react';
import { ArrowDownRight, Building2 } from 'lucide-react';

interface HeroSectionProps {
  onStartForm: () => void;
  onViewRequirements: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onStartForm,
  onViewRequirements,
}) => {
  const [imageError, setImageError] = useState(false);

  return (
    <section id="hero" className="pt-8 sm:pt-12 pb-8">
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left Copy Column */}
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
                <span>Sistem Informasi Beasiswa</span>
                <span aria-hidden="true">·</span>
                <span>Periode Akademik 2026</span>
                <span aria-hidden="true">·</span>
                <span>Verifikasi Daring</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-slate-900 leading-[1.15] tracking-tight text-balance">
                Pendaftaran Bantuan Beasiswa Mahasiswa
              </h1>

              <p className="text-slate-600 text-base leading-relaxed max-w-[60ch]">
                Lengkapi biodata akademik, nomor WhatsApp aktif, data rekening pribadi, serta unggah
                tujuh dokumen persyaratan wajib untuk memperoleh nomor registrasi dan pemantauan
                verifikasi berkas.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onStartForm}
                className="px-6 py-3 min-h-[44px] bg-[#1E3A8A] hover:bg-[#172554] text-white text-sm font-semibold rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2"
              >
                <span>Isi Formulir Pendaftaran</span>
                <ArrowDownRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onViewRequirements}
                className="px-4 py-3 min-h-[44px] text-sm font-semibold text-slate-700 hover:text-slate-900 border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
              >
                Lihat 8 Persyaratan
              </button>
            </div>
          </div>

          {/* Right Media Column */}
          <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-[360px] bg-slate-100 border-t lg:border-t-0 lg:border-l border-slate-200">
            {!imageError ? (
              <img
                src="/src/assets/images/hero_academic_hall_1796302874176.jpg"
                alt="Ruang perpustakaan kampus dengan pencahayaan alami"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full lg:h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-100 to-slate-200">
                <Building2 className="w-10 h-10 text-slate-400 mb-3" />
                <p className="text-sm font-semibold text-slate-700">Portal Beasiswa Nusantara</p>
                <p className="text-xs text-slate-500 mt-1">Penerimaan Berkas Akademik 2026</p>
              </div>
            )}
          </div>
        </div>

        {/* Full-Width 4-Column Operational Strip below Hero Split */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-slate-200 divide-y lg:divide-y-0 divide-x-0 sm:divide-x divide-slate-200 bg-slate-50/70">
          <div className="px-6 py-4">
            <div className="text-xs text-slate-500">Format Berkas</div>
            <div className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
              PDF · JPG · PNG
            </div>
          </div>
          <div className="px-6 py-4">
            <div className="text-xs text-slate-500">Batas Ukuran</div>
            <div className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
              Maks. 2 MB / Berkas
            </div>
          </div>
          <div className="px-6 py-4">
            <div className="text-xs text-slate-500">Kelengkapan Wajib</div>
            <div className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
              7 Dokumen Unggahan
            </div>
          </div>
          <div className="px-6 py-4">
            <div className="text-xs text-slate-500">Kode Pelacakan</div>
            <div className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
              BEA-2026-XXXX
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
