import {
  FullAppDatabase,
  ScoresDatabase,
  CocurricularDatabase,
  ExtracurricularDatabase,
  AttendanceDatabase,
  TeacherNotesDatabase,
  PromotionDatabase,
} from '../types';
import { calculateNilaiAkhir, generateCompetencyDescription } from './competencyGenerator';

/**
 * Menghapus siswa beserta seluruh data nilai, kokurikuler, ekskul, absensi,
 * catatan wali kelas, dan status kenaikan kelas terkait.
 */
export function deleteStudentCascade(
  db: FullAppDatabase,
  studentId: string
): FullAppDatabase {
  const students = db.students.filter((s) => s.id !== studentId);

  const scores: ScoresDatabase = { ...db.scores };
  const cocurricular: CocurricularDatabase = { ...db.cocurricular };
  const extracurricular: ExtracurricularDatabase = { ...db.extracurricular };
  const attendance: AttendanceDatabase = { ...db.attendance };
  const teacherNotes: TeacherNotesDatabase = { ...db.teacherNotes };

  for (const semKey of Object.keys(scores)) {
    const sem = Number(semKey);
    if (scores[sem] && studentId in scores[sem]) {
      const semCopy = { ...scores[sem] };
      delete semCopy[studentId];
      scores[sem] = semCopy;
    }
  }

  for (const semKey of Object.keys(cocurricular)) {
    const sem = Number(semKey);
    const project = cocurricular[sem];
    if (project?.capaianSiswa && studentId in project.capaianSiswa) {
      const capaianCopy = { ...project.capaianSiswa };
      delete capaianCopy[studentId];
      cocurricular[sem] = { ...project, capaianSiswa: capaianCopy };
    }
  }

  for (const semKey of Object.keys(extracurricular)) {
    const sem = Number(semKey);
    if (extracurricular[sem] && studentId in extracurricular[sem]) {
      const semCopy = { ...extracurricular[sem] };
      delete semCopy[studentId];
      extracurricular[sem] = semCopy;
    }
  }

  for (const semKey of Object.keys(attendance)) {
    const sem = Number(semKey);
    if (attendance[sem] && studentId in attendance[sem]) {
      const semCopy = { ...attendance[sem] };
      delete semCopy[studentId];
      attendance[sem] = semCopy;
    }
  }

  for (const semKey of Object.keys(teacherNotes)) {
    const sem = Number(semKey);
    if (teacherNotes[sem] && studentId in teacherNotes[sem]) {
      const semCopy = { ...teacherNotes[sem] };
      delete semCopy[studentId];
      teacherNotes[sem] = semCopy;
    }
  }

  const promotions: PromotionDatabase = { ...db.promotions };
  if (studentId in promotions) {
    delete promotions[studentId];
  }

  return {
    ...db,
    students,
    scores,
    cocurricular,
    extracurricular,
    attendance,
    teacherNotes,
    promotions,
  };
}

/**
 * Menghapus mata pelajaran beserta seluruh lingkup materi dan nilai terkait di semua semester.
 */
export function deleteSubjectCascade(
  db: FullAppDatabase,
  subjectId: string
): FullAppDatabase {
  const subjects = db.subjects
    .filter((s) => s.id !== subjectId)
    .map((s, idx) => ({ ...s, no: idx + 1 }));

  const learningScopes = db.learningScopes.filter((lm) => lm.subjectId !== subjectId);

  const scores: ScoresDatabase = { ...db.scores };
  for (const semKey of Object.keys(scores)) {
    const sem = Number(semKey);
    const semScores = scores[sem];
    if (!semScores) continue;

    const updatedSemScores: typeof semScores = {};
    for (const studentId of Object.keys(semScores)) {
      const studentMap = { ...semScores[studentId] };
      if (subjectId in studentMap) {
        delete studentMap[subjectId];
      }
      updatedSemScores[studentId] = studentMap;
    }
    scores[sem] = updatedSemScores;
  }

  return {
    ...db,
    subjects,
    learningScopes,
    scores,
  };
}

/**
 * Menghapus lingkup materi beserta skor terkait pada seluruh siswa,
 * sekaligus menghitung ulang nilai akhir dan deskripsi capaian kompetensi otomatis.
 */
export function deleteLearningScopeCascade(
  db: FullAppDatabase,
  scopeId: string
): FullAppDatabase {
  const targetScope = db.learningScopes.find((lm) => lm.id === scopeId);
  const learningScopes = db.learningScopes.filter((lm) => lm.id !== scopeId);

  if (!targetScope) {
    return { ...db, learningScopes };
  }

  const { semester, subjectId } = targetScope;
  const subject = db.subjects.find((s) => s.id === subjectId);
  const remainingScopesForSubject = learningScopes.filter(
    (lm) => lm.subjectId === subjectId && lm.semester === semester && lm.isActive
  );
  const scoreFormat = db.reportSettings?.formatNilai || 'desimal_2';

  const scores: ScoresDatabase = { ...db.scores };
  const semScores = scores[semester];

  if (semScores) {
    const updatedSemScores: typeof semScores = {};

    for (const studentId of Object.keys(semScores)) {
      const studentMap = { ...semScores[studentId] };
      const existingRec = studentMap[subjectId];

      if (existingRec) {
        const updatedScoresMap = { ...existingRec.scores };
        delete updatedScoresMap[scopeId];

        const hasRemainingValues = remainingScopesForSubject.some(
          (lm) =>
            updatedScoresMap[lm.id] !== null &&
            updatedScoresMap[lm.id] !== undefined &&
            !isNaN(Number(updatedScoresMap[lm.id]))
        );

        if (!hasRemainingValues && remainingScopesForSubject.length === 0) {
          delete studentMap[subjectId];
        } else {
          const newNilaiAkhir = calculateNilaiAkhir(
            remainingScopesForSubject,
            updatedScoresMap,
            scoreFormat
          );
          const studentObj = db.students.find((st) => st.id === studentId);
          const newDesc = existingRec.isManualDescription
            ? existingRec.capaianKompetensi
            : newNilaiAkhir !== null && subject
              ? generateCompetencyDescription(
                  subject.nama,
                  subject.kktp,
                  remainingScopesForSubject,
                  updatedScoresMap,
                  existingRec.descVariationIndex ?? studentObj?.noUrut ?? 1
                )
              : '';

          studentMap[subjectId] = {
            ...existingRec,
            scores: updatedScoresMap,
            nilaiAkhir: newNilaiAkhir,
            capaianKompetensi: newDesc,
          };
        }
      }

      updatedSemScores[studentId] = studentMap;
    }

    scores[semester] = updatedSemScores;
  }

  return {
    ...db,
    learningScopes,
    scores,
  };
}

/**
 * Menghapus jenis ekstrakurikuler dari daftar master sekaligus membersihkan
 * catatan ekstrakurikuler siswa yang menggunakan ID tersebut di semua semester.
 */
export function deleteExtracurricularTypeCascade(
  db: FullAppDatabase,
  ekskulId: string
): FullAppDatabase {
  const extracurricularList = db.extracurricularList.filter((e) => e.id !== ekskulId);
  const extracurricular: ExtracurricularDatabase = { ...db.extracurricular };

  for (const semKey of Object.keys(extracurricular)) {
    const sem = Number(semKey);
    const semExtra = extracurricular[sem];
    if (!semExtra) continue;

    const updatedSemExtra: typeof semExtra = {};
    for (const studentId of Object.keys(semExtra)) {
      updatedSemExtra[studentId] = (semExtra[studentId] || []).filter(
        (rec) => rec.ekskulId !== ekskulId
      );
    }
    extracurricular[sem] = updatedSemExtra;
  }

  return {
    ...db,
    extracurricularList,
    extracurricular,
  };
}
