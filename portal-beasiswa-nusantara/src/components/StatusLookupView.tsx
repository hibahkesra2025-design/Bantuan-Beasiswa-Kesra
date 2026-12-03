import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileCheck2,
  Loader2,
  Search,
  XCircle,
} from 'lucide-react';
import { REQUIRED_DOCS } from '../constants/requirements.ts';
import type {
  ApplicationStatus,
  ScholarshipApplication,
  StatusLookupResponse,
} from '../types.ts';

interface StatusLookupViewProps {
  initialQuery?: string;
  recentRegNumber?: string | null;
}

function StatusBadge({ status }: { status: ApplicationStatus }) {
  if (status === 'Lolos Verifikasi') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
        <CheckCircle2 className="w-4 h-4" />
        <span>{status}</span>
      </span>
    );
  }
  if (status === 'Ditolak') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-700">
        <XCircle className="w-4 h-4" />
        <span>{status}</span>
      </span>
    );
  }
  if (status === 'Perlu Perbaikan') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700">
        <AlertCircle className="w-4 h-4" />
        <span>{status}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A8A]">
      <Clock className="w-4 h-4" />
      <span>{status}</span>
    </span>
  );
}

export const StatusLookupView: React.FC<StatusLookupViewProps> = ({
  initialQuery = '',
  recentRegNumber,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [isSearching, setIsSearching] = useState(false);
  const [notFoundMsg, setNotFoundMsg] = useState<string | null>(null);
  const [result, setResult] = useState<ScholarshipApplication | null>(null);

  const performSearch = async (searchText: string) => {
    const trimmed = searchText.trim();
    if (!trimmed) return;

    setIsSearching(true);
    setNotFoundMsg(null);
    setResult(null);

    try {
      const res = await fetch(`/api/applications/status?q=${encodeURIComponent(trimmed)}`);
      const data = (await res.json()) as StatusLookupResponse;
      if (!data.found || !data.application) {
        setNotFoundMsg(
          data.message ||
            'Data pendaftaran tidak ditemukan. Pastikan Nomor Registrasi atau NIM sudah sesuai.'
        );
      } else {
        setResult(data.application);
      }
    } catch {
      setNotFoundMsg('Gagal menghubungi server. Silakan coba beberapa saat lagi.');
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      performSearch(initialQuery);
    }
  }, [initialQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(query);
  };

  return (
    <section className="py-8 sm:py-12 pb-16 max-w-3xl mx-auto">
      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="border-b border-slate-200 pb-5 mb-6">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Cek Status Pendaftaran Beasiswa
          </h1>
          <p className="text-sm text-slate-600 mt-1.5">
            Masukkan Nomor Registrasi (contoh: <span className="font-mono">BEA-2026-0001</span>)
            atau NIM untuk memantau progres verifikasi berkas Anda.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Masukkan No. Registrasi atau NIM"
              className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:border-[#1E3A8A]"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching || !query.trim()}
            className="px-6 py-2.5 min-h-[44px] bg-[#1E3A8A] hover:bg-[#172554] disabled:bg-slate-400 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isSearching ? 'Mencari...' : 'Cari Data'}
          </button>
        </form>

        {recentRegNumber && (
          <div className="mt-3 flex items-center gap-2 text-xs text-slate-600">
            <span>Pendaftaran terakhir di perangkat ini:</span>
            <button
              type="button"
              onClick={() => {
                setQuery(recentRegNumber);
                performSearch(recentRegNumber);
              }}
              className="font-mono font-semibold text-[#1E3A8A] hover:underline cursor-pointer tabular-nums"
            >
              {recentRegNumber}
            </button>
          </div>
        )}

        {isSearching && (
          <div className="mt-8 py-10 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-[#1E3A8A]" />
            <span>Memeriksa data registrasi...</span>
          </div>
        )}

        {notFoundMsg && !isSearching && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3 text-sm text-red-900">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <span>{notFoundMsg}</span>
          </div>
        )}

        {result && !isSearching && (
          <div className="mt-8 border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs text-slate-500">Nomor Registrasi</div>
                <div className="font-mono text-lg font-bold text-[#1E3A8A] tabular-nums">
                  {result.regNumber}
                </div>
              </div>
              <StatusBadge status={result.status} />
            </div>

            {result.reviewerNote && (
              <div className="px-6 py-4 bg-amber-50/70 border-b border-slate-200 text-sm text-slate-800">
                <div className="text-xs font-semibold text-amber-900 mb-1">Catatan Verifikator</div>
                <p>{result.reviewerNote}</p>
              </div>
            )}

            <dl className="divide-y divide-slate-200 text-sm">
              <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-slate-500">Nama Lengkap</dt>
                <dd className="sm:col-span-2 font-semibold text-slate-900">{result.nama}</dd>
              </div>
              <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-slate-500">NIM / Program Studi</dt>
                <dd className="sm:col-span-2 text-slate-900">
                  <span className="font-mono font-semibold tabular-nums">{result.nim}</span> ·{' '}
                  {result.prodi}
                </dd>
              </div>
              <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-slate-500">Semester / IPK</dt>
                <dd className="sm:col-span-2 font-mono tabular-nums text-slate-900">
                  Semester {result.semester} · IPK {result.ipk}
                </dd>
              </div>
              <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-slate-500">No. Telepon / WA</dt>
                <dd className="sm:col-span-2 font-mono tabular-nums text-slate-900">
                  {result.telepon}
                </dd>
              </div>
              <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-slate-500">Rekening Pencairan</dt>
                <dd className="sm:col-span-2 font-mono tabular-nums text-slate-900">
                  {result.bank} — {result.noRekening}
                </dd>
              </div>
              <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                <dt className="text-slate-500">Waktu Pendaftaran</dt>
                <dd className="sm:col-span-2 font-mono tabular-nums text-slate-700">
                  {result.timestamp}
                </dd>
              </div>
            </dl>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200">
              <div className="text-xs font-semibold text-slate-700 mb-3">
                Kelengkapan 7 Berkas Terunggah
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {REQUIRED_DOCS.map((doc) => {
                  const meta = result.docs?.[doc.key];
                  return (
                    <div
                      key={doc.key}
                      className="flex items-center justify-between gap-2 text-xs text-slate-700 bg-white border border-slate-200 rounded-lg px-3 py-2"
                    >
                      <span className="truncate font-medium">
                        {doc.index}. {doc.shortTitle}
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 shrink-0 font-medium">
                        <FileCheck2 className="w-3.5 h-3.5" />
                        <span>{meta ? 'Tersimpan' : '-'}</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
