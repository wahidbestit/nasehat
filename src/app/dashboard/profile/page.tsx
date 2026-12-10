'use client';

import { useState, useEffect } from 'react';
import {
  User,
  Hash,
  Mail,
  Phone,
  BookOpen,
  Calendar,
  Lock,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';

export default function StudentProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const [student, setStudent] = useState<any>(null);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    birthPlace: '',
    birthDate: '',
    graduationYear: '',
    diplomaNumber: '',
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch('/api/student/profile');
        if (res.ok) {
          const data = await res.json();
          setStudent(data.student);
          setFormData((prev) => ({
            ...prev,
            fullName: data.student.fullName || '',
            phone: data.student.phone || '',
            birthPlace: data.student.birthPlace || '',
            birthDate: data.student.birthDate ? data.student.birthDate.split('T')[0] : '',
            graduationYear: data.student.graduationYear?.toString() || '',
            diplomaNumber: data.student.diplomaNumber || '',
          }));
        }
      } catch (err) {
        console.error('Error fetching profile', err);
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorMessage('');
    setSuccessMessage('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (formData.newPassword) {
      if (formData.newPassword !== formData.confirmNewPassword) {
        setErrorMessage('Konfirmasi password baru tidak cocok!');
        return;
      }
      if (formData.newPassword.length < 6) {
        setErrorMessage('Password baru minimal 6 karakter!');
        return;
      }
      if (!formData.currentPassword) {
        setErrorMessage('Password saat ini wajib diisi jika ingin mengubah password!');
        return;
      }
    }

    setSaving(true);

    try {
      const res = await fetch('/api/student/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.message || 'Gagal memperbarui profil.');
        setSaving(false);
        return;
      }

      setSuccessMessage('Profil Anda berhasil diperbarui!');
      setFormData((prev) => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      }));
    } catch (err: any) {
      setErrorMessage(err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
        <p className="text-xs text-slate-500 mt-2">Memuat data profil...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Profil & Pengaturan Akun
        </h1>
        <p className="text-xs text-slate-500">
          Perbarui data identitas pribadi untuk pencantuman resmi pada dokumen SKPI Anda
        </p>
      </div>

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Identitas Akademik Tetap (Read-Only) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-600" />
            Identitas Akademik Tetap
          </h2>

          <div className="grid sm:grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-slate-500 block mb-1">Nomor Induk Mahasiswa (NIM)</span>
              <div className="p-2.5 bg-slate-100 border border-slate-200 rounded-xl font-mono font-bold text-slate-800">
                {student?.nim}
              </div>
            </div>

            <div>
              <span className="text-slate-500 block mb-1">Program Studi</span>
              <div className="p-2.5 bg-slate-100 border border-slate-200 rounded-xl font-semibold text-slate-800">
                {student?.studyProgram?.name} ({student?.studyProgram?.level})
              </div>
            </div>

            <div>
              <span className="text-slate-500 block mb-1">Tahun Masuk Angkatan</span>
              <div className="p-2.5 bg-slate-100 border border-slate-200 rounded-xl font-semibold text-slate-800">
                {student?.entryYear}
              </div>
            </div>
          </div>
        </div>

        {/* Identitas Diri Pribadi */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
            <User className="w-4 h-4 text-blue-600" />
            Data Diri Pemegang SKPI
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Lengkap Sesuai Ijazah <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="fullName"
                required
                value={formData.fullName}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nomor Telepon / WhatsApp <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="phone"
                required
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tempat Lahir <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="birthPlace"
                placeholder="Contoh: Serang"
                value={formData.birthPlace}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggal Lahir <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="birthDate"
                value={formData.birthDate}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tahun Kelulusan
              </label>
              <input
                type="number"
                name="graduationYear"
                placeholder="Contoh: 2026"
                value={formData.graduationYear}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nomor Seri Ijazah (Jika Sudah Terbit)
              </label>
              <input
                type="text"
                name="diplomaNumber"
                placeholder="Contoh: TM 0103/PBB00343/VII/26"
                value={formData.diplomaNumber}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Ubah Password */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
            <Lock className="w-4 h-4 text-blue-600" />
            Ubah Password Akun
          </h2>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password Saat Ini
              </label>
              <input
                type="password"
                name="currentPassword"
                placeholder="Kosongkan jika tidak diubah"
                value={formData.currentPassword}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password Baru
              </label>
              <input
                type="password"
                name="newPassword"
                placeholder="Minimal 6 karakter"
                value={formData.newPassword}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ulangi Password Baru
              </label>
              <input
                type="password"
                name="confirmNewPassword"
                placeholder="Konfirmasi password"
                value={formData.confirmNewPassword}
                onChange={handleChange}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-6 py-3 rounded-xl shadow-md transition disabled:opacity-70 active:scale-95"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Menyimpan Perubahan...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Simpan Profil & Pengaturan
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
