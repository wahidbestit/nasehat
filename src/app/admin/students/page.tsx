'use client';

import { useState, useEffect } from 'react';
import {
  Users,
  Search,
  KeyRound,
  UserX,
  UserCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
} from 'lucide-react';

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [prodis, setProdis] = useState<any[]>([]);
  const [selectedProdi, setSelectedProdi] = useState('');

  // Reset password modal
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [newPassword, setNewPassword] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (search) query.set('search', search);
      if (selectedProdi) query.set('prodiId', selectedProdi);

      const res = await fetch(`/api/admin/students?${query.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setStudents(data.students || []);
      }
    } catch (err) {
      console.error('Error fetching students', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    async function loadProdis() {
      try {
        const res = await fetch('/api/admin/study-programs');
        if (res.ok) {
          const data = await res.json();
          setProdis(data.studyPrograms || []);
        }
      } catch (err) {
        console.error('Error fetching prodis', err);
      }
    }
    loadProdis();
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [search, selectedProdi]);

  const handleToggleActive = async (student: any) => {
    const action = student.isActive ? 'DEACTIVATE' : 'ACTIVATE';
    const confirmMsg = student.isActive
      ? `Nonaktifkan akun mahasiswa ${student.fullName}?`
      : `Aktifkan akun mahasiswa ${student.fullName}?`;

    if (!confirm(confirmMsg)) return;

    setActionLoading(true);
    try {
      const res = await fetch('/api/admin/students', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: student.id, action }),
      });

      const data = await res.json();
      if (res.ok) {
        setNotification({ type: 'success', message: data.message });
        fetchStudents();
      } else {
        setNotification({ type: 'error', message: data.message });
      }
    } catch (err: any) {
      setNotification({ type: 'error', message: 'Gagal mengubah status mahasiswa.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !newPassword) return;

    setActionLoading(true);
    try {
      const res = await fetch('/api/admin/students', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: selectedStudent.id,
          action: 'RESET_PASSWORD',
          newPassword,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setNotification({ type: 'success', message: data.message });
        setResetModalOpen(false);
        setNewPassword('');
      } else {
        setNotification({ type: 'error', message: data.message });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'Gagal mereset password.' });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Manajemen Akun Mahasiswa
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Daftar seluruh mahasiswa yang terdaftar dalam Sistem SKPI Politeknik PGRI Banten
          </p>
        </div>
      </div>

      {notification && (
        <div
          className={`p-3.5 rounded-xl text-xs flex items-center gap-2.5 animate-slide-down ${
            notification.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
          )}
          <span className="font-medium">{notification.message}</span>
        </div>
      )}

      {/* FILTER & SEARCH */}
      <div className="card flex flex-col items-center gap-3 p-3.5 sm:flex-row">
        <div className="relative w-full flex-1">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari berdasarkan nama, NIM, atau email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        <select
          value={selectedProdi}
          onChange={(e) => setSelectedProdi(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 sm:w-64"
        >
          <option value="">Semua Program Studi</option>
          {prodis.map((p) => (
            <option key={p.id} value={p.id}>
              [{p.code}] {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* TABLE MAHASISWA */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-10 text-center">
            <span className="relative mx-auto flex h-12 w-12 items-center justify-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-blue-100/70" />
              <Loader2 className="relative h-6 w-6 animate-spin text-blue-600" />
            </span>
            <p className="mt-3 text-xs font-semibold text-slate-500">Memuat daftar mahasiswa...</p>
          </div>
        ) : students.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">NIM & Mahasiswa</th>
                  <th className="px-4 py-3">Program Studi</th>
                  <th className="px-4 py-3">Tahun Masuk/Lulus</th>
                  <th className="px-4 py-3">Status Akun</th>
                  <th className="px-4 py-3">Status SKPI</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {students.map((student) => {
                  const submission = student.submissions?.[0];
                  return (
                    <tr key={student.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-900">{student.fullName}</p>
                        <p className="text-[10.5px] text-slate-400 font-mono">{student.nim} &bull; {student.email}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {student.studyProgram?.name || '-'}
                      </td>
                      <td className="px-4 py-3 text-slate-500">
                        Masuk: {student.entryYear} &bull; Lulus: {student.graduationYear || '-'}
                      </td>
                      <td className="px-4 py-3">
                        {student.isActive ? (
                          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10.5px] font-bold px-2 py-0.5 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            Aktif
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-800 border border-rose-200 text-[10.5px] font-bold px-2 py-0.5 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                            Nonaktif
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {submission ? (
                          submission.status === 'SUBMITTED' ? (
                            <span className="text-emerald-700 font-bold text-[10.5px] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                              Terkirim
                            </span>
                          ) : (
                            <span className="text-amber-700 font-bold text-[10.5px] bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                              Draft
                            </span>
                          )
                        ) : (
                          <span className="text-slate-400 text-[11px] italic">Belum Mengisi</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right space-x-1.5">
                        <button
                          onClick={() => {
                            setSelectedStudent(student);
                            setResetModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-md transition"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          Reset Password
                        </button>
                        <button
                          onClick={() => handleToggleActive(student)}
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-md transition ${
                            student.isActive
                              ? 'text-rose-700 bg-rose-50 hover:bg-rose-100'
                              : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                          }`}
                        >
                          {student.isActive ? (
                            <>
                              <UserX className="w-3.5 h-3.5" /> Nonaktifkan
                            </>
                          ) : (
                            <>
                              <UserCheck className="w-3.5 h-3.5" /> Aktifkan
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center text-slate-400">
            <Users className="w-8 h-8 mx-auto mb-2 text-slate-300" />
            <p className="text-xs font-semibold">Tidak ada mahasiswa yang sesuai pencarian.</p>
          </div>
        )}
      </div>

      {/* RESET PASSWORD MODAL */}
      {resetModalOpen && selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm animate-fade-in">
          <div className="max-h-[90vh] w-full max-w-md animate-modal-in overflow-y-auto rounded-2xl border border-slate-200/70 bg-white p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-extrabold text-slate-900">
                Reset Password Mahasiswa
              </h3>
              <button
                onClick={() => setResetModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                aria-label="Tutup dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleResetPassword} className="space-y-3.5 text-xs">
              <p className="text-slate-600">
                Atur password baru untuk mahasiswa{' '}
                <strong className="font-bold text-slate-900">{selectedStudent.fullName}</strong> (NIM:{' '}
                <span className="font-mono font-bold text-blue-900">{selectedStudent.nim}</span>).
              </p>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">Password Baru</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Minimal 6 karakter..."
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                <button
                  type="button"
                  onClick={() => setResetModalOpen(false)}
                  className="rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="btn-shine rounded-xl bg-blue-600 px-4 py-2 font-bold text-xs text-white shadow-glow-blue transition hover:bg-blue-700 active:scale-95 disabled:opacity-70"
                >
                  <span className="relative z-10">
                    {actionLoading ? 'Menyimpan...' : 'Simpan Password Baru'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
