import React, { useEffect, useState } from 'react';
import { Printer, ExternalLink, Download, Copy, Check, X } from 'lucide-react';

interface PrintFallbackModalProps {
  isOpen: boolean;
  reportUrl: string;
  activePageLabel: string;
  studentName: string;
  onDownloadPdf: () => void;
  onClose: () => void;
}

export const PrintFallbackModal: React.FC<PrintFallbackModalProps> = ({
  isOpen,
  reportUrl,
  activePageLabel,
  studentName,
  onDownloadPdf,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCopied(false);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopyUrl = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(reportUrl);
      } else {
        const tempInput = document.createElement('textarea');
        tempInput.value = reportUrl;
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 print:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-fallback-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl shadow-xl w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
              <Printer className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h3 id="print-fallback-title" className="text-sm font-bold text-slate-900 truncate">
                Pilih Cara Cetak Rapor
              </h3>
              <p className="text-xs text-slate-500 truncate">
                {activePageLabel} · {studentName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            aria-label="Tutup dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Mode pratinjau membatasi akses langsung ke dialog printer browser. Untuk memunculkan pilihan printer Chrome atau Edge, buka halaman rapor ini di tab browser baru atau unduh file PDF siap cetak.
          </p>

          <div className="space-y-2.5">
            <a
              href={reportUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg flex items-center justify-center space-x-2 transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-4 h-4 shrink-0" />
              <span>Buka di Tab Browser Baru (Cetak ke Printer)</span>
            </a>

            <button
              type="button"
              onClick={() => {
                onClose();
                onDownloadPdf();
              }}
              className="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-lg flex items-center justify-center space-x-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>Unduh PDF Siap Cetak (A4)</span>
            </button>

            <button
              type="button"
              onClick={handleCopyUrl}
              className="w-full py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 flex items-center justify-center space-x-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="text-emerald-700">Tautan Halaman Tersalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                  <span>Salin Tautan Halaman Rapor</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-200/70 transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
