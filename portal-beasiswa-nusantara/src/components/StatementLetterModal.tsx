import React from 'react';
import { Download, Printer, X } from 'lucide-react';

interface StatementLetterModalProps {
  isOpen: boolean;
  onClose: () => void;
  nama: string;
  nim: string;
  prodi: string;
  telepon: string;
}

export const StatementLetterModal: React.FC<StatementLetterModalProps> = ({
  isOpen,
  onClose,
  nama,
  nim,
  prodi,
  telepon,
}) => {
  if (!isOpen) return null;

  const displayNama = nama.trim() || '[NAMA LENGKAP MAHASISWA]';
  const displayNim = nim.trim() || '[NIM MAHASISWA]';
  const displayProdi = prodi.trim() || '[PROGRAM STUDI / FAKULTAS]';
  const displayTelepon = telepon.trim() || '[NOMOR TELEPON / WA]';

  const handleDownloadTxt = () => {
    const content = `SURAT PERNYATAAN TIDAK SEDANG MENERIMA BEASISWA LAIN

Yang bertanda tangan di bawah ini:
Nama Lengkap       : ${displayNama}
NIM                : ${displayNim}
Program Studi      : ${displayProdi}
Nomor Telepon / WA : ${displayTelepon}

Dengan ini menyatakan dengan sesungguhnya bahwa pada saat mengajukan permohonan Bantuan Beasiswa ini, saya TIDAK SEDANG MENERIMA bantuan biaya pendidikan atau beasiswa dari sumber/instansi/lembaga lain manapun.

Apabila di kemudian hari pernyataan ini terbukti tidak benar, saya bersedia menerima sanksi pembatalan beasiswa dan mengembalikan seluruh dana bantuan yang telah diterima.

Demikian surat pernyataan ini saya buat dengan sebenar-benarnya untuk dipergunakan sebagaimana mestinya.

...................., ................ 2026
Yang Membuat Pernyataan,


(Meterai Rp10.000 & Tanda Tangan)


${displayNama}
NIM. ${displayNim}`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const cleanNim = displayNim.replace(/[^a-zA-Z0-9]/g, '') || 'mahasiswa';
    link.download = `Draft_Surat_Bebas_Beasiswa_${cleanNim}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="letterModalTitle"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 print:hidden">
          <div>
            <h3 id="letterModalTitle" className="text-base font-bold text-slate-900">
              Draft Surat Pernyataan Tidak Menerima Beasiswa Lain
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Data diambil otomatis dari isian formulir Anda. Cetak atau unduh untuk ditandatangani
              di atas meterai Rp10.000.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-10 h-10 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Document Preview */}
        <div className="p-6 sm:p-8 overflow-y-auto bg-slate-50 print:bg-white print:p-0">
          <div className="bg-white border border-slate-200 print:border-none rounded-lg p-6 sm:p-8 font-sans text-sm text-slate-900 leading-relaxed space-y-5">
            <div className="text-center border-b border-slate-300 pb-4">
              <h4 className="font-bold text-base tracking-wide">
                SURAT PERNYATAAN TIDAK SEDANG MENERIMA BEASISWA LAIN
              </h4>
            </div>

            <p>Yang bertanda tangan di bawah ini:</p>

            <dl className="grid grid-cols-[150px_1fr] gap-y-2 text-sm">
              <dt className="text-slate-600">Nama Lengkap</dt>
              <dd className="font-semibold">: {displayNama}</dd>
              <dt className="text-slate-600">NIM</dt>
              <dd className="font-mono font-semibold tabular-nums">: {displayNim}</dd>
              <dt className="text-slate-600">Program Studi</dt>
              <dd className="font-semibold">: {displayProdi}</dd>
              <dt className="text-slate-600">Nomor Telepon / WA</dt>
              <dd className="font-mono font-semibold tabular-nums">: {displayTelepon}</dd>
            </dl>

            <p>
              Dengan ini menyatakan dengan sesungguhnya bahwa pada saat mengajukan permohonan
              Bantuan Beasiswa ini, saya <strong>TIDAK SEDANG MENERIMA</strong> bantuan biaya
              pendidikan atau beasiswa dari sumber/instansi/lembaga lain manapun.
            </p>

            <p>
              Apabila di kemudian hari pernyataan ini terbukti tidak benar, saya bersedia menerima
              sanksi pembatalan beasiswa dan mengembalikan seluruh dana bantuan yang telah diterima.
            </p>

            <p>
              Demikian surat pernyataan ini saya buat dengan sebenar-benarnya untuk dipergunakan
              sebagaimana mestinya.
            </p>

            <div className="pt-4 flex justify-end">
              <div className="w-64 text-left space-y-12">
                <div>
                  <p>...................., ................ 2026</p>
                  <p>Yang Membuat Pernyataan,</p>
                </div>
                <div className="text-xs text-slate-400 italic">
                  (Meterai Rp10.000 &amp; Tanda Tangan)
                </div>
                <div>
                  <p className="font-semibold underline">{displayNama}</p>
                  <p className="font-mono text-xs tabular-nums">NIM. {displayNim}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-white flex flex-wrap items-center justify-end gap-3 print:hidden">
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="px-4 py-2.5 min-h-[40px] text-sm font-semibold text-slate-700 hover:text-slate-900 border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Draft (.txt)</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2.5 min-h-[40px] text-sm font-semibold text-white bg-[#1E3A8A] hover:bg-[#172554] rounded-lg transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak / Simpan PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
};
