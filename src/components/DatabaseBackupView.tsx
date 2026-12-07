import React, { useRef, useState } from 'react';
import {
  Database,
  Download,
  Upload,
  RotateCcw,
  Check,
  AlertTriangle,
  FileJson,
  ShieldCheck,
  Laptop,
  Terminal,
  ExternalLink,
  HelpCircle,
  X,
  Sparkles,
} from 'lucide-react';
import { FullAppDatabase } from '../types';
import { ConfirmDialog } from './ConfirmDialog';

interface DatabaseBackupViewProps {
  db: FullAppDatabase;
  onExportBackup: () => void;
  onRestoreBackup: (
    file: File,
    onSuccess?: () => void,
    onError?: (error: string) => void
  ) => void;
  onResetData: () => void;
  onClearTeacherStudentScopes?: () => void;
}

export const DatabaseBackupView: React.FC<DatabaseBackupViewProps> = ({
  db,
  onExportBackup,
  onRestoreBackup,
  onResetData,
  onClearTeacherStudentScopes,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isExeGuideOpen, setIsExeGuideOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'clear_specific' | 'factory_reset' | null>(null);

  const handleConfirmAction = () => {
    if (confirmAction === 'clear_specific') {
      if (onClearTeacherStudentScopes) {
        onClearTeacherStudentScopes();
        setErrorMessage(null);
        setStatusMessage('Isian data guru/wali, data siswa, dan lingkup materi berhasil dikosongkan.');
        setTimeout(() => setStatusMessage(null), 4000);
      }
    } else if (confirmAction === 'factory_reset') {
      onResetData();
      setErrorMessage(null);
      setStatusMessage('Data profil aktif berhasil dikembalikan ke pengaturan awal bawaan.');
      setTimeout(() => setStatusMessage(null), 4000);
    }
    setConfirmAction(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onRestoreBackup(
        file,
        () => {
          setErrorMessage(null);
          setStatusMessage('Data berhasil dipulihkan dari file cadangan!');
          setTimeout(() => setStatusMessage(null), 4000);
        },
        (error) => {
          setStatusMessage(null);
          setErrorMessage(`Gagal memulihkan cadangan: ${error}`);
          setTimeout(() => setErrorMessage(null), 5000);
        }
      );
      e.target.value = '';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center space-x-2">
            <Database className="w-5 h-5 text-blue-600" />
            <span>Cadangan Data & Pemulihan (Backup & Restore)</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Simpan salinan seluruh data rapor Anda ke file JSON di komputer atau pulihkan data sebelumnya dengan aman.
          </p>
        </div>
      </div>

      {/* Status Alert */}
      {statusMessage && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-4 py-3 rounded-xl text-xs font-semibold flex items-center space-x-2 animate-fade-in">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="bg-red-50 border border-red-300 text-red-900 px-4 py-3 rounded-xl text-xs font-semibold flex items-center space-x-2 animate-fade-in">
          <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Info Card */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs text-blue-900 flex items-start space-x-3">
        <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold">Keamanan & Penyimpanan Lokal:</p>
          <p className="leading-relaxed">
            Seluruh data sekolah, siswa, nilai, dan catatan tersimpan secara otomatis di peramban (browser) Anda. Untuk keamanan berkala atau berpindah komputer/laptop, lakukan <strong>Cadangkan Data (Backup JSON)</strong> dan simpan file tersebut di flashdisk atau Google Drive Anda.
          </p>
        </div>
      </div>

      {/* 3 Main Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Backup Card */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Download className="w-5 h-5" />
            </div>
            <h2 className="font-bold text-sm text-slate-800">Cadangkan Data (Export JSON)</h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              Unduh seluruh berkas data aplikasi (Data Sekolah, Guru, Siswa, Nilai Semester 1 & 2, Ekskul, Absensi, dan Catatan) ke dalam satu file JSON.
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={onExportBackup}
              className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg flex items-center justify-center space-x-2 shadow-xs transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Unduh File Cadangan JSON</span>
            </button>
          </div>
        </div>

        {/* Restore Card */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
              <Upload className="w-5 h-5" />
            </div>
            <h2 className="font-bold text-sm text-slate-800">Pulihkan Data (Restore JSON)</h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              Unggah file JSON cadangan yang pernah Anda unduh sebelumnya untuk mengembalikan seluruh isi data rapor.
            </p>
          </div>

          <div className="pt-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg flex items-center justify-center space-x-2 shadow-xs transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>Pilih File JSON & Pulihkan</span>
            </button>
          </div>
        </div>
      </div>

      {/* Desktop App (.EXE Windows) Conversion Card */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-xl p-5 sm:p-6 text-white shadow-md border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start space-x-3.5">
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300 shrink-0">
              <Laptop className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold text-white">
                  Jalankan Sebagai Aplikasi Desktop Windows (.EXE)
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Electron Ready
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed max-w-2xl">
                Proyek ini telah dikonfigurasi lengkap dengan <strong>Electron & Electron-Builder</strong>. 
                Anda dapat membuat program <strong>.EXE installer maupun versi portable</strong> untuk dijalankan 100% offline di laptop/komputer tanpa browser.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={() => setIsExeGuideOpen(true)}
              className="w-full sm:w-auto px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg shadow-xs flex items-center justify-center space-x-2 transition-colors cursor-pointer"
            >
              <Terminal className="w-4 h-4" />
              <span>Panduan Konversi .EXE</span>
            </button>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-2">
          <span>File eksekusi otomatis tersedia di dalam proyek: <code className="text-blue-300 font-mono bg-white/10 px-1.5 py-0.5 rounded">buat-program-exe.bat</code> & <code className="text-blue-300 font-mono bg-white/10 px-1.5 py-0.5 rounded">jalankan-desktop.bat</code></span>
          <span className="text-emerald-400 font-medium">Output: Folder release/ (.exe)</span>
        </div>
      </div>

      {/* Database Summary Info */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3 text-xs">
        <h3 className="font-bold text-slate-800 uppercase tracking-wide border-b pb-2">
          Ringkasan Basis Data Aktif Saat Ini
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-slate-500 text-[11px] block">Sekolah</span>
            <span className="font-bold text-slate-900 truncate block">{db.school.namaSekolah}</span>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-slate-500 text-[11px] block">Kelas & TA</span>
            <span className="font-bold text-slate-900 truncate block">
              {db.classInfo.namaKelas} ({db.classInfo.tahunAjaran})
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-slate-500 text-[11px] block">Siswa Aktif</span>
            <span className="font-bold text-slate-900 block">
              {db.students.filter((s) => s.status === 'Aktif').length} Siswa
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
            <span className="text-slate-500 text-[11px] block">Mata Pelajaran</span>
            <span className="font-bold text-slate-900 block">{db.subjects.length} Mapel</span>
          </div>
        </div>
      </div>

      {/* Clear Specific Data (Guru/Wali, Siswa, Lingkup Materi) */}
      <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-5 text-xs space-y-3">
        <div className="flex items-center space-x-2 text-amber-900 font-bold">
          <RotateCcw className="w-4 h-4 text-amber-700" />
          <span>Kosongkan Isian Data Guru/Wali, Siswa, & Lingkup Materi</span>
        </div>
        <p className="text-amber-800 leading-relaxed text-[11px]">
          Fitur ini mengosongkan seluruh isian data guru/wali kelas, daftar siswa, lingkup materi, serta seluruh nilai dan catatan rapor yang terkait. Informasi profil sekolah dan susunan mata pelajaran tetap aman tersimpan.
        </p>
        <button
          type="button"
          onClick={() => setConfirmAction('clear_specific')}
          className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg transition-colors flex items-center space-x-1.5 shadow-xs cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Kosongkan Data (Guru, Siswa, Lingkup Materi)</span>
        </button>
      </div>

      {/* Reset to Default */}
      <div className="bg-red-50/60 border border-red-200 rounded-xl p-5 text-xs space-y-3">
        <div className="flex items-center space-x-2 text-red-800 font-bold">
          <AlertTriangle className="w-4 h-4 text-red-600" />
          <span>Kembalikan ke Data Awal Bawaan (Factory Reset)</span>
        </div>
        <p className="text-red-700 leading-relaxed text-[11px]">
          Jika Anda ingin menghapus seluruh pengisian data saat ini dan kembali ke data contoh bawaan sistem, klik tombol di bawah ini. Pastikan Anda sudah membuat cadangan data jika diperlukan.
        </p>
        <button
          type="button"
          onClick={() => setConfirmAction('factory_reset')}
          className="px-4 py-2 bg-white hover:bg-red-100 text-red-700 border border-red-300 font-bold rounded-lg transition-colors flex items-center space-x-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset ke Data Bawaan</span>
        </button>
      </div>

      {/* Modal Panduan Konversi .EXE */}
      {isExeGuideOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-2xs flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setIsExeGuideOpen(false)}
        >
          <div
            className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div className="px-6 py-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300">
                  <Laptop className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white">
                    Panduan Membuat Program Desktop Windows (.EXE)
                  </h3>
                  <p className="text-[11px] text-slate-300">
                    Aplikasi Rapor SD - gurumerangkum.com • Kurikulum Merdeka
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsExeGuideOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Modal */}
            <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-700">
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 text-emerald-900 flex items-start space-x-2.5">
                <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <strong>Semua Berkas Sudah Siap:</strong> Konfigurasi Electron, file main (<code className="font-mono bg-emerald-100 px-1 rounded">electron/main.cjs</code>), dependensi, serta file batch otomatis (<code className="font-mono bg-emerald-100 px-1 rounded">buat-program-exe.bat</code>) sudah terpasang sempurna di dalam proyek ini.
                </div>
              </div>

              {/* Langkah-langkah */}
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  <span>Langkah Cepat Membuat File .EXE (1 Klik di Windows):</span>
                </h4>

                <ol className="space-y-3 pl-1">
                  <li className="flex items-start space-x-3">
                    <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center shrink-0 text-xs">
                      1
                    </span>
                    <div>
                      <strong className="text-slate-900 block text-xs">Download Proyek Ini (Export to ZIP)</strong>
                      <p className="text-slate-500 mt-0.5">
                        Klik tombol menu di pojok kanan atas AI Studio, lalu pilih <strong>Export to ZIP</strong> atau <strong>Download Project</strong>.
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start space-x-3">
                    <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center shrink-0 text-xs">
                      2
                    </span>
                    <div>
                      <strong className="text-slate-900 block text-xs">Ekstrak ZIP di Komputer/Laptop</strong>
                      <p className="text-slate-500 mt-0.5">
                        Ekstrak file zip ke folder di laptop Anda (misal: <code className="bg-slate-100 px-1 py-0.5 rounded font-mono">D:\Rapor-SD-gurumerangkum</code>).
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start space-x-3">
                    <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center shrink-0 text-xs">
                      3
                    </span>
                    <div>
                      <strong className="text-slate-900 block text-xs">Pastikan Node.js Terpasang</strong>
                      <p className="text-slate-500 mt-0.5">
                        Pastikan laptop sudah terinstall <strong>Node.js</strong> (unduh gratis di <a href="https://nodejs.org" target="_blank" rel="noreferrer" className="text-blue-600 underline font-semibold">nodejs.org</a> versi LTS).
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start space-x-3">
                    <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center shrink-0 text-xs">
                      4
                    </span>
                    <div>
                      <strong className="text-slate-900 block text-xs">Klik 2x File: buat-program-exe.bat</strong>
                      <p className="text-slate-500 mt-0.5">
                        Buka folder hasil ekstrak, lalu klik dua kali (<span className="font-semibold text-slate-800">double click</span>) file <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono font-bold text-blue-700">buat-program-exe.bat</code>. Program akan otomatis menginstall modul dan mem-build file .EXE Windows.
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start space-x-3">
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center shrink-0 text-xs">
                      5
                    </span>
                    <div>
                      <strong className="text-slate-900 block text-xs">File .EXE Siap Digunakan!</strong>
                      <p className="text-slate-500 mt-0.5">
                        Setelah selesai, folder <code className="bg-slate-100 px-1 py-0.5 rounded font-mono font-bold text-emerald-700">release/</code> akan otomatis terbuka. Anda akan menemukan:
                      </p>
                      <ul className="list-disc list-inside mt-1.5 space-y-1 text-slate-600 pl-1">
                        <li><strong>Aplikasi Rapor SD - gurumerangkum.com-Setup-1.0.0.exe</strong> (Installer dengan shortcut desktop otomatis).</li>
                        <li><strong>Aplikasi Rapor SD - gurumerangkum.com 1.0.0.exe</strong> (Versi Portable: langsung diklik jalan tanpa perlu install).</li>
                      </ul>
                    </div>
                  </li>
                </ol>
              </div>

              {/* Tips Flashdisk */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                <div className="font-bold text-slate-800 flex items-center space-x-1.5">
                  <Laptop className="w-4 h-4 text-blue-600" />
                  <span>Dapat Disalin ke Flashdisk untuk Seluruh Guru Kelas:</span>
                </div>
                <p className="text-slate-600 leading-relaxed text-[11px]">
                  File installer <code className="font-mono bg-white px-1 border rounded">.exe</code> dapat Anda salin ke flashdisk dan diinstall di laptop bapak/ibu guru kelas 1 sampai 6. Aplikasi dapat berjalan <strong>100% offline tanpa sambungan internet</strong>.
                </p>
              </div>
            </div>

            {/* Footer Modal */}
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
              <span className="text-slate-500">Developer: Susilo Fitri Yatmoko</span>
              <button
                onClick={() => setIsExeGuideOpen(false)}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={confirmAction !== null}
        title={
          confirmAction === 'clear_specific'
            ? 'Konfirmasi Kosongkan Data Kelas'
            : 'Konfirmasi Reset Data Bawaan'
        }
        description={
          confirmAction === 'clear_specific'
            ? 'Apakah Anda yakin ingin mengosongkan isian Data Guru/Wali, Data Siswa, Lingkup Materi, serta seluruh nilai dan catatan rapor terkait? Profil sekolah dan mata pelajaran tetap dipertahankan.'
            : 'Apakah Anda yakin ingin menghapus seluruh data pengisian saat ini pada profil aktif dan mengembalikannya ke pengaturan awal bawaan?'
        }
        confirmLabel={
          confirmAction === 'clear_specific' ? 'Ya, Kosongkan Data' : 'Ya, Reset Data'
        }
        variant={confirmAction === 'clear_specific' ? 'warning' : 'danger'}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
};
