import React, { useState, useEffect } from 'react';
import {
  KeyRound,
  ShieldCheck,
  Lock,
  Unlock,
  Copy,
  Check,
  Send,
  Sparkles,
  AlertCircle,
  X,
  Smartphone,
  ExternalLink,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  getOrCreateInstallationId,
  getSchoolLicenseData,
  activateSchoolLicense,
  deactivateSchoolLicense,
  generateLicenseKeyForSchool,
  generateFullUnlockKey,
  verifyLicenseKey,
  DEVELOPER_PINS,
  DEFAULT_LOCKED_SCHOOL_NAME,
  SchoolLicenseData,
} from '../utils/licenseHelper';
import { ConfirmDialog } from './ConfirmDialog';

interface SchoolLicenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLicenseChanged: (newSchoolName?: string) => void;
  initialMode?: 'activate' | 'developer';
  currentSchoolName?: string;
}

export const SchoolLicenseModal: React.FC<SchoolLicenseModalProps> = ({
  isOpen,
  onClose,
  onLicenseChanged,
  initialMode = 'activate',
  currentSchoolName = '',
}) => {
  const [activeTab, setActiveTab] = useState<'activate' | 'developer'>(initialMode);
  const [licenseData, setLicenseData] = useState<SchoolLicenseData>(getSchoolLicenseData());
  const [installId, setInstallId] = useState<string>('');

  // Form Aktivasi Sekolah
  const [targetSchoolName, setTargetSchoolName] = useState<string>('');
  const [inputLicenseKey, setInputLicenseKey] = useState<string>('');
  const [activationMessage, setActivationMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  // Form Developer Generator
  const [devPin, setDevPin] = useState('');
  const [isDevAuthenticated, setIsDevAuthenticated] = useState(false);
  const [devPinError, setDevPinError] = useState<string | null>(null);

  const [genInstallId, setGenInstallId] = useState('');
  const [genSchoolName, setGenSchoolName] = useState('');
  const [genType, setGenType] = useState<'specific' | 'full'>('specific');
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);
  const [copiedGenKey, setCopiedGenKey] = useState(false);
  const [copiedWaMessage, setCopiedWaMessage] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const id = getOrCreateInstallationId();
      setInstallId(id);
      const lic = getSchoolLicenseData();
      setLicenseData(lic);
      setActivationMessage(null);
      setTargetSchoolName(lic.unlockedSchoolName || (currentSchoolName !== DEFAULT_LOCKED_SCHOOL_NAME ? currentSchoolName : ''));
      setGenInstallId(id);
      setActiveTab(initialMode);
    }
  }, [isOpen, initialMode, currentSchoolName]);

  if (!isOpen) return null;

  // Handler Salin ID Instalasi
  const handleCopyInstallId = () => {
    navigator.clipboard.writeText(installId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2500);
  };

  // Handler Buat Pesan WhatsApp Permintaan Kunci
  const handleSendWhatsAppRequest = () => {
    const school = targetSchoolName.trim() || '[Nama Sekolah Baru]';
    const message = `Halo Pak Susilo Fitri Yatmoko (Pengembang Rapor Merdeka), saya ingin meminta Kode Lisensi Buka Kunci Nama Sekolah untuk aplikasi rapor kami:\n\n• ID Perangkat: ${installId}\n• Nama Sekolah yang Diajukan: ${school}\n\nMohon bantuannya untuk diterbitkan Kode Lisensi. Terima kasih!`;
    const encoded = encodeURIComponent(message);
    const waUrl = `https://wa.me/?text=${encoded}`;
    window.open(waUrl, '_blank');
  };

  // Handler Aktivasi Kunci
  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    setActivationMessage(null);

    const cleanKey = inputLicenseKey.trim().toUpperCase();
    if (!cleanKey) {
      setActivationMessage({ type: 'error', text: 'Silakan ketik atau tempel Kode Lisensi terlebih dahulu.' });
      return;
    }

    const result = activateSchoolLicense(cleanKey, targetSchoolName.trim());
    if (result.success) {
      const updated = getSchoolLicenseData();
      setLicenseData(updated);
      setActivationMessage({ type: 'success', text: result.message });
      setInputLicenseKey('');
      onLicenseChanged(updated.unlockedSchoolName || targetSchoolName.trim());
    } else {
      setActivationMessage({ type: 'error', text: result.message });
    }
  };

  const [confirmDeactivateOpen, setConfirmDeactivateOpen] = useState(false);

  // Handler Nonaktifkan / Reset ke SD Negeri 3 Loloan Timur
  const handleDeactivate = () => {
    setConfirmDeactivateOpen(true);
  };

  const confirmDeactivate = () => {
    deactivateSchoolLicense();
    const updated = getSchoolLicenseData();
    setLicenseData(updated);
    setActivationMessage({
      type: 'success',
      text: 'Aplikasi berhasil dikembalikan ke lisensi standar SD Negeri 3 Loloan Timur.',
    });
    onLicenseChanged(DEFAULT_LOCKED_SCHOOL_NAME);
    setConfirmDeactivateOpen(false);
  };

  // Handler Otentikasi Developer
  const handleCheckDevPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (DEVELOPER_PINS.includes(devPin.trim())) {
      setIsDevAuthenticated(true);
      setDevPinError(null);
    } else {
      setDevPinError('PIN Developer tidak valid.');
    }
  };

  // Handler Buat Kunci oleh Developer
  const handleGenerateKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!genInstallId.trim()) {
      alert('Silakan masukkan ID Instalasi perangkat pemohon.');
      return;
    }

    if (genType === 'specific') {
      if (!genSchoolName.trim()) {
        alert('Silakan masukkan Nama Sekolah yang diajukan pemohon.');
        return;
      }
      const key = generateLicenseKeyForSchool(genInstallId.trim(), genSchoolName.trim());
      setGeneratedKey(key);
    } else {
      const key = generateFullUnlockKey(genInstallId.trim());
      setGeneratedKey(key);
    }
  };

  const handleCopyGeneratedKey = () => {
    if (!generatedKey) return;
    navigator.clipboard.writeText(generatedKey);
    setCopiedGenKey(true);
    setTimeout(() => setCopiedGenKey(false), 2500);
  };

  const handleCopyWhatsAppReply = () => {
    if (!generatedKey) return;
    const targetName = genType === 'specific' ? genSchoolName.trim() : 'Semua Nama Sekolah (Bebas)';
    const text = `Halo Bapak/Ibu Guru, berikut adalah KODE LISENSI RESMI Buka Kunci Nama Sekolah untuk Aplikasi Rapor Kurikulum Merdeka:\n\n` +
      `📌 Nama Sekolah: ${targetName}\n` +
      `🔑 KODE LISENSI: ${generatedKey}\n\n` +
      `Cara Aktivasi:\n` +
      `1. Buka Menu "Data Sekolah" di aplikasi rapor Anda.\n` +
      `2. Klik tombol "Buka Kunci Sekolah (Aktivasi Lisensi)".\n` +
      `3. Tempelkan Kode Lisensi di atas, lalu klik "Aktifkan Lisensi Sekarang".\n\n` +
      `Selamat menggunakan Aplikasi Rapor Kurikulum Merdeka!`;
    
    navigator.clipboard.writeText(text);
    setCopiedWaMessage(true);
    setTimeout(() => setCopiedWaMessage(false), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-2xs flex items-center justify-center p-3 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300 shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <span>Manajemen Lisensi Nama Sekolah</span>
                {licenseData.isUnlocked ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center space-x-1">
                    <Unlock className="w-3 h-3" />
                    <span>Terbuka</span>
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center space-x-1">
                    <Lock className="w-3 h-3" />
                    <span>Terkunci Standar</span>
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-slate-300">
                Sistem aktivasi jarak jauh untuk penggunaan lintas sekolah oleh Pengembang (Susilo Fitri Yatmoko)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigasi */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 pt-2 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('activate')}
            className={`pb-2.5 px-3 border-b-2 transition-all flex items-center space-x-1.5 cursor-pointer ${
              activeTab === 'activate'
                ? 'border-blue-600 text-blue-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Aktivasi Lisensi Sekolah Pemohon</span>
          </button>
          <button
            onClick={() => setActiveTab('developer')}
            className={`pb-2.5 px-3 border-b-2 transition-all flex items-center space-x-1.5 cursor-pointer ${
              activeTab === 'developer'
                ? 'border-indigo-600 text-indigo-700 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Generator Kunci (Khusus Pengembang)</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-700">
          {activeTab === 'activate' ? (
            <div className="space-y-5">
              {/* Status Banner */}
              {licenseData.isUnlocked ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-emerald-900">
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-emerald-950">
                        Lisensi Resmi Aktif & Terbuka
                      </h4>
                      <p className="text-xs text-emerald-800 mt-0.5">
                        {licenseData.isFullUnlock
                          ? 'Aplikasi ini telah terbuka penuh (Full Unlock). Anda bebas mengubah nama sekolah ke nama apa pun.'
                          : `Aplikasi ini berlisensi resmi untuk "${licenseData.unlockedSchoolName}".`}
                      </p>
                      <p className="text-[10px] text-emerald-600 mt-1 font-mono">
                        Kunci: {licenseData.licenseKey} • Diaktifkan pada: {new Date(licenseData.activatedAt).toLocaleDateString('id-ID')}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleDeactivate}
                    className="px-3 py-1.5 bg-white hover:bg-red-50 text-red-600 border border-red-200 rounded-lg text-xs font-semibold shrink-0 transition-colors cursor-pointer"
                  >
                    Kunci Kembali ke Standar
                  </button>
                </div>
              ) : (
                <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 text-amber-900 flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="leading-relaxed">
                    <strong className="block font-bold text-xs text-amber-950 mb-0.5">
                      Nama Sekolah Terkunci Bawaan: "SD Negeri 3 Loloan Timur"
                    </strong>
                    Untuk menggunakan aplikasi rapor ini di sekolah lain secara resmi, silakan hubungi Pengembang untuk mendapatkan <strong>Kode Lisensi Buka Kunci</strong>. Kunci ini bekerja 100% offline tanpa perlu koneksi internet.
                  </div>
                </div>
              )}

              {/* Alert Pesan Hasil */}
              {activationMessage && (
                <div
                  className={`p-3.5 rounded-xl border flex items-start space-x-2.5 animate-fade-in ${
                    activationMessage.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-red-50 border-red-200 text-red-900'
                  }`}
                >
                  {activationMessage.type === 'success' ? (
                    <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  )}
                  <div className="text-xs font-medium">{activationMessage.text}</div>
                </div>
              )}

              {/* Alur 3 Langkah Aktivasi */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4.5 space-y-4">
                <h4 className="font-bold text-slate-900 text-xs flex items-center space-x-1.5 uppercase tracking-wide">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  <span>Langkah Permintaan & Aktivasi Buka Kunci:</span>
                </h4>

                {/* Step 1: ID Perangkat */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="font-semibold text-slate-700">
                      1. ID Instalasi Perangkat Ini:
                    </label>
                    <span className="text-[10px] text-slate-400">Kode Unik Komputer</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      readOnly
                      value={installId}
                      className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono font-bold text-blue-800 text-xs select-all shadow-2xs"
                    />
                    <button
                      type="button"
                      onClick={handleCopyInstallId}
                      className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded-lg flex items-center space-x-1 transition-colors cursor-pointer"
                      title="Salin ID"
                    >
                      {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId ? 'Tersalin' : 'Salin'}</span>
                    </button>
                  </div>
                </div>

                {/* Step 2: Nama Sekolah */}
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-700 block">
                    2. Nama Sekolah yang Ingin Diaktifkan:
                  </label>
                  <input
                    type="text"
                    value={targetSchoolName}
                    onChange={(e) => setTargetSchoolName(e.target.value)}
                    placeholder="Contoh: SD Negeri 1 Melaya"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <div className="flex justify-between items-center pt-1">
                    <p className="text-[10px] text-slate-500">
                      Nama ini yang akan didaftarkan ke pengembang untuk pembuatan kunci.
                    </p>
                    <button
                      type="button"
                      onClick={handleSendWhatsAppRequest}
                      className="inline-flex items-center space-x-1.5 text-emerald-700 hover:text-emerald-800 font-bold text-[11px] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                    >
                      <Send className="w-3 h-3" />
                      <span>Kirim ke Pengembang via WhatsApp</span>
                    </button>
                  </div>
                </div>

                {/* Step 3: Masukkan Kode Lisensi */}
                <form onSubmit={handleActivate} className="pt-2 border-t border-slate-200/80 space-y-3">
                  <label className="font-semibold text-slate-700 block">
                    3. Masukkan Kode Lisensi dari Pengembang:
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={inputLicenseKey}
                      onChange={(e) => setInputLicenseKey(e.target.value.toUpperCase())}
                      placeholder="Format: LIC-XXXX-YYYY-ZZZZ-WWWW atau FULL-..."
                      className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg font-mono font-bold text-xs uppercase tracking-wider text-slate-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors flex items-center justify-center space-x-1.5 cursor-pointer shadow-xs"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Aktifkan Lisensi Sekarang</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Info Pengembang */}
              <div className="bg-white border border-slate-200 rounded-xl p-3.5 flex items-center justify-between text-[11px] text-slate-500">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold">
                    Y
                  </div>
                  <div>
                    <span className="font-bold text-slate-800">Susilo Fitri Yatmoko, M.Pd.</span> (Pengembang Aplikasi)
                    <span className="block text-[10px] text-slate-400">SD Negeri 3 Loloan Timur • Jembrana, Bali</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('developer')}
                  className="text-blue-600 hover:underline font-semibold cursor-pointer"
                >
                  Mode Pengembang &rarr;
                </button>
              </div>
            </div>
          ) : (
            /* Tab Mode Developer (Generator Kunci) */
            <div className="space-y-5">
              {!isDevAuthenticated ? (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 max-w-md mx-auto text-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center mx-auto">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">
                      Otentikasi Pengembang (Developer Only)
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      Halaman ini digunakan oleh <strong>Susilo Fitri Yatmoko</strong> untuk menerbitkan kode lisensi jarak jauh untuk sekolah lain.
                    </p>
                  </div>

                  <form onSubmit={handleCheckDevPin} className="space-y-3">
                    <input
                      type="password"
                      autoFocus
                      value={devPin}
                      onChange={(e) => setDevPin(e.target.value)}
                      placeholder="Masukkan PIN Developer"
                      className="w-full px-3 py-2 text-center text-sm border border-slate-300 rounded-lg tracking-widest font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                    {devPinError && (
                      <p className="text-xs text-red-600 font-medium">{devPinError}</p>
                    )}
                    <button
                      type="submit"
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition-colors cursor-pointer text-xs"
                    >
                      Buka Akses Generator
                    </button>
                  </form>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="bg-indigo-50/80 border border-indigo-200 rounded-xl p-4 text-indigo-950 flex items-start space-x-3">
                    <Sparkles className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                    <div className="leading-relaxed">
                      <strong className="block text-xs font-bold mb-0.5">
                        Generator Kunci Lisensi Jarak Jauh (Resmi)
                      </strong>
                      Masukkan ID Instalasi yang dikirimkan oleh sekolah pemohon via WhatsApp dan tentukan nama sekolah yang diizinkan. Kunci terenkripsi matematis yang dihasilkan hanya akan bisa dipakai di komputer sekolah tersebut.
                    </div>
                  </div>

                  <form onSubmit={handleGenerateKey} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-xs">
                    <div className="space-y-1.5">
                      <label className="font-semibold text-slate-800 block">
                        ID Perangkat Pemohon (Dari WhatsApp):
                      </label>
                      <input
                        type="text"
                        required
                        value={genInstallId}
                        onChange={(e) => setGenInstallId(e.target.value.toUpperCase())}
                        placeholder="Contoh: INST-A1B2-C3D4-E5F6"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold text-xs uppercase focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-semibold text-slate-800 block">
                        Tipe Lisensi Buka Kunci:
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <label
                          className={`p-3 rounded-lg border text-left cursor-pointer flex items-start space-x-2 transition-all ${
                            genType === 'specific'
                              ? 'border-indigo-600 bg-indigo-50/60 font-bold text-indigo-900'
                              : 'border-slate-200 bg-slate-50/50 text-slate-700'
                          }`}
                        >
                          <input
                            type="radio"
                            name="genType"
                            checked={genType === 'specific'}
                            onChange={() => setGenType('specific')}
                            className="mt-0.5 text-indigo-600"
                          />
                          <div>
                            <span className="block text-xs">Kunci Khusus Nama Sekolah Ini</span>
                            <span className="text-[10px] text-slate-500 font-normal">
                              Hanya bisa ganti ke nama sekolah yang didaftarkan (Paling Aman).
                            </span>
                          </div>
                        </label>

                        <label
                          className={`p-3 rounded-lg border text-left cursor-pointer flex items-start space-x-2 transition-all ${
                            genType === 'full'
                              ? 'border-indigo-600 bg-indigo-50/60 font-bold text-indigo-900'
                              : 'border-slate-200 bg-slate-50/50 text-slate-700'
                          }`}
                        >
                          <input
                            type="radio"
                            name="genType"
                            checked={genType === 'full'}
                            onChange={() => setGenType('full')}
                            className="mt-0.5 text-indigo-600"
                          />
                          <div>
                            <span className="block text-xs">Kunci Bebas Penuh (Full Master)</span>
                            <span className="text-[10px] text-slate-500 font-normal">
                              Bisa ganti ke nama sekolah apa saja secara bebas tanpa batasan.
                            </span>
                          </div>
                        </label>
                      </div>
                    </div>

                    {genType === 'specific' && (
                      <div className="space-y-1.5">
                        <label className="font-semibold text-slate-800 block">
                          Nama Sekolah yang Diizinkan:
                        </label>
                        <input
                          type="text"
                          required={genType === 'specific'}
                          value={genSchoolName}
                          onChange={(e) => setGenSchoolName(e.target.value)}
                          placeholder="Contoh: SD Negeri 1 Melaya"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                        />
                      </div>
                    )}

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition-colors flex items-center justify-center space-x-2 cursor-pointer shadow-xs"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Terbitkan Kode Lisensi Sekarang</span>
                    </button>
                  </form>

                  {/* Hasil Kode Lisensi */}
                  {generatedKey && (
                    <div className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-xl p-5 text-white space-y-3.5 shadow-md border border-indigo-900 animate-fade-in">
                      <div className="flex items-center justify-between border-b border-indigo-800/80 pb-2">
                        <span className="text-xs font-bold text-indigo-200 uppercase tracking-wider">
                          Kode Lisensi Berhasil Dibuat:
                        </span>
                        <span className="text-[10px] px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full font-semibold">
                          Siap Dikirim
                        </span>
                      </div>

                      <div className="bg-black/40 border border-indigo-500/40 rounded-lg p-3 flex items-center justify-between">
                        <span className="font-mono text-sm sm:text-base font-extrabold tracking-widest text-amber-300 select-all">
                          {generatedKey}
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyGeneratedKey}
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-md transition-colors flex items-center space-x-1 cursor-pointer"
                        >
                          {copiedGenKey ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedGenKey ? 'Tersalin' : 'Salin Kode'}</span>
                        </button>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleCopyWhatsAppReply}
                          className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition-colors flex items-center justify-center space-x-2 cursor-pointer shadow-xs"
                        >
                          {copiedWaMessage ? <Check className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                          <span>{copiedWaMessage ? 'Pesan WhatsApp Tersalin!' : 'Salin Format Pesan WhatsApp Lengkap'}</span>
                        </button>

                        {/* Quick test if target device is this computer */}
                        {genInstallId.trim().toUpperCase() === installId.toUpperCase() && (
                          <button
                            type="button"
                            onClick={() => {
                              const res = activateSchoolLicense(generatedKey, genSchoolName.trim());
                              if (res.success) {
                                setLicenseData(getSchoolLicenseData());
                                onLicenseChanged(genType === 'specific' ? genSchoolName.trim() : undefined);
                                alert('Lisensi langsung berhasil diaktifkan pada perangkat ini!');
                              }
                            }}
                            className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                          >
                            Terapkan ke Laptop Ini Langsung
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Modal */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>Pengembang Resmi: Susilo Fitri Yatmoko</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmDeactivateOpen}
        title="Konfirmasi Kunci Ulang Nama Sekolah"
        description='Kembalikan nama sekolah ke standar resmi "SD Negeri 3 Loloan Timur" dan kunci kembali?'
        confirmLabel="Kunci Kembali"
        variant="warning"
        onConfirm={confirmDeactivate}
        onCancel={() => setConfirmDeactivateOpen(false)}
      />
    </div>
  );
};
