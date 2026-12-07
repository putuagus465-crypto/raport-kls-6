import React, { useState } from 'react';
import { Trophy, Plus, Trash2, Check, AlertCircle } from 'lucide-react';
import {
  Student,
  ExtracurricularItem,
  ExtracurricularDatabase,
  StudentExtraRecord,
} from '../types';
import { ConfirmDialog } from './ConfirmDialog';

interface ExtracurricularViewProps {
  students: Student[];
  extracurricularList: ExtracurricularItem[];
  extracurricular: ExtracurricularDatabase;
  semester: 1 | 2;
  onUpdateList: (list: ExtracurricularItem[]) => void;
  onDeleteExtracurricularType?: (ekskulId: string) => void;
  onUpdateExtracurricular: (updated: ExtracurricularDatabase) => void;
}

type PendingExtraDelete =
  | { type: 'student_record'; studentId: string; studentName: string; ekskulId: string; namaEkskul: string }
  | { type: 'master_item'; ekskulId: string; namaEkskul: string };

export const ExtracurricularView: React.FC<ExtracurricularViewProps> = ({
  students,
  extracurricularList,
  extracurricular,
  semester,
  onUpdateList,
  onDeleteExtracurricularType,
  onUpdateExtracurricular,
}) => {
  const activeStudents = students.filter((s) => s.status === 'Aktif');
  const currentSemesterExtra = extracurricular[semester] || {};

  const [newExtraName, setNewExtraName] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingExtraDelete | null>(null);

  const handleAddActivityType = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExtraName.trim()) return;
    const newItem: ExtracurricularItem = {
      id: `ex-${Date.now()}`,
      nama: newExtraName.trim(),
    };
    onUpdateList([...extracurricularList, newItem]);
    setNewExtraName('');
    setErrorMessage(null);
    setStatusMessage('Jenis ekstrakurikuler berhasil ditambahkan!');
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleAddStudentExtra = (studentId: string, ekskulId: string) => {
    const existing = currentSemesterExtra[studentId] || [];
    const item = extracurricularList.find((e) => e.id === ekskulId);
    if (!item) return;

    if (existing.some((e) => e.ekskulId === ekskulId)) {
      setErrorMessage(`Siswa sudah terdaftar pada ekstrakurikuler "${item.nama}".`);
      setTimeout(() => setErrorMessage(null), 3500);
      return;
    }

    const newRecord: StudentExtraRecord = {
      ekskulId: item.id,
      namaEkskul: item.nama,
      keterangan: 'Baik',
    };

    const updated = {
      ...extracurricular,
      [semester]: {
        ...currentSemesterExtra,
        [studentId]: [...existing, newRecord],
      },
    };
    onUpdateExtracurricular(updated);
  };

  const handleUpdateStudentKeterangan = (
    studentId: string,
    ekskulId: string,
    keterangan: string
  ) => {
    const existing = currentSemesterExtra[studentId] || [];
    const updatedRecords = existing.map((r) =>
      r.ekskulId === ekskulId ? { ...r, keterangan } : r
    );

    onUpdateExtracurricular({
      ...extracurricular,
      [semester]: {
        ...currentSemesterExtra,
        [studentId]: updatedRecords,
      },
    });
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;

    if (pendingDelete.type === 'student_record') {
      const existing = currentSemesterExtra[pendingDelete.studentId] || [];
      const updatedRecords = existing.filter((r) => r.ekskulId !== pendingDelete.ekskulId);

      onUpdateExtracurricular({
        ...extracurricular,
        [semester]: {
          ...currentSemesterExtra,
          [pendingDelete.studentId]: updatedRecords,
        },
      });
      setStatusMessage(
        `Ekstrakurikuler "${pendingDelete.namaEkskul}" untuk ${pendingDelete.studentName} berhasil dihapus!`
      );
    } else {
      if (onDeleteExtracurricularType) {
        onDeleteExtracurricularType(pendingDelete.ekskulId);
      } else {
        onUpdateList(extracurricularList.filter((item) => item.id !== pendingDelete.ekskulId));
      }
      setStatusMessage(`Jenis ekstrakurikuler "${pendingDelete.namaEkskul}" berhasil dihapus!`);
    }

    setPendingDelete(null);
    setTimeout(() => setStatusMessage(null), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center space-x-2">
            <Trophy className="w-5 h-5 text-orange-600" />
            <span>Ekstrakurikuler Siswa - Semester {semester}</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Catat kegiatan ekstrakurikuler wajib (Pramuka) dan pilihan siswa beserta keterangan predikatnya.
          </p>
        </div>

        {statusMessage && (
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-semibold animate-fade-in">
            <Check className="w-4 h-4" />
            <span>{statusMessage}</span>
          </div>
        )}
      </div>

      {errorMessage && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Add Custom Activity Form & Master List */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="w-full sm:w-auto">
            <h2 className="text-xs font-bold text-slate-700 uppercase">Tambah Jenis Ekstrakurikuler</h2>
            <p className="text-[11px] text-slate-400">Pramuka, Olahraga, Kesenian, UKS, dll.</p>
          </div>

          <form onSubmit={handleAddActivityType} className="flex items-center space-x-2 w-full sm:w-auto">
            <input
              type="text"
              required
              value={newExtraName}
              onChange={(e) => setNewExtraName(e.target.value)}
              placeholder="Nama ekstrakurikuler baru..."
              className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 w-full sm:w-64"
            />
            <button
              type="submit"
              className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-lg flex items-center space-x-1 shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah</span>
            </button>
          </form>
        </div>

        {extracurricularList.length > 0 && (
          <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
            {extracurricularList.map((item) => (
              <div
                key={item.id}
                className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700"
              >
                <span className="font-medium">{item.nama}</span>
                <button
                  type="button"
                  onClick={() =>
                    setPendingDelete({
                      type: 'master_item',
                      ekskulId: item.id,
                      namaEkskul: item.nama,
                    })
                  }
                  className="p-0.5 text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer"
                  title={`Hapus jenis ${item.nama}`}
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Student List & Extra records */}
      <div className="space-y-4">
        {activeStudents.map((student, idx) => {
          const studentExtras = currentSemesterExtra[student.id] || [];

          return (
            <div
              key={student.id}
              className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <div className="flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center">
                    {student.noUrut || idx + 1}
                  </span>
                  <span className="font-bold text-sm text-slate-900">{student.namaLengkap}</span>
                  <span className="text-[11px] text-slate-400">({student.nisn})</span>
                </div>

                {/* Quick Add Extracurricular Dropdown */}
                <div className="flex items-center space-x-2">
                  <select
                    onChange={(e) => {
                      if (e.target.value) {
                        handleAddStudentExtra(student.id, e.target.value);
                        e.target.value = '';
                      }
                    }}
                    defaultValue=""
                    className="px-2.5 py-1 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-orange-500 bg-slate-50 text-slate-700"
                  >
                    <option value="" disabled>
                      + Tambah Kegiatan...
                    </option>
                    {extracurricularList.map((ex) => (
                      <option key={ex.id} value={ex.id}>
                        {ex.nama}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Table for this student */}
              {studentExtras.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-2">
                  Belum ada ekstrakurikuler yang ditambahkan untuk siswa ini.
                </p>
              ) : (
                <div className="space-y-2">
                  {studentExtras.map((record, rIdx) => (
                    <div
                      key={record.ekskulId}
                      className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center gap-3 text-xs"
                    >
                      <div className="w-36 font-bold text-slate-800 shrink-0 flex items-center space-x-1.5">
                        <span className="text-slate-400">{rIdx + 1}.</span>
                        <span>{record.namaEkskul}</span>
                      </div>

                      <div className="flex-1 w-full flex items-center space-x-2">
                        <label className="text-[11px] font-semibold text-slate-500 shrink-0">
                          Keterangan / Predikat:
                        </label>
                        <select
                          value={
                            record.keterangan === 'Sangat Baik' || record.keterangan === 'Cukup'
                              ? record.keterangan
                              : 'Baik'
                          }
                          onChange={(e) =>
                            handleUpdateStudentKeterangan(
                              student.id,
                              record.ekskulId,
                              e.target.value
                            )
                          }
                          className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded-md font-medium text-slate-800 focus:ring-2 focus:ring-orange-500"
                        >
                          <option value="Sangat Baik">Sangat Baik</option>
                          <option value="Baik">Baik</option>
                          <option value="Cukup">Cukup</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setPendingDelete({
                            type: 'student_record',
                            studentId: student.id,
                            studentName: student.namaLengkap,
                            ekskulId: record.ekskulId,
                            namaEkskul: record.namaEkskul,
                          })
                        }
                        className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md self-end sm:self-center cursor-pointer transition-colors"
                        title="Hapus Kegiatan Ekstrakurikuler"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        isOpen={Boolean(pendingDelete)}
        title={
          pendingDelete?.type === 'master_item'
            ? 'Konfirmasi Hapus Jenis Ekstrakurikuler'
            : 'Konfirmasi Hapus Ekstrakurikuler Siswa'
        }
        itemName={
          pendingDelete?.type === 'student_record'
            ? `${pendingDelete.namaEkskul} — ${pendingDelete.studentName}`
            : pendingDelete?.namaEkskul
        }
        description={
          pendingDelete?.type === 'master_item'
            ? 'Apakah Anda yakin ingin menghapus jenis ekstrakurikuler ini dari daftar? Catatan siswa yang menggunakan kegiatan ini di Semester 1 dan 2 juga akan ikut terhapus.'
            : 'Apakah Anda yakin ingin menghapus catatan ekstrakurikuler ini dari rapor siswa?'
        }
        confirmLabel="Hapus Sekarang"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
};
