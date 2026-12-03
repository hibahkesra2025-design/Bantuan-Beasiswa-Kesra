import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const DB_FILE = path.join(DATA_DIR, 'applications.json');

const REQUIRED_DOC_KEYS = [
  'khs',
  'aktifKuliah',
  'ktp',
  'kk',
  'rekening',
  'ktm',
  'suratBeasiswa',
] as const;

type DocKey = (typeof REQUIRED_DOC_KEYS)[number];

type ApplicationStatus =
  | 'Menunggu Verifikasi'
  | 'Sedang Diverifikasi'
  | 'Lolos Verifikasi'
  | 'Perlu Perbaikan'
  | 'Ditolak';

const VALID_STATUSES: ApplicationStatus[] = [
  'Menunggu Verifikasi',
  'Sedang Diverifikasi',
  'Lolos Verifikasi',
  'Perlu Perbaikan',
  'Ditolak',
];

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
]);

const MAX_FILE_BYTES = 2 * 1024 * 1024;

interface StoredDocMeta {
  key: DocKey;
  fileName: string;
  mimeType: string;
  size: number;
  storedFile: string;
  uploadedAt: string;
}

interface StoredApplication {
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

function ensureStorageReady(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2), 'utf8');
  }
}

function readApplications(): StoredApplication[] {
  ensureStorageReady();
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeApplications(items: StoredApplication[]): void {
  ensureStorageReady();
  fs.writeFileSync(DB_FILE, JSON.stringify(items, null, 2), 'utf8');
}

function formatWIBTimestamp(date: Date): string {
  const formatter = new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  });
  return `${formatter.format(date)} WIB`;
}

function sanitizeFileName(name: string): string {
  const base = path.basename(name || 'dokumen').replace(/[^a-zA-Z0-9._-]/g, '_');
  return base.slice(0, 80) || 'dokumen';
}

function toPublicApplication(app: StoredApplication) {
  const publicDocs: Record<string, Omit<StoredDocMeta, 'storedFile'>> = {};
  for (const key of REQUIRED_DOC_KEYS) {
    const doc = app.docs[key];
    if (doc) {
      publicDocs[key] = {
        key: doc.key,
        fileName: doc.fileName,
        mimeType: doc.mimeType,
        size: doc.size,
        uploadedAt: doc.uploadedAt,
      };
    }
  }
  return {
    regNumber: app.regNumber,
    nama: app.nama,
    nim: app.nim,
    prodi: app.prodi,
    semester: app.semester,
    ipk: app.ipk,
    telepon: app.telepon,
    bank: app.bank,
    noRekening: app.noRekening,
    status: app.status,
    reviewerNote: app.reviewerNote,
    timestamp: app.timestamp,
    updatedAt: app.updatedAt,
    docs: publicDocs,
  };
}

async function startServer() {
  ensureStorageReady();

  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Submit new scholarship application
  app.post('/api/applications', (req: Request, res: Response) => {
    try {
      const body = req.body ?? {};
      const nama = String(body.nama ?? '').trim();
      const nim = String(body.nim ?? '').trim();
      const prodi = String(body.prodi ?? '').trim();
      const semester = String(body.semester ?? '').trim();
      const ipkRaw = String(body.ipk ?? '').trim();
      const telepon = String(body.telepon ?? '').trim();
      const bank = String(body.bank ?? '').trim();
      const noRekening = String(body.noRekening ?? '').trim();
      const files = body.files ?? {};

      if (!nama || !nim || !prodi || !semester || !ipkRaw || !telepon || !bank || !noRekening) {
        res.status(400).json({
          success: false,
          message: 'Semua kolom identitas mahasiswa, kontak, dan rekening wajib diisi.',
        });
        return;
      }

      const ipkNum = Number(ipkRaw);
      if (Number.isNaN(ipkNum) || ipkNum < 0 || ipkNum > 4) {
        res.status(400).json({
          success: false,
          message: 'Nilai IPK harus berada di antara 0.00 sampai 4.00.',
        });
        return;
      }

      if (!/^[0-9+]{9,15}$/.test(telepon)) {
        res.status(400).json({
          success: false,
          message: 'Nomor telepon / WhatsApp harus berupa 9–15 digit angka.',
        });
        return;
      }

      if (!/^[0-9]{6,20}$/.test(noRekening)) {
        res.status(400).json({
          success: false,
          message: 'Nomor rekening harus berupa 6–20 digit angka.',
        });
        return;
      }

      for (const key of REQUIRED_DOC_KEYS) {
        const fileObj = files[key];
        if (!fileObj || !fileObj.data || !fileObj.fileName) {
          res.status(400).json({
            success: false,
            message: 'Harap unggah seluruh 7 dokumen persyaratan wajib terlebih dahulu.',
          });
          return;
        }
        const mimeType = String(fileObj.mimeType || '').toLowerCase();
        if (!ALLOWED_MIME_TYPES.has(mimeType)) {
          res.status(400).json({
            success: false,
            message: `Format file "${fileObj.fileName}" tidak didukung. Gunakan PDF, JPG, atau PNG.`,
          });
          return;
        }
        const buffer = Buffer.from(String(fileObj.data), 'base64');
        if (buffer.byteLength === 0 || buffer.byteLength > MAX_FILE_BYTES) {
          res.status(400).json({
            success: false,
            message: `Ukuran file "${fileObj.fileName}" melebihi batas maksimal 2 MB.`,
          });
          return;
        }
      }

      const applications = readApplications();

      // Prevent accidental duplicate active application for the same NIM
      const existing = applications.find(
        (item) => item.nim.toLowerCase() === nim.toLowerCase() && item.status !== 'Ditolak'
      );
      if (existing) {
        res.status(409).json({
          success: false,
          message: `NIM ${nim} sudah terdaftar dengan nomor registrasi ${existing.regNumber}. Gunakan menu Cek Status untuk memantau berkas Anda.`,
        });
        return;
      }

      const nextSeq = applications.length + 1;
      const year = new Date().getFullYear();
      const regNumber = `BEA-${year}-${String(nextSeq).padStart(4, '0')}`;
      const appUploadDir = path.join(UPLOADS_DIR, regNumber);
      fs.mkdirSync(appUploadDir, { recursive: true });

      const nowIso = new Date().toISOString();
      const timestamp = formatWIBTimestamp(new Date());
      const docs = {} as Record<DocKey, StoredDocMeta>;

      for (const key of REQUIRED_DOC_KEYS) {
        const fileObj = files[key];
        const safeName = sanitizeFileName(String(fileObj.fileName));
        const storedFile = `${key}_${safeName}`;
        const fullPath = path.join(appUploadDir, storedFile);
        const buffer = Buffer.from(String(fileObj.data), 'base64');
        fs.writeFileSync(fullPath, buffer);

        docs[key] = {
          key,
          fileName: String(fileObj.fileName),
          mimeType: String(fileObj.mimeType).toLowerCase(),
          size: buffer.byteLength,
          storedFile,
          uploadedAt: timestamp,
        };
      }

      const newRecord: StoredApplication = {
        regNumber,
        nama,
        nim,
        prodi,
        semester,
        ipk: ipkNum.toFixed(2),
        telepon,
        bank,
        noRekening,
        status: 'Menunggu Verifikasi',
        reviewerNote: '',
        timestamp,
        updatedAt: nowIso,
        docs,
      };

      applications.unshift(newRecord);
      writeApplications(applications);

      res.status(201).json({
        success: true,
        regNumber,
        nama,
        nim,
        timestamp,
      });
    } catch (err) {
      console.error('Failed to submit application:', err);
      res.status(500).json({
        success: false,
        message: 'Terjadi kesalahan saat menyimpan berkas pendaftaran.',
      });
    }
  });

  // Check application status by Registration Number or NIM
  app.get('/api/applications/status', (req: Request, res: Response) => {
    const query = String(req.query.q ?? '').trim().toLowerCase();
    if (!query) {
      res.status(400).json({
        found: false,
        message: 'Masukkan Nomor Registrasi atau NIM untuk melakukan pencarian.',
      });
      return;
    }

    const applications = readApplications();
    const match = applications.find(
      (item) => item.regNumber.toLowerCase() === query || item.nim.toLowerCase() === query
    );

    if (!match) {
      res.json({
        found: false,
        message: 'Data pendaftaran tidak ditemukan. Periksa kembali Nomor Registrasi atau NIM Anda.',
      });
      return;
    }

    res.json({
      found: true,
      application: toPublicApplication(match),
    });
  });

  // List applications for Verification Console
  app.get('/api/applications', (req: Request, res: Response) => {
    const statusFilter = String(req.query.status ?? '').trim();
    const search = String(req.query.q ?? '').trim().toLowerCase();

    let items = readApplications();

    if (statusFilter && statusFilter !== 'all') {
      items = items.filter((item) => item.status === statusFilter);
    }

    if (search) {
      items = items.filter(
        (item) =>
          item.regNumber.toLowerCase().includes(search) ||
          item.nama.toLowerCase().includes(search) ||
          item.nim.toLowerCase().includes(search) ||
          item.prodi.toLowerCase().includes(search)
      );
    }

    res.json({
      applications: items.map(toPublicApplication),
    });
  });

  // Update application verification status and reviewer note
  app.patch('/api/applications/:regNumber/status', (req: Request, res: Response) => {
    const regNumber = String(req.params.regNumber ?? '').trim();
    const status = String(req.body?.status ?? '').trim() as ApplicationStatus;
    const reviewerNote = String(req.body?.reviewerNote ?? '').trim();

    if (!VALID_STATUSES.includes(status)) {
      res.status(400).json({
        success: false,
        message: 'Status verifikasi tidak valid.',
      });
      return;
    }

    const applications = readApplications();
    const idx = applications.findIndex(
      (item) => item.regNumber.toLowerCase() === regNumber.toLowerCase()
    );

    if (idx === -1) {
      res.status(404).json({
        success: false,
        message: 'Data pendaftar tidak ditemukan.',
      });
      return;
    }

    applications[idx].status = status;
    applications[idx].reviewerNote = reviewerNote;
    applications[idx].updatedAt = new Date().toISOString();
    writeApplications(applications);

    res.json({
      success: true,
      application: toPublicApplication(applications[idx]),
    });
  });

  // Serve/download uploaded document securely
  app.get('/api/applications/:regNumber/files/:key', (req: Request, res: Response) => {
    const regNumber = path.basename(String(req.params.regNumber ?? '').trim());
    const key = String(req.params.key ?? '').trim() as DocKey;

    if (!REQUIRED_DOC_KEYS.includes(key)) {
      res.status(400).send('Jenis dokumen tidak valid.');
      return;
    }

    const applications = readApplications();
    const match = applications.find(
      (item) => item.regNumber.toLowerCase() === regNumber.toLowerCase()
    );

    if (!match || !match.docs[key]) {
      res.status(404).send('Berkas tidak ditemukan.');
      return;
    }

    const docMeta = match.docs[key];
    const safeStoredFile = path.basename(docMeta.storedFile);
    const filePath = path.join(UPLOADS_DIR, match.regNumber, safeStoredFile);

    if (!fs.existsSync(filePath)) {
      res.status(404).send('File fisik tidak ditemukan di penyimpanan.');
      return;
    }

    const disposition = req.query.download === '1' ? 'attachment' : 'inline';
    res.setHeader('Content-Type', docMeta.mimeType || 'application/octet-stream');
    res.setHeader(
      'Content-Disposition',
      `${disposition}; filename="${sanitizeFileName(docMeta.fileName)}"`
    );
    res.sendFile(filePath);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Portal Beasiswa server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
