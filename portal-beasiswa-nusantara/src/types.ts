export type DocKey =
  | 'khs'
  | 'aktifKuliah'
  | 'ktp'
  | 'kk'
  | 'rekening'
  | 'ktm'
  | 'suratBeasiswa';

export type ApplicationStatus =
  | 'Menunggu Verifikasi'
  | 'Sedang Diverifikasi'
  | 'Lolos Verifikasi'
  | 'Perlu Perbaikan'
  | 'Ditolak';

export interface UploadedFilePayload {
  fileName: string;
  mimeType: string;
  size: number;
  data: string; // base64 string without data: prefix
}

export interface StoredDocMeta {
  key: DocKey;
  fileName: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
}

export interface ScholarshipApplication {
  regNumber: string;
  nama: string;
  nim: string;
  prodi: string;
  semester: string;
  ipk: string;
  telepon: string;
  bank: string;
  noRekening: string;
  status: ApplicationStatus;
  reviewerNote: string;
  timestamp: string;
  updatedAt: string;
  docs: Record<DocKey, StoredDocMeta>;
}

export interface SubmitApplicationRequest {
  nama: string;
  nim: string;
  prodi: string;
  semester: string;
  ipk: string;
  telepon: string;
  bank: string;
  noRekening: string;
  files: Record<DocKey, UploadedFilePayload>;
}

export interface SubmitApplicationResponse {
  success: boolean;
  message?: string;
  regNumber?: string;
  nama?: string;
  nim?: string;
  timestamp?: string;
}

export interface StatusLookupResponse {
  found: boolean;
  message?: string;
  application?: ScholarshipApplication;
}
