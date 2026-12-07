/**
 * Sistem Lisensi dan Manajemen Buka Kunci Nama Sekolah Jarak Jauh
 * Pengembang: Susilo Fitri Yatmoko (SD Negeri 3 Loloan Timur)
 */

export interface SchoolLicenseData {
  installationId: string;
  isUnlocked: boolean;
  unlockedSchoolName?: string; // Jika diisi, terkunci khusus ke nama sekolah ini
  isFullUnlock?: boolean; // Jika true, bisa ganti nama sekolah apa saja secara bebas
  licenseKey: string;
  activatedAt: string;
  issuedTo?: string;
}

export const INSTALLATION_ID_STORAGE_KEY = 'RAPOR_INSTALLATION_ID_V1';
export const LICENSE_STORAGE_KEY = 'RAPOR_SCHOOL_LICENSE_V1';

const LICENSE_SALT = 'SDN3_LOLOAN_TIMUR_YATMOKO_LICENSE_SALT_KEY_2026';
export const DEFAULT_LOCKED_SCHOOL_NAME = 'SD Negeri 3 Loloan Timur';

// Developer master password / PIN untuk membuka Developer License Generator
export const DEVELOPER_PINS = ['yatmoko21', '1988', '2105'];

/**
 * Fast synchronous SHA-256 implementation
 */
function sha256Sync(ascii: string): string {
  function rightRotate(value: number, amount: number) {
    return (value >>> amount) | (value << (32 - amount));
  }

  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let lengthProperty = 'length';
  let i = 0;
  let j = 0;
  let result = '';

  const words: number[] = [];
  const asciiBitLength = ascii[lengthProperty] * 8;

  let hash = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];

  const k = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];

  let compositeClearHex = '';
  words[asciiBitLength >> 5] |= 0x80 << (24 - (asciiBitLength % 32));
  words[(((asciiBitLength + 64) >> 9) << 4) + 15] = asciiBitLength;

  for (i = 0; i < ascii[lengthProperty]; i++) {
    words[i >> 2] |= ascii.charCodeAt(i) << (24 - (i % 4) * 8);
  }

  for (i = 0; i < words[lengthProperty]; i += 16) {
    const w = words.slice(i, i + 16);
    const oldHash = hash.slice(0);

    for (j = 0; j < 64; j++) {
      let w15 = w[j - 15];
      let w2 = w[j - 2];

      const s0 = rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3);
      const s1 = rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10);

      const ch = (hash[4] & hash[5]) ^ (~hash[4] & hash[6]);
      const maj = (hash[0] & hash[1]) ^ (hash[0] & hash[2]) ^ (hash[1] & hash[2]);
      const temp1 =
        hash[7] +
        (rightRotate(hash[4], 6) ^ rightRotate(hash[4], 11) ^ rightRotate(hash[4], 25)) +
        ch +
        k[j] +
        (w[j] = j < 16 ? w[j] : (w[j - 16] + s0 + w[j - 7] + s1) | 0);
      const temp2 =
        (rightRotate(hash[0], 2) ^ rightRotate(hash[0], 13) ^ rightRotate(hash[0], 22)) +
        maj;

      hash = [(temp1 + temp2) | 0, hash[0], hash[1], hash[2], (hash[3] + temp1) | 0, hash[4], hash[5], hash[6]];
    }

    for (j = 0; j < 8; j++) {
      hash[j] = (hash[j] + oldHash[j]) | 0;
    }
  }

  for (i = 0; i < 8; i++) {
    for (j = 3; j >= 0; j--) {
      const b = (hash[i] >> (8 * j)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }

  return result;
}

/**
 * Format string hex hash menjadi format token lisensi (contoh: LIC-A891-B4C2-9E10-77FD)
 */
function formatTokenFromHash(hexHash: string, prefix: 'LIC' | 'FULL' = 'LIC'): string {
  const clean = hexHash.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const p1 = clean.slice(0, 4);
  const p2 = clean.slice(4, 8);
  const p3 = clean.slice(8, 12);
  const p4 = clean.slice(12, 16);
  return `${prefix}-${p1}-${p2}-${p3}-${p4}`;
}

/**
 * Dapatkan atau buat ID Instalasi unik perangkat komputer ini.
 * ID ini tidak berubah selama browser/komputer ini digunakan.
 */
export function getOrCreateInstallationId(): string {
  try {
    const existing = localStorage.getItem(INSTALLATION_ID_STORAGE_KEY);
    if (existing && existing.startsWith('INST-')) {
      return existing;
    }

    // Buat ID baru berbasis random + timestamp
    const randPart = Math.random().toString(36).substring(2, 10).toUpperCase();
    const timePart = Date.now().toString(36).substring(4).toUpperCase();
    const cleanId = `INST-${randPart.slice(0, 4)}-${randPart.slice(4, 8)}-${timePart.slice(0, 4)}`.toUpperCase();
    localStorage.setItem(INSTALLATION_ID_STORAGE_KEY, cleanId);
    return cleanId;
  } catch {
    return 'INST-8A91-D3C4-E5F6';
  }
}

/**
 * Ambil status lisensi aktif dari localStorage
 */
export function getSchoolLicenseData(): SchoolLicenseData {
  const installId = getOrCreateInstallationId();
  try {
    const raw = localStorage.getItem(LICENSE_STORAGE_KEY);
    if (!raw) {
      return {
        installationId: installId,
        isUnlocked: false,
        licenseKey: '',
        activatedAt: '',
      };
    }
    const parsed = JSON.parse(raw) as SchoolLicenseData;
    // Verifikasi kembali apakah lisensi ini valid untuk instalasi ini
    if (parsed.isUnlocked && parsed.licenseKey) {
      const verify = verifyLicenseKey(installId, parsed.licenseKey, parsed.unlockedSchoolName);
      if (verify.isValid) {
        return {
          ...parsed,
          installationId: installId,
          isUnlocked: true,
          isFullUnlock: verify.isFullUnlock,
          unlockedSchoolName: verify.isFullUnlock ? parsed.unlockedSchoolName : (verify.schoolName || parsed.unlockedSchoolName),
        };
      }
    }
    return {
      installationId: installId,
      isUnlocked: false,
      licenseKey: '',
      activatedAt: '',
    };
  } catch {
    return {
      installationId: installId,
      isUnlocked: false,
      licenseKey: '',
      activatedAt: '',
    };
  }
}

/**
 * Cek apakah saat ini nama sekolah boleh diganti atau sedang terbuka
 */
export function isSchoolNameUnlocked(): boolean {
  const lic = getSchoolLicenseData();
  return lic.isUnlocked;
}

/**
 * Cek nama sekolah resmi yang diizinkan untuk instalasi ini
 */
export function getAllowedSchoolName(): string | null {
  const lic = getSchoolLicenseData();
  if (!lic.isUnlocked) {
    return DEFAULT_LOCKED_SCHOOL_NAME;
  }
  if (lic.isFullUnlock) {
    return null; // Bebas apa saja
  }
  return lic.unlockedSchoolName || null;
}

/**
 * Generator Kunci Lisensi Khusus Nama Sekolah Tertentu
 * (Digunakan oleh Anda/Developer untuk membuat kode)
 */
export function generateLicenseKeyForSchool(installationId: string, schoolName: string): string {
  const cleanInstall = installationId.trim().toUpperCase();
  const cleanSchool = schoolName.trim().toUpperCase();
  const input = `${LICENSE_SALT}::${cleanInstall}::${cleanSchool}`;
  const hash = sha256Sync(input);
  return formatTokenFromHash(hash, 'LIC');
}

/**
 * Generator Kunci Lisensi Terbuka Penuh (Full Master Unlock untuk 1 ID instalasi)
 * (Digunakan jika Anda ingin membebaskan sekolah tersebut ganti nama sekolah apa saja kapan pun)
 */
export function generateFullUnlockKey(installationId: string): string {
  const cleanInstall = installationId.trim().toUpperCase();
  const input = `${LICENSE_SALT}::${cleanInstall}::FULL_MASTER_UNLOCK_ALL_SCHOOLS`;
  const hash = sha256Sync(input);
  return formatTokenFromHash(hash, 'FULL');
}

/**
 * Verifikasi apakah kode lisensi yang dimasukkan valid
 */
export function verifyLicenseKey(
  installationId: string,
  enteredKey: string,
  targetSchoolName?: string
): { isValid: boolean; isFullUnlock?: boolean; schoolName?: string; message: string } {
  const cleanInstall = installationId.trim().toUpperCase();
  const cleanKey = enteredKey.trim().toUpperCase();

  if (!cleanKey) {
    return { isValid: false, message: 'Kunci lisensi tidak boleh kosong.' };
  }

  // 1. Cek apakah ini Full Master Unlock Key
  const fullExpected = generateFullUnlockKey(cleanInstall);
  if (cleanKey === fullExpected) {
    return {
      isValid: true,
      isFullUnlock: true,
      message: 'Kunci Terbuka Penuh (Full Unlock) Valid! Anda dapat mengubah nama sekolah ke nama apa saja.',
    };
  }

  // 2. Cek apakah ini Kunci Khusus Nama Sekolah Tertentu
  if (targetSchoolName && targetSchoolName.trim()) {
    const cleanSchool = targetSchoolName.trim().toUpperCase();
    const schoolExpected = generateLicenseKeyForSchool(cleanInstall, cleanSchool);
    if (cleanKey === schoolExpected) {
      return {
        isValid: true,
        isFullUnlock: false,
        schoolName: targetSchoolName.trim(),
        message: `Kunci Valid! Nama sekolah resmi berhasil dibuka untuk "${targetSchoolName.trim()}".`,
      };
    }
  }

  return {
    isValid: false,
    message: 'Kunci lisensi tidak cocok dengan ID Perangkat atau Nama Sekolah yang diajukan.',
  };
}

/**
 * Simpan dan aktifkan lisensi ke dalam perangkat
 */
export function activateSchoolLicense(
  licenseKey: string,
  targetSchoolName?: string
): { success: boolean; message: string; license?: SchoolLicenseData } {
  const installId = getOrCreateInstallationId();
  const verification = verifyLicenseKey(installId, licenseKey, targetSchoolName);

  if (!verification.isValid) {
    return { success: false, message: verification.message };
  }

  const newLicense: SchoolLicenseData = {
    installationId: installId,
    isUnlocked: true,
    isFullUnlock: Boolean(verification.isFullUnlock),
    unlockedSchoolName: verification.isFullUnlock ? (targetSchoolName?.trim() || undefined) : verification.schoolName,
    licenseKey: licenseKey.trim().toUpperCase(),
    activatedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(LICENSE_STORAGE_KEY, JSON.stringify(newLicense));
    return {
      success: true,
      message: verification.message,
      license: newLicense,
    };
  } catch (err) {
    return { success: false, message: 'Gagal menyimpan lisensi ke memori lokal.' };
  }
}

/**
 * Hapus / Reset Lisensi (kembalikan ke SD Negeri 3 Loloan Timur terkunci)
 */
export function deactivateSchoolLicense(): void {
  try {
    localStorage.removeItem(LICENSE_STORAGE_KEY);
  } catch {
    // ignore
  }
}
