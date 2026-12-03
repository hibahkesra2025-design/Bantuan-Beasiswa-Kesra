import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  FileText,
  Loader2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ALLOWED_MIME_TYPES,
  BANK_OPTIONS,
  MAX_FILE_BYTES,
  REQUIRED_DOCS,
  SEMESTER_OPTIONS,
} from '../constants/requirements.ts';
import type {
  DocKey,
  SubmitApplicationResponse,
  UploadedFilePayload,
} from '../types.ts';
import { StatementLetterModal } from './StatementLetterModal.tsx';

interface LocalFileEntry extends UploadedFilePayload {
  previewUrl: string;
}

interface RegistrationFormProps {
  onSubmittedSuccess: (regNumber: string) => void;
  onGoToStatus: (regNumber: string) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const RegistrationForm: React.FC<RegistrationFormProps> = ({
  onSubmittedSuccess,
  onGoToStatus,
}) => {
  const [nama, setNama] = useState('');
  const [nim, setNim] = useState('');
  const [prodi, setProdi] = useState('');
  const [semester, setSemester] = useState('');
  const [ipk, setIpk] = useState('');
  const [telepon, setTelepon] = useState('');
  const [bank, setBank] = useState('');
  const [noRekening, setNoRekening] = useState('');
  const [agreeCheck, setAgreeCheck] = useState(false);

  const [uploadedFiles, setUploadedFiles] = useState<Partial<Record<DocKey, LocalFileEntry>>>({});
  const [dragTarget, setDragTarget] = useState<DocKey | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isLetterModalOpen, setIsLetterModalOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<{ title: string; entry: LocalFileEntry } | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    regNumber: string;
    nama: string;
    nim: string;
    timestamp: string;
  } | null>(null);
  const [copiedReg, setCopiedReg] = useState(false);

  const fileInputRefs = useRef<Partial<Record<DocKey, HTMLInputElement | null>>>({});

  const uploadedCount = Object.keys(uploadedFiles).length;
  const totalDocs = REQUIRED_DOCS.length;
  const progressPercent = Math.round((uploadedCount / totalDocs) * 100);

  const processFile = (key: DocKey, file: File | undefined) => {
    setErrorMsg(null);
    if (!file) return;

    const mimeLower = file.type.toLowerCase();
    const extAllowed = /\.(pdf|jpe?g|png)$/i.test(file.name);
    if (!ALLOWED_MIME_TYPES.includes(mimeLower) && !extAllowed) {
      setErrorMsg(
        `Format file "${file.name}" tidak valid. Harap unggah berkas berformat PDF, JPG, atau PNG.`
      );
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setErrorMsg(
        `Ukuran file "${file.name}" (${formatBytes(file.size)}) melebihi batas maksimal 2 MB.`
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (typeof result !== 'string') return;
      const base64Data = result.split(',')[1] || '';
      const resolvedMime =
        mimeLower ||
        (file.name.toLowerCase().endsWith('.pdf')
          ? 'application/pdf'
          : file.name.toLowerCase().endsWith('.png')
          ? 'image/png'
          : 'image/jpeg');

      setUploadedFiles((prev) => {
        const previous = prev[key];
        if (previous?.previewUrl) {
          URL.revokeObjectURL(previous.previewUrl);
        }
        return {
          ...prev,
          [key]: {
            fileName: file.name,
            mimeType: resolvedMime,
            size: file.size,
            data: base64Data,
            previewUrl: URL.createObjectURL(file),
          },
        };
      });
    };
    reader.readAsDataURL(file);
  };

  const removeFile = (key: DocKey) => {
    setUploadedFiles((prev) => {
      const next = { ...prev };
      const existing = next[key];
      if (existing?.previewUrl) {
        URL.revokeObjectURL(existing.previewUrl);
      }
      delete next[key];
      return next;
    });
    const inputEl = fileInputRefs.current[key];
    if (inputEl) {
      inputEl.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (uploadedCount < totalDocs) {
      setErrorMsg(
        `Harap lengkapi seluruh 7 dokumen persyaratan wajib terlebih dahulu (${uploadedCount}/${totalDocs} terunggah).`
      );
      return;
    }

    if (!agreeCheck) {
      setErrorMsg('Harap centang pernyataan kebenaran data sebelum mengirim pendaftaran.');
      return;
    }

    const filesPayload = {} as Record<DocKey, UploadedFilePayload>;
    for (const doc of REQUIRED_DOCS) {
      const entry = uploadedFiles[doc.key];
      if (!entry) {
        setErrorMsg(`Dokumen "${doc.shortTitle}" belum diunggah.`);
        return;
      }
      filesPayload[doc.key] = {
        fileName: entry.fileName,
        mimeType: entry.mimeType,
        size: entry.size,
        data: entry.data,
      };
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama: nama.trim(),
          nim: nim.trim(),
          prodi: prodi.trim(),
          semester,
          ipk,
          telepon: telepon.trim(),
          bank,
          noRekening: noRekening.trim(),
          files: filesPayload,
        }),
      });

      const data = (await res.json()) as SubmitApplicationResponse;
      if (!res.ok || !data.success || !data.regNumber) {
        setErrorMsg(data.message || 'Gagal mengirim pendaftaran. Periksa kembali isian Anda.');
        return;
      }

      // Clean up preview URLs and reset form
      Object.values(uploadedFiles).forEach((entry) => {
        if (entry?.previewUrl) URL.revokeObjectURL(entry.previewUrl);
      });
      Object.values(fileInputRefs.current).forEach((input) => {
        if (input) input.value = '';
      });

      setSuccessInfo({
        regNumber: data.regNumber,
        nama: data.nama || nama.trim(),
        nim: data.nim || nim.trim(),
        timestamp: data.timestamp || '',
      });
      onSubmittedSuccess(data.regNumber);

      setNama('');
      setNim('');
      setProdi('');
      setSemester('');
      setIpk('');
      setTelepon('');
      setBank('');
      setNoRekening('');
      setAgreeCheck(false);
      setUploadedFiles({});
    } catch {
      setErrorMsg('Terjadi gangguan koneksi ke server saat menyimpan pendaftaran.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyReg = async () => {
    if (!successInfo) return;
    try {
      await navigator.clipboard.writeText(successInfo.regNumber);
      setCopiedReg(true);
      setTimeout(() => setCopiedReg(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <section id="formulir" className="py-6 pb-16">
      <form onSubmit={handleSubmit} className="space-y-8" noValidate>
        {errorMsg && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start justify-between gap-3 text-red-900"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div className="text-sm leading-relaxed">
                <strong className="font-semibold">Perhatian: </strong>
                {errorMsg}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              aria-label="Tutup peringatan"
              className="text-red-700 hover:text-red-950 p-1 rounded-md cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Section A: Identitas Mahasiswa, Kontak & Rekening */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="border-b border-slate-200 pb-4 mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              01. Identitas Mahasiswa, Kontak &amp; Rekening
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Pastikan nama lengkap dan nomor rekening pribadi sesuai dengan buku tabungan aktif.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="nama" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Nama Lengkap (Sesuai KTP &amp; Rekening) <span className="text-red-600">*</span>
              </label>
              <input
                id="nama"
                type="text"
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Ahmad Fauzan"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:border-[#1E3A8A]"
              />
            </div>

            <div>
              <label htmlFor="nim" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Nomor Induk Mahasiswa (NIM) <span className="text-red-600">*</span>
              </label>
              <input
                id="nim"
                type="text"
                required
                value={nim}
                onChange={(e) => setNim(e.target.value)}
                placeholder="Contoh: 2023010045"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 font-mono tabular-nums text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:border-[#1E3A8A]"
              />
            </div>

            <div>
              <label htmlFor="prodi" className="block text-sm font-semibold text-slate-800 mb-1.5">
                Program Studi / Fakultas <span className="text-red-600">*</span>
              </label>
              <input
                id="prodi"
                type="text"
                required
                value={prodi}
                onChange={(e) => setProdi(e.target.value)}
                placeholder="Contoh: Teknik Informatika / Fakultas Teknik"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:border-[#1E3A8A]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="semester"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Semester <span className="text-red-600">*</span>
                </label>
                <select
                  id="semester"
                  required
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:border-[#1E3A8A]"
                >
                  <option value="">Pilih Semester</option>
                  {SEMESTER_OPTIONS.map((sem) => (
                    <option key={sem} value={sem}>
                      Semester {sem}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="ipk" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  IPK Terakhir <span className="text-red-600">*</span>
                </label>
                <input
                  id="ipk"
                  type="number"
                  step="0.01"
                  min="0"
                  max="4"
                  required
                  value={ipk}
                  onChange={(e) => setIpk(e.target.value)}
                  placeholder="3.75"
                  className="w-full min-h-[44px] px-3 py-2.5 rounded-lg border border-slate-300 font-mono tabular-nums text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:border-[#1E3A8A]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="telepon"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Nomor Telepon / WhatsApp Aktif <span className="text-red-600">*</span>
              </label>
              <input
                id="telepon"
                type="tel"
                required
                pattern="[0-9+]{9,15}"
                value={telepon}
                onChange={(e) => setTelepon(e.target.value)}
                placeholder="Contoh: 081234567890"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 font-mono tabular-nums text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:border-[#1E3A8A]"
              />
              <p className="text-xs text-slate-500 mt-1.5">
                Pastikan nomor terhubung dengan WhatsApp untuk konfirmasi hasil verifikasi.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="bank" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  Nama Bank <span className="text-red-600">*</span>
                </label>
                <select
                  id="bank"
                  required
                  value={bank}
                  onChange={(e) => setBank(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:border-[#1E3A8A]"
                >
                  <option value="">Pilih Bank</option>
                  {BANK_OPTIONS.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="noRekening"
                  className="block text-sm font-semibold text-slate-800 mb-1.5"
                >
                  Nomor Rekening <span className="text-red-600">*</span>
                </label>
                <input
                  id="noRekening"
                  type="text"
                  required
                  pattern="[0-9]{6,20}"
                  value={noRekening}
                  onChange={(e) => setNoRekening(e.target.value)}
                  placeholder="Nomor rekening aktif"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-300 font-mono tabular-nums text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:border-[#1E3A8A]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section B: Unggah Dokumen Persyaratan (7 Berkas) */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-200 pb-4 mb-5 gap-4">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                02. Unggah Dokumen Persyaratan (7 Berkas)
              </h2>
              <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                <span>Progres kelengkapan dokumen:</span>
                <span className="font-mono font-semibold text-[#1E3A8A] tabular-nums">
                  {uploadedCount} / {totalDocs} Dokumen ({progressPercent}%)
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsLetterModalOpen(true)}
              className="px-4 py-2.5 min-h-[40px] text-xs sm:text-sm font-semibold text-[#1E3A8A] bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors inline-flex items-center gap-2 self-start md:self-auto whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
            >
              <FileText className="w-4 h-4" />
              <span>Unduh Draft Surat Tidak Terima Beasiswa Lain</span>
            </button>
          </div>

          {/* Clean Progress Bar */}
          <div className="w-full bg-slate-100 rounded-full h-2 mb-6 overflow-hidden">
            <div
              className="bg-[#1E3A8A] h-2 transition-all duration-200"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {REQUIRED_DOCS.map((doc) => {
              const entry = uploadedFiles[doc.key];
              const isDragging = dragTarget === doc.key;

              return (
                <div
                  key={doc.key}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragTarget(doc.key);
                  }}
                  onDragLeave={() => setDragTarget(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragTarget(null);
                    const file = e.dataTransfer.files?.[0];
                    processFile(doc.key, file);
                  }}
                  className={`rounded-lg border border-dashed p-4 transition-colors ${
                    entry
                      ? 'border-emerald-400 bg-emerald-50/40'
                      : isDragging
                      ? 'border-[#1E3A8A] bg-blue-50/40'
                      : 'border-slate-300 bg-slate-50/50 hover:border-slate-400'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900">
                        <span className="font-mono text-slate-400 mr-1.5 tabular-nums">
                          {doc.index}.
                        </span>
                        {doc.title} <span className="text-red-600">*</span>
                      </h3>
                      <p className="text-xs text-slate-600 mt-1">{doc.desc}</p>
                    </div>

                    <div className="shrink-0 flex items-center gap-1 text-xs font-medium whitespace-nowrap">
                      {entry ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Siap Unggah</span>
                        </span>
                      ) : (
                        <span className="text-slate-500">Wajib</span>
                      )}
                    </div>
                  </div>

                  <input
                    ref={(el) => {
                      fileInputRefs.current[doc.key] = el;
                    }}
                    id={`file_${doc.key}`}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => processFile(doc.key, e.target.files?.[0])}
                    className="sr-only"
                  />

                  {!entry ? (
                    <div className="mt-3.5">
                      <button
                        type="button"
                        onClick={() => fileInputRefs.current[doc.key]?.click()}
                        className="w-full min-h-[40px] px-3 py-2 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A]"
                      >
                        <Upload className="w-3.5 h-3.5 text-[#1E3A8A]" />
                        <span>Pilih atau seret file ke sini (Maks. 2 MB)</span>
                      </button>
                    </div>
                  ) : (
                    <div className="mt-3.5 pt-3 border-t border-emerald-200/80 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate">
                          {entry.fileName}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 tabular-nums">
                          {formatBytes(entry.size)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPreviewDoc({ title: doc.title, entry })}
                          className="px-2.5 py-1.5 min-h-[36px] text-xs font-medium text-slate-700 hover:text-slate-900 bg-white border border-slate-300 rounded-md inline-flex items-center gap-1 cursor-pointer"
                          title="Pratinjau berkas"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Lihat</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFile(doc.key)}
                          className="px-2.5 py-1.5 min-h-[36px] text-xs font-medium text-red-700 hover:text-red-900 bg-white border border-slate-300 hover:border-red-300 rounded-md inline-flex items-center gap-1 cursor-pointer"
                          title="Hapus berkas"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Section C: Pernyataan & Kirim */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <label className="flex items-start gap-3 cursor-pointer max-w-2xl">
            <input
              type="checkbox"
              id="agreeCheck"
              checked={agreeCheck}
              onChange={(e) => setAgreeCheck(e.target.checked)}
              className="mt-1 w-4 h-4 text-[#1E3A8A] rounded border-slate-300 focus:ring-[#1E3A8A]"
            />
            <span className="text-sm text-slate-600 leading-relaxed">
              Saya menyatakan bahwa seluruh data dan tujuh dokumen persyaratan yang diunggah adalah
              benar, asli, serta saya{' '}
              <strong className="text-slate-900">
                tidak sedang menerima bantuan beasiswa dari instansi/pihak lain
              </strong>
              .
            </span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full md:w-auto px-6 py-3 min-h-[44px] bg-[#1E3A8A] hover:bg-[#172554] disabled:bg-slate-400 text-white font-semibold text-sm rounded-lg transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Mengunggah Berkas...</span>
              </>
            ) : (
              <>
                <span>Kirim Pendaftaran</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Draft Statement Letter Modal */}
      <StatementLetterModal
        isOpen={isLetterModalOpen}
        onClose={() => setIsLetterModalOpen(false)}
        nama={nama}
        nim={nim}
        prodi={prodi}
        telepon={telepon}
      />

      {/* Local File Preview Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-900 truncate">{previewDoc.title}</h3>
                <p className="text-xs text-slate-500 font-mono truncate">
                  {previewDoc.entry.fileName} · {formatBytes(previewDoc.entry.size)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                aria-label="Tutup pratinjau"
                className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-slate-100 flex-1 overflow-auto flex items-center justify-center min-h-[380px]">
              {previewDoc.entry.mimeType === 'application/pdf' ? (
                <iframe
                  src={previewDoc.entry.previewUrl}
                  title={previewDoc.entry.fileName}
                  className="w-full h-[65vh] rounded-lg bg-white border border-slate-200"
                />
              ) : (
                <img
                  src={previewDoc.entry.previewUrl}
                  alt={previewDoc.entry.fileName}
                  className="max-h-[65vh] w-auto object-contain rounded-lg border border-slate-200 bg-white"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Submission Success Modal */}
      {successInfo && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="successTitle"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 sm:p-8 text-center shadow-xl">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <h3 id="successTitle" className="font-display text-xl font-bold text-slate-900">
              Pendaftaran Berhasil Disimpan
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Simpan Nomor Registrasi berikut untuk mengecek status verifikasi berkas Anda sewaktu-waktu.
            </p>

            <div className="my-6 p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="text-xs text-slate-500">Nomor Registrasi</div>
              <div className="mt-1 flex items-center justify-center gap-2">
                <span className="font-mono text-2xl font-bold text-[#1E3A8A] tracking-wide tabular-nums">
                  {successInfo.regNumber}
                </span>
                <button
                  type="button"
                  onClick={handleCopyReg}
                  aria-label="Salin nomor registrasi"
                  className="p-2 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors cursor-pointer"
                >
                  {copiedReg ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
              <div className="text-xs text-slate-600 mt-2 font-mono tabular-nums">
                {successInfo.nama} ({successInfo.nim}) · {successInfo.timestamp}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => {
                  const reg = successInfo.regNumber;
                  setSuccessInfo(null);
                  onGoToStatus(reg);
                }}
                className="flex-1 px-4 py-2.5 min-h-[42px] bg-[#1E3A8A] hover:bg-[#172554] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Cek Status Berkas
              </button>
              <button
                type="button"
                onClick={() => setSuccessInfo(null)}
                className="px-4 py-2.5 min-h-[42px] border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
