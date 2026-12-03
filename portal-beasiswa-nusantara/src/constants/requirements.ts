import type { ApplicationStatus, DocKey } from '../types.ts';

export interface RequirementInfoItem {
  number: string;
  title: string;
  summary: string;
}

export interface RequiredDocSpec {
  key: DocKey;
  index: string;
  title: string;
  shortTitle: string;
  desc: string;
}

export const CHECKLIST_OVERVIEW: RequirementInfoItem[] = [
  {
    number: '01',
    title: 'Kartu Hasil Studi (KHS)',
    summary: 'Kartu Hasil Studi semester terakhir yang telah dilegalisir resmi oleh fakultas.',
  },
  {
    number: '02',
    title: 'Kartu Aktif Kuliah',
    summary: 'Surat atau kartu keterangan aktif kuliah pada semester berjalan.',
  },
  {
    number: '03',
    title: 'Kartu Tanda Penduduk (KTP)',
    summary: 'Scan atau foto KTP mahasiswa yang masih berlaku dan terbaca jelas.',
  },
  {
    number: '04',
    title: 'Kartu Keluarga (KK)',
    summary: 'Scan atau foto Kartu Keluarga terbaru dengan nomor NIK yang terbaca utuh.',
  },
  {
    number: '05',
    title: 'Buku & No. Rekening',
    summary: 'Halaman depan buku tabungan aktif atas nama pribadi mahasiswa.',
  },
  {
    number: '06',
    title: 'Kartu Tanda Mahasiswa',
    summary: 'Kartu Tanda Mahasiswa (KTM) fisik maupun versi digital resmi kampus.',
  },
  {
    number: '07',
    title: 'Surat Bebas Beasiswa',
    summary: 'Surat pernyataan bermeterai Rp10.000 tidak sedang menerima beasiswa lain.',
  },
  {
    number: '08',
    title: 'Nomor Telepon Aktif',
    summary: 'Nomor HP / WhatsApp aktif untuk konfirmasi hasil verifikasi berkas.',
  },
];

export const REQUIRED_DOCS: RequiredDocSpec[] = [
  {
    key: 'khs',
    index: '01',
    title: 'Kartu Hasil Studi (KHS)',
    shortTitle: 'KHS Terakhir',
    desc: 'Scan KHS semester terakhir yang dilegalisir (PDF/JPG/PNG)',
  },
  {
    key: 'aktifKuliah',
    index: '02',
    title: 'Kartu / Surat Aktif Kuliah',
    shortTitle: 'Aktif Kuliah',
    desc: 'Surat keterangan aktif kuliah semester berjalan',
  },
  {
    key: 'ktp',
    index: '03',
    title: 'Kartu Tanda Penduduk (KTP)',
    shortTitle: 'KTP Mahasiswa',
    desc: 'Foto atau scan KTP yang jelas dan tidak terpotong',
  },
  {
    key: 'kk',
    index: '04',
    title: 'Kartu Keluarga (KK)',
    shortTitle: 'Kartu Keluarga',
    desc: 'Scan Kartu Keluarga terbaru dengan seluruh data terbaca',
  },
  {
    key: 'rekening',
    index: '05',
    title: 'Halaman Depan Buku Rekening',
    shortTitle: 'Buku Rekening',
    desc: 'Terlihat jelas nama pemilik dan nomor rekening aktif',
  },
  {
    key: 'ktm',
    index: '06',
    title: 'Kartu Tanda Mahasiswa (KTM)',
    shortTitle: 'KTM Aktif',
    desc: 'Scan KTM fisik atau tangkapan layar KTM digital resmi',
  },
  {
    key: 'suratBeasiswa',
    index: '07',
    title: 'Surat Tidak Menerima Beasiswa Lain',
    shortTitle: 'Surat Pernyataan',
    desc: 'Surat pernyataan bermeterai Rp10.000 yang telah ditandatangani',
  },
];

export const SEMESTER_OPTIONS = ['2', '3', '4', '5', '6', '7', '8'];

export const BANK_OPTIONS = [
  { value: 'BRI', label: 'Bank BRI' },
  { value: 'BNI', label: 'Bank BNI' },
  { value: 'Mandiri', label: 'Bank Mandiri' },
  { value: 'BTN', label: 'Bank BTN' },
  { value: 'BSI', label: 'Bank Syariah Indonesia (BSI)' },
  { value: 'BCA', label: 'Bank BCA' },
  { value: 'BPD', label: 'Bank Pembangunan Daerah (BPD)' },
];

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  'Menunggu Verifikasi',
  'Sedang Diverifikasi',
  'Lolos Verifikasi',
  'Perlu Perbaikan',
  'Ditolak',
];

export const MAX_FILE_BYTES = 2 * 1024 * 1024;
export const ALLOWED_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
