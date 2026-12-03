import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  Inbox,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { APPLICATION_STATUSES, REQUIRED_DOCS } from '../constants/requirements.ts';
import type { ApplicationStatus, DocKey, ScholarshipApplication } from '../types.ts';

interface VerificationConsoleProps {
  onGoToRegister: () => void;
}

function StatusText({ status }: { status: ApplicationStatus }) {
  if (status === 'Lolos Verifikasi') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>{status}</span>
      </span>
    );
  }
  if (status === 'Ditolak') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{status}</span>
      </span>
    );
  }
  if (status === 'Perlu Perbaikan') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{status}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A] whitespace-nowrap">
      <Clock className="w-3.5 h-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  );
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const VerificationConsole: React.FC<VerificationConsoleProps> = ({ onGoToRegister }) => {
  const [applications, setApplications] = useState<ScholarshipApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<'all' | ApplicationStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedApp, setSelectedApp] = useState<ScholarshipApplication | null>(null);
  const [draftStatus, setDraftStatus] = useState<ApplicationStatus>('Menunggu Verifikasi');
  const [draftNote, setDraftNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [previewDocKey, setPreviewDocKey] = useState<DocKey | null>(null);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/applications');
      if (!res.ok) throw new Error('Gagal memuat daftar pendaftar.');
      const data = (await res.json()) as { applications: ScholarshipApplication[] };
      setApplications(data.applications || []);
    } catch {
      setErrorMsg('Tidak dapat memuat data pendaftar dari server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const filteredApplications = applications.filter((app) => {
    if (statusFilter !== 'all' && app.status !== statusFilter) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      app.regNumber.toLowerCase().includes(q) ||
      app.nama.toLowerCase().includes(q) ||
      app.nim.toLowerCase().includes(q) ||
      app.prodi.toLowerCase().includes(q)
    );
  });

  const openDetail = (app: ScholarshipApplication) => {
    setSelectedApp(app);
    setDraftStatus(app.status);
    setDraftNote(app.reviewerNote || '');
    setSaveSuccess(false);
    setPreviewDocKey(null);
  };

  const handleSaveDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;

    setIsSaving(true);
    setSaveSuccess(false);
    try {
      const res = await fetch(
        `/api/applications/${encodeURIComponent(selectedApp.regNumber)}/status`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            status: draftStatus,
            reviewerNote: draftNote,
          }),
        }
      );
      const data = (await res.json()) as {
        success: boolean;
        application?: ScholarshipApplication;
      };
      if (res.ok && data.success && data.application) {
        const updated = data.application;
        setApplications((prev) =>
          prev.map((item) => (item.regNumber === updated.regNumber ? updated : item))
        );
        setSelectedApp(updated);
        setSaveSuccess(true);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'No. Registrasi',
      'Nama Lengkap',
      'NIM',
      'Program Studi',
      'Semester',
      'IPK',
      'No. Telepon/WA',
      'Bank',
      'No. Rekening',
      'Status Verifikasi',
      'Catatan Verifikator',
      'Waktu Daftar',
    ];
    const escapeCell = (val: string) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = filteredApplications.map((a) =>
      [
        a.regNumber,
        a.nama,
        a.nim,
        a.prodi,
        a.semester,
        a.ipk,
        a.telepon,
        a.bank,
        a.noRekening,
        a.status,
        a.reviewerNote,
        a.timestamp,
      ]
        .map(escapeCell)
        .join(',')
    );
    const csv = [headers.map(escapeCell).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Rekap_Pendaftar_Beasiswa_2026.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const counts = {
    total: applications.length,
    pending: applications.filter((a) => a.status === 'Menunggu Verifikasi').length,
    verified: applications.filter((a) => a.status === 'Lolos Verifikasi').length,
    revision: applications.filter((a) => a.status === 'Perlu Perbaikan').length,
  };

  return (
    <section className="py-8 pb-16 space-y-6">
      {/* Header & Summary Strip */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 sm:px-8 py-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Panel Verifikasi Berkas Beasiswa
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Tinjau data mahasiswa, periksa keabsahan 7 dokumen persyaratan, dan tetapkan status
              verifikasi.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredApplications.length === 0}
              className="px-4 py-2 min-h-[40px] border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-700 text-xs sm:text-sm font-semibold rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Unduh CSV</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 sm:divide-x divide-slate-200 bg-slate-50/70">
          <div className="px-6 py-4">
            <div className="text-xs text-slate-500">Total Pendaftar</div>
            <div className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
              {counts.total}
            </div>
          </div>
          <div className="px-6 py-4">
            <div className="text-xs text-slate-500">Menunggu Verifikasi</div>
            <div className="mt-1 font-mono text-xl font-bold text-[#1E3A8A] tabular-nums">
              {counts.pending}
            </div>
          </div>
          <div className="px-6 py-4">
            <div className="text-xs text-slate-500">Lolos Verifikasi</div>
            <div className="mt-1 font-mono text-xl font-bold text-emerald-700 tabular-nums">
              {counts.verified}
            </div>
          </div>
          <div className="px-6 py-4">
            <div className="text-xs text-slate-500">Perlu Perbaikan</div>
            <div className="mt-1 font-mono text-xl font-bold text-amber-700 tabular-nums">
              {counts.revision}
            </div>
          </div>
        </div>
      </div>

      {/* Filters & Data Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Segmented Status Filter */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua
            </button>
            {APPLICATION_STATUSES.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === status
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, NIM, atau No. Reg..."
              className="w-full min-h-[40px] pl-9 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
            />
          </div>
        </div>

        {errorMsg && (
          <div className="p-6 text-sm text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {loading ? (
          <div className="divide-y divide-slate-200">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="px-6 py-3.5 flex items-center justify-between gap-4">
                <div className="h-4 w-28 bg-slate-200 rounded animate-pulse" />
                <div className="h-4 w-44 bg-slate-200 rounded animate-pulse" />
                <div className="h-4 w-24 bg-slate-200 rounded animate-pulse" />
                <div className="h-4 w-32 bg-slate-200 rounded animate-pulse" />
              </div>
            ))}
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="px-6 py-14 text-center max-w-md mx-auto">
            <Inbox className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h2 className="text-base font-bold text-slate-900">
              {applications.length === 0
                ? 'Belum Ada Berkas Pendaftaran Masuk'
                : 'Tidak Ada Data yang Cocok'}
            </h2>
            <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
              {applications.length === 0
                ? 'Daftar pengajuan beasiswa akan muncul secara otomatis di sini setelah mahasiswa mengirimkan formulir dan tujuh berkas persyaratan.'
                : 'Coba ubah filter status atau kata kunci pencarian Anda.'}
            </p>
            {applications.length === 0 && (
              <button
                type="button"
                onClick={onGoToRegister}
                className="mt-5 px-5 py-2.5 min-h-[40px] bg-[#1E3A8A] hover:bg-[#172554] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Buka Formulir Pendaftaran
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 sm:px-6 whitespace-nowrap">No. Registrasi</th>
                  <th className="py-3 px-4 whitespace-nowrap">Mahasiswa</th>
                  <th className="py-3 px-4 whitespace-nowrap">Program Studi</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Semester / IPK</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status Verifikasi</th>
                  <th className="py-3 px-4 sm:px-6 text-right whitespace-nowrap">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredApplications.map((app) => (
                  <tr
                    key={app.regNumber}
                    onClick={() => openDetail(app)}
                    className="hover:bg-slate-50/90 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4 sm:px-6 font-mono text-xs font-semibold text-[#1E3A8A] tabular-nums whitespace-nowrap">
                      {app.regNumber}
                    </td>
                    <td className="py-3 px-4 min-w-[180px]">
                      <div className="font-semibold text-slate-900">{app.nama}</div>
                      <div className="text-xs font-mono text-slate-500 tabular-nums">{app.nim}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-700 max-w-[220px] truncate">{app.prodi}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                      Sem {app.semester} · {app.ipk}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusText status={app.status} />
                    </td>
                    <td className="py-3 px-4 sm:px-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openDetail(app);
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] hover:bg-slate-100 border border-slate-200 rounded-md transition-colors cursor-pointer"
                      >
                        Periksa Berkas
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Verification Detail Drawer / Modal */}
      {selectedApp && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detailDrawerTitle"
        >
          <div className="bg-white w-full max-w-2xl h-full overflow-y-auto border-l border-slate-200 shadow-2xl flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 sticky top-0 bg-white z-10">
              <div>
                <div className="font-mono text-xs font-semibold text-[#1E3A8A] tabular-nums">
                  {selectedApp.regNumber} · {selectedApp.timestamp}
                </div>
                <h2 id="detailDrawerTitle" className="text-lg font-bold text-slate-900">
                  {selectedApp.nama}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                aria-label="Tutup panel"
                className="w-10 h-10 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 flex-1">
              {/* Biodata & Rekening */}
              <div className="border border-slate-200 rounded-lg divide-y divide-slate-200 text-sm">
                <div className="px-4 py-3 grid grid-cols-3 gap-2">
                  <span className="text-slate-500">NIM</span>
                  <span className="col-span-2 font-mono font-semibold tabular-nums text-slate-900">
                    {selectedApp.nim}
                  </span>
                </div>
                <div className="px-4 py-3 grid grid-cols-3 gap-2">
                  <span className="text-slate-500">Program Studi</span>
                  <span className="col-span-2 text-slate-900">{selectedApp.prodi}</span>
                </div>
                <div className="px-4 py-3 grid grid-cols-3 gap-2">
                  <span className="text-slate-500">Semester / IPK</span>
                  <span className="col-span-2 font-mono tabular-nums text-slate-900">
                    Semester {selectedApp.semester} · IPK {selectedApp.ipk}
                  </span>
                </div>
                <div className="px-4 py-3 grid grid-cols-3 gap-2">
                  <span className="text-slate-500">Telepon / WA</span>
                  <span className="col-span-2 font-mono tabular-nums text-slate-900">
                    {selectedApp.telepon}
                  </span>
                </div>
                <div className="px-4 py-3 grid grid-cols-3 gap-2">
                  <span className="text-slate-500">Rekening</span>
                  <span className="col-span-2 font-mono tabular-nums text-slate-900">
                    {selectedApp.bank} — {selectedApp.noRekening}
                  </span>
                </div>
              </div>

              {/* 7 Uploaded Documents */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-3">
                  Dokumen Persyaratan (7 Berkas)
                </h3>
                <div className="border border-slate-200 rounded-lg divide-y divide-slate-200">
                  {REQUIRED_DOCS.map((doc) => {
                    const meta = selectedApp.docs?.[doc.key];
                    const fileUrl = `/api/applications/${encodeURIComponent(
                      selectedApp.regNumber
                    )}/files/${doc.key}`;
                    return (
                      <div
                        key={doc.key}
                        className="px-4 py-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900">
                            {doc.index}. {doc.title}
                          </div>
                          {meta ? (
                            <div className="text-[11px] font-mono text-slate-500 truncate tabular-nums">
                              {meta.fileName} · {formatBytes(meta.size)}
                            </div>
                          ) : (
                            <div className="text-[11px] text-red-600">Tidak tersedia</div>
                          )}
                        </div>

                        {meta && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewDocKey(previewDocKey === doc.key ? null : doc.key)
                              }
                              className="px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>{previewDocKey === doc.key ? 'Tutup' : 'Pratinjau'}</span>
                            </button>
                            <a
                              href={`${fileUrl}?download=1`}
                              className="px-2.5 py-1.5 text-xs font-medium text-[#1E3A8A] hover:bg-slate-100 border border-slate-200 rounded-md inline-flex items-center gap-1"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Unduh</span>
                            </a>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Inline Document Preview */}
                {previewDocKey && selectedApp.docs?.[previewDocKey] && (
                  <div className="mt-4 border border-slate-200 rounded-lg overflow-hidden bg-slate-100">
                    <div className="px-4 py-2.5 bg-white border-b border-slate-200 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 truncate">
                        Pratinjau: {selectedApp.docs[previewDocKey].fileName}
                      </span>
                      <a
                        href={`/api/applications/${encodeURIComponent(
                          selectedApp.regNumber
                        )}/files/${previewDocKey}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#1E3A8A] font-semibold inline-flex items-center gap-1 shrink-0"
                      >
                        <span>Buka Tab Baru</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <div className="p-3 flex justify-center">
                      {selectedApp.docs[previewDocKey].mimeType === 'application/pdf' ? (
                        <iframe
                          src={`/api/applications/${encodeURIComponent(
                            selectedApp.regNumber
                          )}/files/${previewDocKey}`}
                          title={selectedApp.docs[previewDocKey].fileName}
                          className="w-full h-96 bg-white rounded border border-slate-200"
                        />
                      ) : (
                        <img
                          src={`/api/applications/${encodeURIComponent(
                            selectedApp.regNumber
                          )}/files/${previewDocKey}`}
                          alt={selectedApp.docs[previewDocKey].fileName}
                          className="max-h-96 w-auto object-contain rounded border border-slate-200 bg-white"
                        />
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Status Decision Form */}
              <form
                onSubmit={handleSaveDecision}
                className="border border-slate-200 rounded-lg p-4 bg-slate-50 space-y-4"
              >
                <h3 className="text-sm font-bold text-slate-900">Keputusan Verifikasi</h3>

                <div>
                  <label
                    htmlFor="draftStatus"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Status Berkas
                  </label>
                  <select
                    id="draftStatus"
                    value={draftStatus}
                    onChange={(e) => setDraftStatus(e.target.value as ApplicationStatus)}
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                  >
                    {APPLICATION_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="draftNote"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Catatan Verifikator (Opsional, terlihat oleh pendaftar)
                  </label>
                  <textarea
                    id="draftNote"
                    rows={3}
                    value={draftNote}
                    onChange={(e) => setDraftNote(e.target.value)}
                    placeholder="Contoh: Seluruh berkas lengkap dan valid, atau mohon perbaiki scan KHS."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                  />
                </div>

                <div className="flex items-center justify-between gap-3">
                  {saveSuccess ? (
                    <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Status berhasil diperbarui</span>
                    </span>
                  ) : (
                    <span />
                  )}

                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-5 py-2.5 min-h-[40px] bg-[#1E3A8A] hover:bg-[#172554] disabled:bg-slate-400 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    {isSaving ? 'Menyimpan...' : 'Simpan Keputusan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
