import { TeacherEmploymentStatus, TeacherInfo } from '../types';

export function getTeacherNipLabel(statusKepegawaian?: TeacherEmploymentStatus): 'NIP' | 'NIPPPK' {
  return statusKepegawaian === 'PPPK' ? 'NIPPPK' : 'NIP';
}

export function formatTeacherNip(
  teacher: Pick<TeacherInfo, 'nip' | 'statusKepegawaian'>,
  fallback = '-'
): string {
  const label = getTeacherNipLabel(teacher.statusKepegawaian);
  return `${label}. ${teacher.nip || fallback}`;
}
