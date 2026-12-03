import React from 'react';
import { CHECKLIST_OVERVIEW } from '../constants/requirements.ts';

export const RequirementsSection: React.FC = () => {
  return (
    <section id="persyaratan" className="py-6">
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 sm:px-8 py-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Daftar Kelengkapan Persyaratan
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Siapkan seluruh dokumen berikut sebelum memulai pengisian formulir pendaftaran.
            </p>
          </div>
          <div className="text-xs font-mono text-slate-600 tabular-nums whitespace-nowrap shrink-0">
            PDF / JPG / PNG · Maks. 2 MB per file
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:gap-px bg-slate-200">
          {CHECKLIST_OVERVIEW.map((item) => (
            <div
              key={item.number}
              className="bg-white p-5 sm:p-6 flex flex-col justify-between gap-2"
            >
              <div>
                <div className="font-mono text-xs font-medium text-[#1E3A8A] tabular-nums mb-1.5">
                  {item.number}.
                </div>
                <h3 className="text-sm font-bold text-slate-900 leading-snug">{item.title}</h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{item.summary}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
