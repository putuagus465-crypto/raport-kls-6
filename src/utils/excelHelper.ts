import * as XLSX from 'xlsx';
import { getTeacherNipLabel } from './teacherHelper';
import {
  Student,
  Subject,
  LingkupMateri,
  ScoresDatabase,
  SchoolInfo,
  TeacherInfo,
  ClassInfo,
  ReportSettings,
} from '../types';
import { formatBirthDate, normalizeDateToStorage } from './dateHelper';

export function exportStudentsToExcel(students: Student[], className: string): void {
  const rows = students.map((s, idx) => ({
    'No Urut': s.noUrut || idx + 1,
    'Nama Lengkap': s.namaLengkap,
    'NIS': s.nis,
    'NISN': s.nisn,
    'Jenis Kelamin (L/P)': s.jenisKelamin,
    'Tempat Lahir': s.tempatLahir,
    'Tanggal Lahir (DD/MM/YYYY)': formatBirthDate(s.tanggalLahir),
    'Tanggal Lahir': formatBirthDate(s.tanggalLahir),
    'Agama': s.agama,
    'Alamat': s.alamat,
    'Nama Ayah': s.namaAyah,
    'Nama Ibu': s.namaIbu,
    'Nama Wali': s.namaWali || '-',
    'NIK': s.nik || '',
    'No KK': s.noKK || '',
    'Status': s.status,
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Siswa');

  const fileName = `Data_Siswa_${className.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}

export function downloadStudentImportTemplate(): void {
  const templateRows = [
    {
      'No Urut': 1,
      'Nama Lengkap': 'Contoh Siswa Pratama',
      'NIS': '2101',
      'NISN': '0123456789',
      'Jenis Kelamin (L/P)': 'L',
      'Tempat Lahir': 'Jakarta',
      'Tanggal Lahir (DD/MM/YYYY)': '12/05/2014',
      'Tanggal Lahir': '12/05/2014',
      'Agama': 'Islam',
      'Alamat': 'Jl. Pendidikan No. 10',
      'Nama Ayah': 'Bambang',
      'Nama Ibu': 'Siti',
      'Nama Wali': '-',
      'NIK': '3171051234560001',
      'No KK': '3171051234560002',
      'Status': 'Aktif',
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(templateRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Template Siswa');
  XLSX.writeFile(workbook, 'Template_Import_Siswa.xlsx');
}

export async function parseStudentsFromExcel(file: File): Promise<Partial<Student>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const rawRows: Record<string, any>[] = XLSX.utils.sheet_to_json(worksheet);

        const students: Partial<Student>[] = rawRows.map((row, idx) => {
          const nama = row['Nama Lengkap'] || row['Nama'] || row['namaLengkap'] || `Siswa ${idx + 1}`;
          const jk = String(row['Jenis Kelamin (L/P)'] || row['Jenis Kelamin'] || row['JK'] || 'L').toUpperCase().startsWith('P') ? 'P' : 'L';
          return {
            noUrut: Number(row['No Urut'] || row['No'] || idx + 1),
            namaLengkap: String(nama).trim(),
            nis: String(row['NIS'] || row['nis'] || '').trim(),
            nisn: String(row['NISN'] || row['nisn'] || '').trim(),
            jenisKelamin: jk,
            tempatLahir: String(row['Tempat Lahir'] || row['tempatLahir'] || '-').trim(),
            tanggalLahir: normalizeDateToStorage(
              row['Tanggal Lahir (DD/MM/YYYY)'] ||
              row['Tanggal Lahir'] ||
              row['Tanggal Lahir (YYYY-MM-DD)'] ||
              row['tanggalLahir'] ||
              '2014-01-01'
            ),
            agama: String(row['Agama'] || row['agama'] || 'Islam').trim(),
            alamat: String(row['Alamat'] || row['alamat'] || '-').trim(),
            namaAyah: String(row['Nama Ayah'] || row['namaAyah'] || '-').trim(),
            namaIbu: String(row['Nama Ibu'] || row['namaIbu'] || '-').trim(),
            namaWali: String(row['Nama Wali'] || row['namaWali'] || '-').trim(),
            nik: String(row['NIK'] || row['nik'] || '').trim(),
            noKK: String(row['No KK'] || row['noKK'] || '').trim(),
            status: 'Aktif',
          };
        });

        resolve(students);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
}

export interface ExcelDocumentMeta {
  school?: SchoolInfo;
  teacher?: TeacherInfo;
  classInfo?: ClassInfo;
  reportSettings?: ReportSettings;
}

function formatReportDateIndo(tanggalRapor?: string): string {
  const dateObj = tanggalRapor ? new Date(tanggalRapor) : new Date();
  if (isNaN(dateObj.getTime())) {
    return new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }
  return dateObj.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function buildKopRowsAndMerges(
  documentTitle: string,
  metaRows: (string | number)[][],
  totalCols: number,
  meta?: ExcelDocumentMeta
): { rows: (string | number)[][]; merges: XLSX.Range[] } {
  const lastCol = Math.max(totalCols - 1, 4);
  const rows: (string | number)[][] = [];
  const merges: XLSX.Range[] = [];

  const pushMergedRow = (text: string) => {
    const rowIdx = rows.length;
    rows.push([text]);
    merges.push({ s: { r: rowIdx, c: 0 }, e: { r: rowIdx, c: lastCol } });
  };

  if (meta?.school) {
    const s = meta.school;
    if (s.kabupaten) {
      pushMergedRow(`PEMERINTAH KABUPATEN / KOTA ${s.kabupaten.toUpperCase()}`);
    }
    pushMergedRow('DINAS PENDIDIKAN');
    pushMergedRow((s.namaSekolah || 'SEKOLAH DASAR').toUpperCase());

    const addrParts = [
      s.alamat,
      s.desaKelurahan,
      s.kecamatan ? `Kec. ${s.kecamatan}` : '',
      s.kabupaten,
      s.provinsi,
      s.kodePos ? `Kode Pos ${s.kodePos}` : '',
    ].filter(Boolean);
    const contactParts = [
      s.npsn ? `NPSN: ${s.npsn}` : '',
      s.email ? `Email: ${s.email}` : '',
    ].filter(Boolean);
    const fullAddrLine = [addrParts.join(', '), contactParts.join(' | ')].filter(Boolean).join(' • ');
    if (fullAddrLine) {
      pushMergedRow(fullAddrLine);
    }
    pushMergedRow('======================================================================================');
  } else {
    pushMergedRow('SD NEGERI 3 LOLOAN TIMUR');
  }

  rows.push([]);
  pushMergedRow(documentTitle);

  for (const mRow of metaRows) {
    rows.push(mRow);
  }
  rows.push([]);

  return { rows, merges };
}

function appendSignatureRows(
  aoa: (string | number)[][],
  totalCols: number,
  meta?: ExcelDocumentMeta
): void {
  const leftCol = totalCols >= 5 ? 1 : 0;
  const rightCol = Math.max(leftCol + 2, totalCols >= 6 ? totalCols - 2 : totalCols - 1);

  const makeRow = (leftText: string, rightText: string): string[] => {
    const row = new Array(Math.max(totalCols, rightCol + 1)).fill('');
    if (leftText) row[leftCol] = leftText;
    if (rightText) row[rightCol] = rightText;
    return row;
  };

  const place = meta?.reportSettings?.tempatRapor || meta?.school?.kabupaten || 'Ditetapkan di Sekolah';
  const dateStr = formatReportDateIndo(meta?.reportSettings?.tanggalRapor);
  const kepsekName = meta?.school?.namaKepalaSekolah || '..........................................';
  const kepsekNip = meta?.school?.nipKepalaSekolah ? `NIP. ${meta.school.nipKepalaSekolah}` : 'NIP. -';

  const guruName = meta?.teacher?.namaGuru || meta?.classInfo?.waliKelas || '..........................................';
  const guruNipLabel = getTeacherNipLabel(meta?.teacher?.statusKepegawaian);
  const guruNip = meta?.teacher?.nip ? `${guruNipLabel}. ${meta.teacher.nip}` : `${guruNipLabel}. -`;

  aoa.push([]);
  aoa.push(makeRow('', `${place}, ${dateStr}`));
  aoa.push(makeRow('Mengetahui,', 'Guru Kelas / Wali Kelas,'));
  aoa.push(makeRow('Kepala Sekolah,', ''));
  aoa.push([]);
  aoa.push([]);
  aoa.push([]);
  aoa.push(makeRow(kepsekName, guruName));
  aoa.push(makeRow(kepsekNip, guruNip));
}

export function exportScoresRecapToExcel(
  students: Student[],
  subjects: Subject[],
  scores: ScoresDatabase,
  semester: number,
  className: string,
  meta?: ExcelDocumentMeta
): void {
  const currentScores = scores[semester] || {};
  const activeStudents = students.filter((s) => s.status === 'Aktif');
  const activeSubjects = subjects.filter((s) => s.isActive);

  const headers: string[] = [
    'No',
    'NISN',
    'NIS',
    'Nama Siswa',
    ...activeSubjects.map((sub) => sub.nama),
    'Rata-Rata',
  ];

  const metaRows: (string | number)[][] = [
    [
      `Kelas: ${meta?.classInfo?.namaKelas || className}`,
      meta?.classInfo?.fase ? `Fase: ${meta.classInfo.fase}` : '',
      `Semester: ${semester === 1 ? '1 (Ganjil)' : '2 (Genap)'}`,
      meta?.classInfo?.tahunAjaran ? `Tahun Ajaran: ${meta.classInfo.tahunAjaran}` : '',
    ].filter(Boolean),
  ];

  const { rows: aoa, merges } = buildKopRowsAndMerges(
    'REKAPITULASI NILAI AKHIR SISWA',
    metaRows,
    headers.length,
    meta
  );

  aoa.push(headers);

  activeStudents.forEach((student, idx) => {
    const rowValues: (string | number)[] = [
      student.noUrut || idx + 1,
      student.nisn || '',
      student.nis || '',
      student.namaLengkap,
    ];

    let totalScore = 0;
    let countSubject = 0;

    for (const sub of activeSubjects) {
      const scoreObj = currentScores[student.id]?.[sub.id];
      const na = scoreObj?.nilaiAkhir ?? null;
      rowValues.push(na !== null ? na : '-');
      if (na !== null) {
        totalScore += na;
        countSubject++;
      }
    }

    rowValues.push(countSubject > 0 ? Math.round(totalScore / countSubject) : '-');
    aoa.push(rowValues);
  });

  appendSignatureRows(aoa, headers.length, meta);

  const worksheet = XLSX.utils.aoa_to_sheet(aoa);
  worksheet['!merges'] = merges;
  worksheet['!cols'] = [
    { wch: 5 },
    { wch: 14 },
    { wch: 10 },
    { wch: 28 },
    ...activeSubjects.map(() => ({ wch: 18 })),
    { wch: 12 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, `Rekap Sem ${semester}`);

  const fileName = `Rekap_Nilai_${className.replace(/\s+/g, '_')}_Sem${semester}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}

function buildSubjectScoresWorksheet(
  activeStudents: Student[],
  subject: Subject,
  subScopes: LingkupMateri[],
  currentSemesterScores: Record<string, Record<string, any>>,
  semester: number,
  className: string,
  isBlankTemplate: boolean,
  meta?: ExcelDocumentMeta
): XLSX.WorkSheet {
  const headers: string[] = ['No', 'NISN', 'NIS', 'Nama Siswa'];
  subScopes.forEach((scope) => {
    headers.push(`${scope.kode}: ${scope.judul.slice(0, 35)}`);
  });
  if (!isBlankTemplate) {
    headers.push('Nilai Akhir');
  }

  const metaRows: (string | number)[][] = [
    [
      `Mata Pelajaran: ${subject.nama}`,
      '',
      `KKTP: ${subject.kktp}`,
      `Kelas: ${meta?.classInfo?.namaKelas || className}`,
    ],
    [
      `Semester: ${semester === 1 ? '1 (Ganjil)' : '2 (Genap)'}`,
      '',
      meta?.classInfo?.tahunAjaran ? `Tahun Ajaran: ${meta.classInfo.tahunAjaran}` : '',
      meta?.teacher?.namaGuru ? `Wali Kelas: ${meta.teacher.namaGuru}` : '',
    ],
  ];

  const docTitle = isBlankTemplate
    ? 'FORMAT INPUT NILAI SUMATIF LINGKUP MATERI'
    : 'DAFTAR NILAI SUMATIF LINGKUP MATERI';

  const { rows: aoa, merges } = buildKopRowsAndMerges(docTitle, metaRows, headers.length, meta);

  aoa.push(headers);

  activeStudents.forEach((student, idx) => {
    const studentScoreRec = currentSemesterScores[student.id]?.[subject.id];
    const scoresMap = studentScoreRec?.scores || {};

    const rowValues: (string | number)[] = [
      student.noUrut || idx + 1,
      student.nisn || '',
      student.nis || '',
      student.namaLengkap,
    ];

    subScopes.forEach((scope) => {
      const val = !isBlankTemplate ? scoresMap[scope.id] : null;
      rowValues.push(val !== null && val !== undefined ? val : '');
    });

    if (!isBlankTemplate) {
      rowValues.push(studentScoreRec?.nilaiAkhir ?? '');
    }

    aoa.push(rowValues);
  });

  appendSignatureRows(aoa, headers.length, meta);

  const worksheet = XLSX.utils.aoa_to_sheet(aoa);
  worksheet['!merges'] = merges;
  worksheet['!cols'] = [
    { wch: 5 },  // No
    { wch: 14 }, // NISN
    { wch: 10 }, // NIS
    { wch: 28 }, // Nama Siswa
    ...subScopes.map(() => ({ wch: 22 })),
    ...(!isBlankTemplate ? [{ wch: 14 }] : []),
  ];

  return worksheet;
}

/**
 * Exports Excel template for a single subject with active students and its learning scopes.
 * Can be pre-filled with current scores or blank.
 */
export function exportSubjectScoresTemplateToExcel(
  students: Student[],
  subject: Subject,
  scopes: LingkupMateri[],
  scores: ScoresDatabase,
  semester: number,
  className: string,
  isBlankTemplate: boolean = false,
  meta?: ExcelDocumentMeta
): void {
  const currentScores = scores[semester] || {};
  const activeStudents = students.filter((s) => s.status === 'Aktif');

  const worksheet = buildSubjectScoresWorksheet(
    activeStudents,
    subject,
    scopes,
    currentScores,
    semester,
    className,
    isBlankTemplate,
    meta
  );

  const workbook = XLSX.utils.book_new();
  const cleanSheetName = subject.nama.slice(0, 28).replace(/[\\/?*[\]:]/g, '_');
  XLSX.utils.book_append_sheet(workbook, worksheet, cleanSheetName);

  const cleanSubjectName = subject.nama.replace(/\s+/g, '_');
  const typeStr = isBlankTemplate ? 'Template_Kosong' : 'Daftar_Nilai';
  const fileName = `${typeStr}_${cleanSubjectName}_${className.replace(/\s+/g, '_')}_Sem${semester}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}

/**
 * Exports a comprehensive Excel workbook with one sheet per active subject + recap sheet.
 */
export function exportAllSubjectsScoresWorkbook(
  students: Student[],
  subjects: Subject[],
  scopes: LingkupMateri[],
  scores: ScoresDatabase,
  semester: number,
  className: string,
  meta?: ExcelDocumentMeta
): void {
  const currentScores = scores[semester] || {};
  const activeStudents = students.filter((s) => s.status === 'Aktif');
  const activeSubjects = subjects.filter((s) => s.isActive);
  const workbook = XLSX.utils.book_new();

  // Sheet 1: Rekap Nilai Semua Mapel (dengan Kop & TTD)
  const rekapHeaders: string[] = [
    'No',
    'NISN',
    'NIS',
    'Nama Siswa',
    ...activeSubjects.map((sub) => sub.nama),
    'Rata-Rata',
  ];
  const rekapMetaRows: (string | number)[][] = [
    [
      `Kelas: ${meta?.classInfo?.namaKelas || className}`,
      meta?.classInfo?.fase ? `Fase: ${meta.classInfo.fase}` : '',
      `Semester: ${semester === 1 ? '1 (Ganjil)' : '2 (Genap)'}`,
      meta?.classInfo?.tahunAjaran ? `Tahun Ajaran: ${meta.classInfo.tahunAjaran}` : '',
    ].filter(Boolean),
  ];
  const { rows: rekapAoa, merges: rekapMerges } = buildKopRowsAndMerges(
    'REKAPITULASI NILAI SEMUA MATA PELAJARAN',
    rekapMetaRows,
    rekapHeaders.length,
    meta
  );
  rekapAoa.push(rekapHeaders);

  activeStudents.forEach((student, idx) => {
    const rowValues: (string | number)[] = [
      student.noUrut || idx + 1,
      student.nisn || '',
      student.nis || '',
      student.namaLengkap,
    ];
    let totalScore = 0;
    let countSubject = 0;

    for (const sub of activeSubjects) {
      const na = currentScores[student.id]?.[sub.id]?.nilaiAkhir ?? null;
      rowValues.push(na !== null ? na : '');
      if (na !== null) {
        totalScore += na;
        countSubject++;
      }
    }
    rowValues.push(countSubject > 0 ? Math.round(totalScore / countSubject) : '');
    rekapAoa.push(rowValues);
  });

  appendSignatureRows(rekapAoa, rekapHeaders.length, meta);

  const rekapWs = XLSX.utils.aoa_to_sheet(rekapAoa);
  rekapWs['!merges'] = rekapMerges;
  rekapWs['!cols'] = [
    { wch: 5 },
    { wch: 14 },
    { wch: 10 },
    { wch: 28 },
    ...activeSubjects.map(() => ({ wch: 18 })),
    { wch: 12 },
  ];
  XLSX.utils.book_append_sheet(workbook, rekapWs, 'Rekap Semua Mapel');

  // Sheet per active subject (masing-masing lengkap dengan Kop & TTD)
  activeSubjects.forEach((sub, subIdx) => {
    const subScopes = scopes.filter((lm) => lm.subjectId === sub.id && lm.semester === semester);
    const subWs = buildSubjectScoresWorksheet(
      activeStudents,
      sub,
      subScopes,
      currentScores,
      semester,
      className,
      false,
      meta
    );

    const shortSheetName = `${subIdx + 1}. ${sub.nama.slice(0, 24)}`.replace(/[\\/?*[\]:]/g, '_');
    XLSX.utils.book_append_sheet(workbook, subWs, shortSheetName);
  });

  const fileName = `Daftar_Nilai_Lengkap_${className.replace(/\s+/g, '_')}_Sem${semester}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}

export interface ExcelColumnHeader {
  colIndex: number;
  colLetter: string;
  label: string;
  isMetadataOrSummary: boolean;
}

export interface ParsedScoreRow {
  studentId: string;
  studentName: string;
  nisn: string;
  nis: string;
  scores: Record<string, number | null>;
  hasValidScore: boolean;
  scoreCount: number;
}

export interface ParseScoresResult {
  sheetNames: string[];
  selectedSheet: string;
  matchedSubject: Subject;
  excelColumns: ExcelColumnHeader[];
  matchedScopes: {
    id: string;
    kode: string;
    judul: string;
    colName: string;
    colIndex: number;
    colLetter: string;
    matchType: 'exact' | 'alias' | 'title' | 'positional' | 'manual';
  }[];
  unmatchedScopes: { id: string; kode: string; judul: string }[];
  studentRows: ParsedScoreRow[];
  totalStudentsWithScores: number;
  totalScoresRead: number;
  warnings: string[];
}

function colIndexToLetter(index: number): string {
  let letter = '';
  let n = index;
  while (n >= 0) {
    letter = String.fromCharCode((n % 26) + 65) + letter;
    n = Math.floor(n / 26) - 1;
  }
  return letter;
}

function isMetadataOrSummaryHeader(label: string): boolean {
  const clean = label.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!clean) return false;
  const exactSet = new Set([
    'no',
    'nourut',
    'nomor',
    'nis',
    'nisn',
    'nama',
    'namasiswa',
    'namalengkap',
    'namapesertadidik',
    'jk',
    'lp',
    'jeniskelamin',
    'nilaiakhir',
    'na',
    'ratarata',
    'rata2',
    'rerata',
    'jumlah',
    'jumlahnilai',
    'total',
    'totalnilai',
    'ranking',
    'peringkat',
    'predikat',
    'keterangan',
    'deskripsi',
    'capaian',
    'capaiankompetensi',
    'status',
  ]);
  if (exactSet.has(clean)) return true;
  if (clean.startsWith('nilaiakhir') || clean.startsWith('ratarata') || clean.startsWith('capaiankompetensi')) {
    return true;
  }
  return false;
}

function isIdentityHeader(label: string): 'no' | 'nisn' | 'nis' | 'nama' | null {
  const clean = label.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (clean === 'nisn') return 'nisn';
  if (clean === 'nis') return 'nis';
  if (clean === 'nama' || clean === 'namasiswa' || clean === 'namalengkap' || clean === 'namapesertadidik') {
    return 'nama';
  }
  if (clean === 'no' || clean === 'nourut' || clean === 'nomor') return 'no';
  return null;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseExcelScoreCell(rawVal: unknown): { valid: boolean; value: number | null; outOfRange: boolean } {
  if (rawVal === undefined || rawVal === null) {
    return { valid: false, value: null, outOfRange: false };
  }
  if (typeof rawVal === 'number') {
    if (isNaN(rawVal)) return { valid: false, value: null, outOfRange: false };
    if (rawVal >= 0 && rawVal <= 100) {
      return {
        valid: true,
        value: Math.round((rawVal + Number.EPSILON) * 100) / 100,
        outOfRange: false,
      };
    }
    return { valid: false, value: null, outOfRange: true };
  }

  const cleaned = String(rawVal)
    .replace(/\u00A0/g, ' ')
    .trim();
  if (!cleaned || cleaned === '-' || cleaned === '—' || cleaned === '.') {
    return { valid: false, value: null, outOfRange: false };
  }

  // Handle Indonesian decimal comma (e.g., "85,75")
  const normalized = cleaned.replace(',', '.');
  const num = Number(normalized);
  if (isNaN(num)) {
    return { valid: false, value: null, outOfRange: false };
  }
  if (num >= 0 && num <= 100) {
    return {
      valid: true,
      value: Math.round((num + Number.EPSILON) * 100) / 100,
      outOfRange: false,
    };
  }
  return { valid: false, value: null, outOfRange: true };
}

/**
 * Reads an uploaded Excel file into an XLSX workbook object.
 */
export async function readWorkbookFromFile(file: File): Promise<XLSX.WorkBook> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        resolve(workbook);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Parses scores from a specific sheet of a workbook for a given subject and scopes.
 */
export function parseSubjectScoresFromWorkbook(
  workbook: XLSX.WorkBook,
  sheetName: string,
  subject: Subject,
  scopes: LingkupMateri[],
  students: Student[],
  customColMap?: Record<string, number | null>
): ParseScoresResult {
  const activeStudents = students.filter((s) => s.status === 'Aktif');
  const targetSheetName = sheetName || workbook.SheetNames[0];
  const worksheet = workbook.Sheets[targetSheetName];
  const warnings: string[] = [];

  if (!worksheet) {
    throw new Error(`Lembar kerja (sheet) "${targetSheetName}" tidak ditemukan.`);
  }

  const matrix = XLSX.utils.sheet_to_json<any[]>(worksheet, { header: 1, defval: '' });
  const nonEmptyRowsExist = matrix.some((row) =>
    Array.isArray(row) && row.some((cell) => String(cell ?? '').trim() !== '')
  );
  if (!nonEmptyRowsExist) {
    throw new Error(`Lembar kerja "${targetSheetName}" kosong atau tidak memiliki data baris.`);
  }

  // 1. Auto-detect the best header row within the top 20 rows
  let headerRowIdx = 0;
  let bestHeaderScore = -1;
  const maxScanRows = Math.min(20, matrix.length);
  for (let r = 0; r < maxScanRows; r++) {
    const row = matrix[r] || [];
    let score = 0;
    let nonEmptyCells = 0;
    for (const cell of row) {
      const text = String(cell ?? '').trim();
      if (!text) continue;
      nonEmptyCells++;
      if (isIdentityHeader(text)) score += 3;
      if (/^(lm|tp|uh|ph|sumatif|materi)\s*\d+/i.test(text)) score += 2;
      if (/nilai\s*akhir/i.test(text)) score += 2;
    }
    if (score > bestHeaderScore && nonEmptyCells >= 2) {
      bestHeaderScore = score;
      headerRowIdx = r;
    }
  }

  if (bestHeaderScore <= 0) {
    const firstNonEmptyIdx = matrix.findIndex(
      (row) => Array.isArray(row) && row.some((c) => String(c ?? '').trim() !== '')
    );
    headerRowIdx = firstNonEmptyIdx >= 0 ? firstNonEmptyIdx : 0;
  }

  const primaryHeaderRow = matrix[headerRowIdx] || [];
  const nextRow = matrix[headerRowIdx + 1] || [];

  // Identify identity column indices on the primary header row
  let noColIdx = -1;
  let nisnColIdx = -1;
  let nisColIdx = -1;
  let nameColIdx = -1;

  const maxCols = Math.max(
    primaryHeaderRow.length,
    nextRow.length,
    ...matrix.slice(headerRowIdx + 1, headerRowIdx + 10).map((r) => (Array.isArray(r) ? r.length : 0))
  );

  for (let c = 0; c < primaryHeaderRow.length; c++) {
    const idType = isIdentityHeader(String(primaryHeaderRow[c] ?? '').trim());
    if (idType === 'no' && noColIdx === -1) noColIdx = c;
    if (idType === 'nisn' && nisnColIdx === -1) nisnColIdx = c;
    if (idType === 'nis' && nisColIdx === -1) nisColIdx = c;
    if (idType === 'nama' && nameColIdx === -1) nameColIdx = c;
  }

  // Check if nextRow is a 2-row merged sub-header (e.g. merged "Lingkup Materi" above "LM 1 | LM 2 | LM 3 | LM 4")
  let dataStartRowIdx = headerRowIdx + 1;
  const identityIndices = [noColIdx, nisnColIdx, nisColIdx, nameColIdx].filter((i) => i >= 0);
  const allIdentityCellsEmptyInNextRow =
    identityIndices.length > 0 &&
    identityIndices.every((idx) => String(nextRow[idx] ?? '').trim() === '');

  let subHeaderScoreCols = 0;
  for (let c = 0; c < nextRow.length; c++) {
    if (identityIndices.includes(c)) continue;
    const val = String(nextRow[c] ?? '').trim();
    if (val !== '' && (isNaN(Number(val.replace(',', '.'))) || /^(0?[1-9]|[12]\d)$/.test(val))) {
      subHeaderScoreCols++;
    }
  }
  const hasTwoRowHeader =
    allIdentityCellsEmptyInNextRow &&
    subHeaderScoreCols >= 2 &&
    headerRowIdx + 2 < matrix.length;

  if (hasTwoRowHeader) {
    dataStartRowIdx = headerRowIdx + 2;
  }

  // Build normalized excelColumns list preserving exact column index
  const excelColumns: ExcelColumnHeader[] = [];
  for (let c = 0; c < maxCols; c++) {
    const topLabel = String(primaryHeaderRow[c] ?? '').trim();
    const subLabel = hasTwoRowHeader ? String(nextRow[c] ?? '').trim() : '';
    const combinedLabel =
      subLabel && (!topLabel || topLabel.toLowerCase() !== subLabel.toLowerCase())
        ? topLabel && !/^(lingkup\s*materi|nilai\s*sumatif|sumatif)$/i.test(topLabel)
          ? `${topLabel} - ${subLabel}`
          : subLabel
        : topLabel;

    const colLetter = colIndexToLetter(c);
    const label = combinedLabel || `Kolom ${colLetter}`;
    const hasHeaderOrData =
      combinedLabel !== '' ||
      matrix.slice(dataStartRowIdx).some((r) => String(r?.[c] ?? '').trim() !== '');

    if (hasHeaderOrData) {
      excelColumns.push({
        colIndex: c,
        colLetter,
        label,
        isMetadataOrSummary: isMetadataOrSummaryHeader(label),
      });
    }
  }

  const dataRows: any[][] = [];
  for (const row of matrix.slice(dataStartRowIdx)) {
    if (!Array.isArray(row)) continue;
    const hasAnyValue = row.some((c) => String(c ?? '').trim() !== '');
    if (!hasAnyValue) continue;

    // Stop scanning if we reached the bottom signature block
    const rowJoinUpper = row
      .slice(0, Math.min(row.length, 10))
      .map((c) => String(c ?? '').trim().toUpperCase())
      .join(' ');
    if (
      rowJoinUpper.includes('MENGETAHUI') ||
      rowJoinUpper.includes('KEPALA SEKOLAH') ||
      rowJoinUpper.includes('GURU KELAS / WALI KELAS')
    ) {
      break;
    }

    // Skip summary footer rows like "RATA-RATA KELAS", "NILAI TERTINGGI", etc.
    if (nameColIdx >= 0) {
      const nm = String(row[nameColIdx] ?? '').trim().toUpperCase();
      if (
        nm === 'RATA-RATA KELAS' ||
        nm === 'NILAI TERTINGGI (MAKS)' ||
        nm === 'NILAI TERENDAH (MIN)' ||
        nm === 'RATA-RATA' ||
        nm === 'JUMLAH'
      ) {
        continue;
      }
    }
    dataRows.push(row);
  }

  if (dataRows.length === 0) {
    throw new Error(`Lembar kerja "${targetSheetName}" tidak memiliki baris data siswa.`);
  }

  // 2. Multi-pass, non-colliding column matching for each Lingkup Materi
  const usedColIndices = new Set<number>();
  const scopeMatchMap = new Map<
    string,
    {
      col: ExcelColumnHeader;
      matchType: 'exact' | 'alias' | 'title' | 'positional' | 'manual';
    }
  >();

  // 2a. Apply explicit manual column mapping first if provided
  if (customColMap) {
    for (const scope of scopes) {
      if (Object.prototype.hasOwnProperty.call(customColMap, scope.id)) {
        const chosenIdx = customColMap[scope.id];
        if (typeof chosenIdx === 'number') {
          const col = excelColumns.find((c) => c.colIndex === chosenIdx);
          if (col) {
            scopeMatchMap.set(scope.id, { col, matchType: 'manual' });
            usedColIndices.add(col.colIndex);
          }
        }
      }
    }
  }

  const isIgnoredByManual = (scopeId: string) =>
    customColMap &&
    Object.prototype.hasOwnProperty.call(customColMap, scopeId) &&
    customColMap[scopeId] === null;

  const remainingScopes = () =>
    scopes.filter((s) => !scopeMatchMap.has(s.id) && !isIgnoredByManual(s.id));

  const candidateCols = () =>
    excelColumns.filter((c) => !c.isMetadataOrSummary && !usedColIndices.has(c.colIndex));

  const getScopeCodeRegex = (kode: string): RegExp => {
    const trimmed = kode.trim();
    const m = trimmed.match(/^([A-Za-z]+)\s*0*(\d+)$/);
    if (m) {
      const prefix = escapeRegExp(m[1]);
      const num = m[2];
      // Prevent "LM 1" from matching "LM 10" or "LM 14"
      return new RegExp(`(?:^|[^A-Za-z0-9])${prefix}\\s*0*${num}(?=$|[^0-9])`, 'i');
    }
    return new RegExp(`(?:^|[^A-Za-z0-9])${escapeRegExp(trimmed)}(?=$|[^A-Za-z0-9])`, 'i');
  };

  // Pass 1: Exact code token match (e.g. "LM 4", "LM4", "LM 4: Pecahan")
  for (const scope of remainingScopes()) {
    const codeRegex = getScopeCodeRegex(scope.kode);
    const col = candidateCols().find((c) => codeRegex.test(c.label));
    if (col) {
      scopeMatchMap.set(scope.id, { col, matchType: 'exact' });
      usedColIndices.add(col.colIndex);
    }
  }

  // Pass 2: Standard numbered alternatives (TP 4, Sumatif 4, Materi 4, UH 4, PH 4, Bab 4)
  for (const scope of remainingScopes()) {
    const numMatch = scope.kode.match(/\d+/);
    if (!numMatch) continue;
    const num = String(Number(numMatch[0]));
    const aliasRegex = new RegExp(
      `(?:^|[^A-Za-z0-9])(LM|TP|SUMATIF|MATERI|LINGKUP\\s*MATERI|UH|PH|SLM|BAB|KD|NILAI(?:\\s*LM)?)\\s*0*${num}(?=$|[^0-9])`,
      'i'
    );
    const col = candidateCols().find((c) => aliasRegex.test(c.label));
    if (col) {
      scopeMatchMap.set(scope.id, { col, matchType: 'alias' });
      usedColIndices.add(col.colIndex);
    }
  }

  // Pass 3: Substantial title match (full or >= 18-char cleaned title, avoiding headers tagged with a different LM number)
  for (const scope of remainingScopes()) {
    const cleanTitle = scope.judul.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (cleanTitle.length < 8) continue;
    const scopeNumMatch = scope.kode.match(/\d+/);
    const scopeNum = scopeNumMatch ? String(Number(scopeNumMatch[0])) : null;

    const col = candidateCols().find((c) => {
      // Skip if header explicitly mentions a DIFFERENT LM/TP number
      const headerNumMatch = c.label.match(/(?:LM|TP|SUMATIF|MATERI|UH|PH)\s*0*(\d+)/i);
      if (headerNumMatch && scopeNum && String(Number(headerNumMatch[1])) !== scopeNum) {
        return false;
      }
      const cleanHeader = c.label.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (!cleanHeader) return false;
      if (cleanHeader.includes(cleanTitle)) return true;
      if (cleanTitle.length >= 18 && cleanHeader.includes(cleanTitle.slice(0, 18))) return true;
      if (cleanHeader.length >= 15 && cleanTitle.startsWith(cleanHeader)) return true;
      return false;
    });

    if (col) {
      scopeMatchMap.set(scope.id, { col, matchType: 'title' });
      usedColIndices.add(col.colIndex);
    }
  }

  // Pass 4: Bare number column header ("4", "04") after identity columns
  const maxIdentityColIdx = Math.max(noColIdx, nisnColIdx, nisColIdx, nameColIdx, -1);
  for (const scope of remainingScopes()) {
    const numMatch = scope.kode.match(/\d+/);
    if (!numMatch) continue;
    const num = String(Number(numMatch[0]));
    const bareRegex = new RegExp(`^0*${num}$`);
    const col = candidateCols().find(
      (c) => c.colIndex > maxIdentityColIdx && bareRegex.test(c.label.trim())
    );
    if (col) {
      scopeMatchMap.set(scope.id, { col, matchType: 'alias' });
      usedColIndices.add(col.colIndex);
    }
  }

  // Pass 5: Positional fallback for remaining unmatched scopes using unused score columns after student identity columns
  const summaryColIdx = excelColumns.find(
    (c) => c.colIndex > maxIdentityColIdx && c.isMetadataOrSummary
  )?.colIndex;

  const remainingForPositional = remainingScopes();
  if (remainingForPositional.length > 0) {
    const unusedScoreCols = candidateCols().filter((c) => {
      if (c.colIndex <= maxIdentityColIdx) return false;
      if (summaryColIdx !== undefined && c.colIndex >= summaryColIdx) return false;
      // Only consider columns that actually have at least one numeric cell or belong to a headerless score slot
      const hasNumericOrEmpty = dataRows.some((r) => {
        const res = parseExcelScoreCell(r[c.colIndex]);
        return res.valid;
      });
      return hasNumericOrEmpty || c.label.trim() !== '';
    });

    remainingForPositional.forEach((scope, idx) => {
      const col = unusedScoreCols[idx];
      if (col) {
        scopeMatchMap.set(scope.id, { col, matchType: 'positional' });
        usedColIndices.add(col.colIndex);
        warnings.push(
          `Kolom untuk ${scope.kode} tidak memiliki label kode yang cocok, sehingga dipetakan otomatis ke kolom ${col.colLetter} ("${col.label}"). Periksa pemetaan kolom di bawah jika perlu disesuaikan.`
        );
      }
    });
  }

  const matchedScopes: ParseScoresResult['matchedScopes'] = [];
  const unmatchedScopes: ParseScoresResult['unmatchedScopes'] = [];

  for (const scope of scopes) {
    const matched = scopeMatchMap.get(scope.id);
    if (matched) {
      matchedScopes.push({
        id: scope.id,
        kode: scope.kode,
        judul: scope.judul,
        colName: matched.col.label,
        colIndex: matched.col.colIndex,
        colLetter: matched.col.colLetter,
        matchType: matched.matchType,
      });
    } else {
      unmatchedScopes.push({
        id: scope.id,
        kode: scope.kode,
        judul: scope.judul,
      });
    }
  }

  if (unmatchedScopes.length > 0 && matchedScopes.length === 0) {
    warnings.push(
      `Kolom Lingkup Materi (${scopes.map((s) => s.kode).join(', ')}) tidak terdeteksi secara otomatis. Anda dapat memilih kolom Excel secara manual pada pemetaan di bawah.`
    );
  }

  // 3. Multi-pass, non-colliding student row matching
  const normalizedExcelRows = dataRows.map((row, rowIdx) => {
    const rawNisn = nisnColIdx >= 0 ? String(row[nisnColIdx] ?? '').trim() : '';
    const rawNis = nisColIdx >= 0 ? String(row[nisColIdx] ?? '').trim() : '';
    const rawNama = nameColIdx >= 0 ? String(row[nameColIdx] ?? '').trim() : '';
    return {
      rowIdx,
      row,
      nisn: rawNisn,
      nisnNoZero: /^\d+$/.test(rawNisn) ? rawNisn.replace(/^0+/, '') : rawNisn,
      nis: rawNis,
      nisNoZero: /^\d+$/.test(rawNis) ? rawNis.replace(/^0+/, '') : rawNis,
      namaClean: rawNama.toLowerCase().replace(/[^a-z0-9]/g, ''),
    };
  });

  const usedExcelRowIndices = new Set<number>();
  const studentRowMatch = new Map<string, (typeof normalizedExcelRows)[number]>();

  const stripZeros = (v: string) => (/^\d+$/.test(v) ? v.replace(/^0+/, '') : v);

  // Student Pass 1: Exact or leading-zero-normalized NISN
  for (const student of activeStudents) {
    const stuNisn = student.nisn.trim();
    const stuNisnNoZero = stripZeros(stuNisn);
    if (!stuNisn) continue;
    const match = normalizedExcelRows.find((r) => {
      if (usedExcelRowIndices.has(r.rowIdx) || !r.nisn) return false;
      if (r.nisn === stuNisn) return true;
      if (stuNisnNoZero.length >= 5 && r.nisnNoZero === stuNisnNoZero) return true;
      return false;
    });
    if (match) {
      studentRowMatch.set(student.id, match);
      usedExcelRowIndices.add(match.rowIdx);
    }
  }

  // Student Pass 2: Exact or leading-zero-normalized NIS
  for (const student of activeStudents) {
    if (studentRowMatch.has(student.id)) continue;
    const stuNis = student.nis.trim();
    const stuNisNoZero = stripZeros(stuNis);
    if (!stuNis) continue;
    const match = normalizedExcelRows.find((r) => {
      if (usedExcelRowIndices.has(r.rowIdx) || !r.nis) return false;
      if (r.nis === stuNis) return true;
      if (stuNisNoZero.length >= 3 && r.nisNoZero === stuNisNoZero) return true;
      return false;
    });
    if (match) {
      studentRowMatch.set(student.id, match);
      usedExcelRowIndices.add(match.rowIdx);
    }
  }

  // Student Pass 3: Exact normalized full name
  for (const student of activeStudents) {
    if (studentRowMatch.has(student.id)) continue;
    const stuNama = student.namaLengkap.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!stuNama) continue;
    const match = normalizedExcelRows.find(
      (r) => !usedExcelRowIndices.has(r.rowIdx) && r.namaClean && r.namaClean === stuNama
    );
    if (match) {
      studentRowMatch.set(student.id, match);
      usedExcelRowIndices.add(match.rowIdx);
    }
  }

  // Student Pass 4: Controlled partial name match (only among remaining unused rows, best similarity ratio)
  for (const student of activeStudents) {
    if (studentRowMatch.has(student.id)) continue;
    const stuNama = student.namaLengkap.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (stuNama.length < 5) continue;

    let bestCandidate: (typeof normalizedExcelRows)[number] | null = null;
    let bestRatio = 0;

    for (const r of normalizedExcelRows) {
      if (usedExcelRowIndices.has(r.rowIdx) || r.namaClean.length < 5) continue;
      if (r.namaClean.includes(stuNama) || stuNama.includes(r.namaClean)) {
        const minLen = Math.min(r.namaClean.length, stuNama.length);
        const maxLen = Math.max(r.namaClean.length, stuNama.length);
        const ratio = minLen / maxLen;
        if (ratio >= 0.65 && ratio > bestRatio) {
          bestRatio = ratio;
          bestCandidate = r;
        }
      }
    }

    if (bestCandidate) {
      studentRowMatch.set(student.id, bestCandidate);
      usedExcelRowIndices.add(bestCandidate.rowIdx);
    }
  }

  // 4. Extract scores using exact colIndex lookup
  let totalScoresRead = 0;
  const studentRows: ParsedScoreRow[] = [];

  for (const student of activeStudents) {
    const matched = studentRowMatch.get(student.id);
    const parsedScoresMap: Record<string, number | null> = {};
    let hasValidScore = false;
    let studentScoreCount = 0;

    if (matched) {
      for (const scope of scopes) {
        const scopeCol = scopeMatchMap.get(scope.id);
        if (!scopeCol) continue;

        const rawVal = matched.row[scopeCol.col.colIndex];
        const parsedCell = parseExcelScoreCell(rawVal);

        if (parsedCell.valid && parsedCell.value !== null) {
          parsedScoresMap[scope.id] = parsedCell.value;
          hasValidScore = true;
          studentScoreCount++;
          totalScoresRead++;
        } else if (parsedCell.outOfRange) {
          warnings.push(
            `Nilai untuk ${student.namaLengkap} pada ${scope.kode} (${rawVal}) berada di luar rentang 0-100 dan dilewati.`
          );
        }
      }
    }

    studentRows.push({
      studentId: student.id,
      studentName: student.namaLengkap,
      nisn: student.nisn,
      nis: student.nis,
      scores: parsedScoresMap,
      hasValidScore,
      scoreCount: studentScoreCount,
    });
  }

  const totalStudentsWithScores = studentRows.filter((r) => r.hasValidScore).length;

  return {
    sheetNames: workbook.SheetNames,
    selectedSheet: targetSheetName,
    matchedSubject: subject,
    excelColumns,
    matchedScopes,
    unmatchedScopes,
    studentRows,
    totalStudentsWithScores,
    totalScoresRead,
    warnings,
  };
}

export interface LegerExportStudentRow {
  noUrut: number;
  nis: string;
  nisn: string;
  namaLengkap: string;
  jenisKelamin: string;
  subjectScores: Record<string, number | null>;
  totalNilaiAkhir: number;
  rataRataNilaiAkhir: number;
  ranking: number;
}

export function exportLegerToExcel(options: {
  school: SchoolInfo;
  classInfo: ClassInfo;
  teacher: TeacherInfo;
  reportSettings: ReportSettings;
  subjects: Subject[];
  studentRows: LegerExportStudentRow[];
  semester: 1 | 2;
  stats: {
    subjectAverages: Record<string, number>;
    totalAverage: number;
    highestTotal: number;
    lowestTotal: number;
  };
}): void {
  const { school, classInfo, teacher, reportSettings, subjects, studentRows, semester, stats } = options;

  const data: (string | number)[][] = [];

  // Title rows
  data.push(['REKAPITULASI NILAI RAPOR PESERTA DIDIK (LEGER NILAI)']);
  data.push([school.namaSekolah.toUpperCase()]);
  data.push([
    `Kelas: ${classInfo.namaKelas}`,
    `Fase: ${classInfo.fase}`,
    `Semester: ${semester === 1 ? '1 (Ganjil)' : '2 (Genap)'}`,
    `Tahun Ajaran: ${classInfo.tahunAjaran}`,
  ]);
  const teacherNipLabel = getTeacherNipLabel(teacher.statusKepegawaian);
  data.push([`Wali Kelas: ${teacher.namaGuru}`, `${teacherNipLabel}: ${teacher.nip || '-'}`]);
  data.push([]); // blank row

  // Header Row 1 (Category / Column headers)
  const headers: string[] = ['No', 'NIS', 'NISN', 'Nama Siswa', 'L/P'];
  subjects.forEach((sub) => {
    headers.push(`${sub.nama} (KKTP: ${sub.kktp})`);
  });
  headers.push('Jumlah Nilai Akhir', 'Rata-Rata', 'Ranking');
  data.push(headers);

  // Student rows
  studentRows.forEach((row, idx) => {
    const rowValues: (string | number)[] = [
      row.noUrut || idx + 1,
      row.nis || '',
      row.nisn || '',
      row.namaLengkap,
      row.jenisKelamin,
    ];

    subjects.forEach((sub) => {
      const val = row.subjectScores[sub.id];
      rowValues.push(val !== null && val !== undefined ? val : '-');
    });

    rowValues.push(
      row.totalNilaiAkhir,
      Math.round((row.rataRataNilaiAkhir + Number.EPSILON) * 100) / 100,
      row.ranking
    );

    data.push(rowValues);
  });

  // Summary statistics rows
  data.push([]); // blank row

  const avgRow: (string | number)[] = ['', '', '', 'RATA-RATA KELAS', ''];
  subjects.forEach((sub) => {
    avgRow.push(stats.subjectAverages[sub.id] || '-');
  });
  avgRow.push('-', stats.totalAverage, '-');
  data.push(avgRow);

  const maxRow: (string | number)[] = ['', '', '', 'NILAI TERTINGGI (MAKS)', ''];
  subjects.forEach((sub) => {
    const scores = studentRows
      .map((r) => r.subjectScores[sub.id])
      .filter((s): s is number => s !== null && s !== undefined);
    maxRow.push(scores.length > 0 ? Math.max(...scores) : '-');
  });
  maxRow.push(stats.highestTotal, '-', '-');
  data.push(maxRow);

  const minRow: (string | number)[] = ['', '', '', 'NILAI TERENDAH (MIN)', ''];
  subjects.forEach((sub) => {
    const scores = studentRows
      .map((r) => r.subjectScores[sub.id])
      .filter((s): s is number => s !== null && s !== undefined);
    minRow.push(scores.length > 0 ? Math.min(...scores) : '-');
  });
  minRow.push(stats.lowestTotal, '-', '-');
  data.push(minRow);

  // Signatures
  data.push([]);
  data.push([]);
  data.push([
    '',
    '',
    '',
    '',
    '',
    ...subjects.slice(2).map(() => ''),
    `${reportSettings.tempatRapor || 'Ditetapkan di Sekolah'}, ${new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })}`,
  ]);
  data.push([
    '',
    '',
    'Mengetahui,',
    '',
    '',
    ...subjects.slice(2).map(() => ''),
    'Guru Kelas / Wali Kelas,',
  ]);
  data.push([
    '',
    '',
    'Kepala Sekolah',
    '',
    '',
    ...subjects.slice(2).map(() => ''),
    '',
  ]);
  data.push([]);
  data.push([]);
  data.push([
    '',
    '',
    school.namaKepalaSekolah,
    '',
    '',
    ...subjects.slice(2).map(() => ''),
    teacher.namaGuru,
  ]);
  data.push([
    '',
    '',
    `NIP. ${school.nipKepalaSekolah || '-'}`,
    '',
    '',
    ...subjects.slice(2).map(() => ''),
    `${teacherNipLabel}. ${teacher.nip || '-'}`,
  ]);

  const worksheet = XLSX.utils.aoa_to_sheet(data);

  // Set column widths
  const colWidths: { wch: number }[] = [
    { wch: 5 },  // No
    { wch: 12 }, // NIS
    { wch: 14 }, // NISN
    { wch: 30 }, // Nama
    { wch: 6 },  // L/P
  ];
  subjects.forEach(() => {
    colWidths.push({ wch: 15 });
  });
  colWidths.push({ wch: 18 }); // Jumlah
  colWidths.push({ wch: 12 }); // Rata-rata
  colWidths.push({ wch: 10 }); // Ranking
  worksheet['!cols'] = colWidths;

  const workbook = XLSX.utils.book_new();
  const safeSheetName = `Leger_${classInfo.namaKelas.replace(/\s+/g, '_')}_Sem${semester}`.slice(0, 31);
  XLSX.utils.book_append_sheet(workbook, worksheet, safeSheetName);

  const fileName = `Rekap_Nilai_Leger_${classInfo.namaKelas.replace(/\s+/g, '_')}_Semester_${semester}_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}

// ==========================================
// LINGKUP MATERI EXPORT & IMPORT
// ==========================================

export function exportLearningScopesToExcel(
  learningScopes: LingkupMateri[],
  subjects: Subject[],
  semester: 1 | 2,
  subjectFilterId?: string
): void {
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  const filteredScopes = learningScopes.filter((lm) => {
    const isSemMatch = lm.semester === semester;
    if (!isSemMatch) return false;
    if (subjectFilterId && subjectFilterId !== 'all') {
      return lm.subjectId === subjectFilterId;
    }
    return true;
  });

  // Sort by subject name, then kode
  filteredScopes.sort((a, b) => {
    const subA = subjectMap.get(a.subjectId)?.nama || '';
    const subB = subjectMap.get(b.subjectId)?.nama || '';
    if (subA !== subB) return subA.localeCompare(subB);
    return a.kode.localeCompare(b.kode, undefined, { numeric: true });
  });

  const rows = filteredScopes.map((lm, idx) => {
    const sub = subjectMap.get(lm.subjectId);
    return {
      'No': idx + 1,
      'Mata Pelajaran': sub?.nama || lm.subjectId,
      'Kode LM': lm.kode,
      'Judul / Capaian Pembelajaran': lm.judul,
      'KKTP': lm.kktp,
      'Semester': lm.semester,
      'Status': lm.isActive ? 'Aktif' : 'Non-Aktif',
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(rows);

  // Set column widths
  worksheet['!cols'] = [
    { wch: 6 },  // No
    { wch: 28 }, // Mata Pelajaran
    { wch: 12 }, // Kode LM
    { wch: 60 }, // Judul / Capaian Pembelajaran
    { wch: 10 }, // KKTP
    { wch: 12 }, // Semester
    { wch: 12 }, // Status
  ];

  const workbook = XLSX.utils.book_new();
  const sheetName = `LM_Sem_${semester}`.slice(0, 31);
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

  const subjectNamePart = subjectFilterId && subjectFilterId !== 'all'
    ? (subjectMap.get(subjectFilterId)?.nama || 'Mapel').replace(/[^a-zA-Z0-9]/g, '_')
    : 'Semua_Mapel';

  const fileName = `Lingkup_Materi_${subjectNamePart}_Sem_${semester}_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}

export function downloadLearningScopeImportTemplate(
  subjects: Subject[],
  semester: 1 | 2,
  selectedSubjectId?: string
): void {
  const activeSubjects = subjects.filter((s) => s.isActive);
  const selectedSub = activeSubjects.find((s) => s.id === selectedSubjectId) || activeSubjects[0];

  const templateRows = [
    {
      'Mata Pelajaran': selectedSub?.nama || 'Pendidikan Pancasila',
      'Kode LM': 'LM 1',
      'Judul / Capaian Pembelajaran': 'Memahami nilai-nilai Pancasila dan penerapannya dalam kehidupan sehari-hari',
      'KKTP': selectedSub?.kktp || 75,
      'Semester': semester,
    },
    {
      'Mata Pelajaran': selectedSub?.nama || 'Pendidikan Pancasila',
      'Kode LM': 'LM 2',
      'Judul / Capaian Pembelajaran': 'Mengenal norma, hak, dan kewajiban sebagai anggota keluarga dan warga sekolah',
      'KKTP': selectedSub?.kktp || 75,
      'Semester': semester,
    },
    {
      'Mata Pelajaran': activeSubjects[1]?.nama || 'Bahasa Indonesia',
      'Kode LM': 'LM 1',
      'Judul / Capaian Pembelajaran': 'Menyimak, memahami informasi teks bacaan, dan menceritakan kembali secara runut',
      'KKTP': activeSubjects[1]?.kktp || 75,
      'Semester': semester,
    },
    {
      'Mata Pelajaran': activeSubjects[2]?.nama || 'Matematika',
      'Kode LM': 'LM 1',
      'Judul / Capaian Pembelajaran': 'Memahami operasi hitung penjumlahan dan pengurangan bilangan cacah sampai 1.000',
      'KKTP': activeSubjects[2]?.kktp || 75,
      'Semester': semester,
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(templateRows);
  worksheet['!cols'] = [
    { wch: 28 }, // Mata Pelajaran
    { wch: 12 }, // Kode LM
    { wch: 65 }, // Judul / Capaian Pembelajaran
    { wch: 10 }, // KKTP
    { wch: 12 }, // Semester
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Template LM');
  XLSX.writeFile(workbook, `Template_Import_Lingkup_Materi_Sem_${semester}.xlsx`);
}

export interface ParsedLingkupMateri {
  subjectId: string;
  kode: string;
  judul: string;
  kktp: number;
  semester: 1 | 2;
  isActive: boolean;
}

export async function parseLearningScopesFromExcel(
  file: File,
  subjects: Subject[],
  currentSemester: 1 | 2,
  defaultSubjectId?: string
): Promise<ParsedLingkupMateri[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const rawRows: Record<string, any>[] = XLSX.utils.sheet_to_json(worksheet);

        const activeSubjects = subjects.filter((s) => s.isActive);
        const defaultSub = subjects.find((s) => s.id === defaultSubjectId) || activeSubjects[0];

        const findSubject = (inputName?: any): Subject => {
          if (!inputName) return defaultSub;
          const clean = String(inputName).trim().toLowerCase();

          // 1. Exact match by nama
          const exact = subjects.find((s) => s.nama.toLowerCase() === clean);
          if (exact) return exact;

          // 2. ID match
          const byId = subjects.find((s) => s.id.toLowerCase() === clean);
          if (byId) return byId;

          // 3. Partial / substring match
          const partial = subjects.find((s) => {
            const sName = s.nama.toLowerCase();
            return sName.includes(clean) || clean.includes(sName);
          });
          if (partial) return partial;

          return defaultSub;
        };

        const result: ParsedLingkupMateri[] = [];

        rawRows.forEach((row) => {
          const rawSubName =
            row['Mata Pelajaran'] ||
            row['Mapel'] ||
            row['Nama Mata Pelajaran'] ||
            row['MataPelajaran'] ||
            row['Subject'];
          const matchedSub = findSubject(rawSubName);

          const judul = String(
            row['Judul / Capaian Pembelajaran'] ||
            row['Judul Materi'] ||
            row['Judul'] ||
            row['Deskripsi'] ||
            row['Lingkup Materi'] ||
            row['Capaian Pembelajaran'] ||
            row['Materi'] ||
            row['Tujuan Pembelajaran'] ||
            ''
          ).trim();

          // Skip empty rows
          if (!judul) return;

          let kode = String(
            row['Kode LM'] ||
            row['Kode'] ||
            row['LM'] ||
            row['KodeLM'] ||
            row['Kode Materi'] ||
            ''
          ).trim();

          if (!kode) {
            const countForSub = result.filter((r) => r.subjectId === matchedSub.id).length;
            kode = `LM ${countForSub + 1}`;
          }

          const rawKktp = Number(
            row['KKTP'] || row['KKM'] || row['Nilai Minimal'] || matchedSub.kktp || 75
          );
          const kktp = isNaN(rawKktp)
            ? (matchedSub.kktp || 75)
            : Math.max(0, Math.min(100, rawKktp));

          const rawSem = Number(row['Semester'] || row['Sem'] || currentSemester);
          const sem: 1 | 2 = (rawSem === 2 || rawSem === 1) ? (rawSem as 1 | 2) : currentSemester;

          result.push({
            subjectId: matchedSub.id,
            kode,
            judul,
            kktp,
            semester: sem,
            isActive: true,
          });
        });

        resolve(result);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
}
