'use client';

import { useState, useEffect } from 'react';
import {
  GraduationCap,
  Edit,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  BookOpen,
  X,
} from 'lucide-react';

export default function AdminStudyProgramsPage() {
  const [prodis, setProdis] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [currentProdi, setCurrentProdi] = useState<any>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchProdis = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/study-programs');
      if (res.ok) {
        const data = await res.json();
        setProdis(data.studyPrograms || []);
      }
    } catch (err) {
      console.error('Error fetching prodis', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProdis();
  }, []);

  const handleEditClick = (p: any) => {
    setCurrentProdi({ ...p });
    setEditModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProdi) return;

    setSaving(true);
    try {
      const res = await fetch('/api/admin/study-programs', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(currentProdi),
      });

      const data = await res.json();
      if (res.ok) {
        setNotification({ type: 'success', message: 'Konfigurasi program studi berhasil disimpan!' });
        setEditModalOpen(false);
        fetchProdis();
      } else {
        setNotification({ type: 'error', message: data.message || 'Gagal menyimpan konfigurasi.' });
      }
    } catch (err: any) {
      setNotification({ type: 'error', message: 'Terjadi kesalahan sistem.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
          Manajemen 6 Program Studi
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Konfigurasi gelar, jenjang kualifikasi KKNI, kurikulum, dan nama pejabat penandatangan per program studi
        </p>
      </div>

      {notification && (
        <div
          className={`p-3.5 rounded-xl text-xs font-medium flex items-center gap-2.5 animate-slide-down ${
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
          <span>{notification.message}</span>
        </div>
      )}

      {loading ? (
        <div className="p-10 text-center">
          <span className="relative mx-auto flex h-12 w-12 items-center justify-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-blue-100/70" />
            <Loader2 className="relative h-6 w-6 animate-spin text-blue-600" />
          </span>
          <p className="mt-3 text-xs font-semibold text-slate-500">Memuat data program studi...</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {prodis.map((p, idx) => (
            <div
              key={p.id}
              className="card card-hover group flex flex-col justify-between space-y-3 p-4 animate-fade-up"
              style={{ animationDelay: `${idx * 60}ms` }}
            >
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-[11px] font-bold text-white transition group-hover:bg-blue-600">
                    {p.code}
                  </span>
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10.5px] font-bold text-blue-700 ring-1 ring-inset ring-blue-200">
                    {p.level} &bull; KKNI {p.levelKkni}
                  </span>
                </div>

                <h3 className="mb-0.5 text-base font-extrabold text-slate-900">{p.name}</h3>
                <p className="text-xs text-slate-500">
                  Gelar: <strong className="font-semibold text-slate-800">{p.degreeAbbr} ({p.degreeTitle})</strong>
                </p>

                <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <p>Ketua Prodi: <strong className="text-slate-900">{p.kaprodiName}</strong></p>
                  <p>Akreditasi: <strong className="text-slate-900">{p.accreditation}</strong></p>
                  <p>Lama Studi: <span className="text-slate-700">{p.regularDuration}</span></p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-[11px] font-medium text-slate-400">
                  {p._count?.students || 0} Mahasiswa
                </span>
                <button
                  onClick={() => handleEditClick(p)}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 ring-1 ring-inset ring-blue-200 transition hover:bg-blue-600 hover:text-white hover:ring-blue-600 active:scale-95"
                >
                  <Edit className="h-3 w-3" />
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* EDIT MODAL */}
      {editModalOpen && currentProdi && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm animate-fade-in">
          <div className="max-h-[90vh] w-full max-w-xl animate-modal-in space-y-4 overflow-y-auto rounded-2xl border border-slate-200/70 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-base font-extrabold text-slate-900">
                Edit Konfigurasi [{currentProdi.code}] {currentProdi.name}
              </h3>
              <button
                onClick={() => setEditModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                aria-label="Tutup dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nama Program Studi</label>
                  <input
                    type="text"
                    required
                    value={currentProdi.name}
                    onChange={(e) => setCurrentProdi({ ...currentProdi, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Jenjang & Tingkat</label>
                  <input
                    type="text"
                    required
                    value={currentProdi.level}
                    onChange={(e) => setCurrentProdi({ ...currentProdi, level: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Sebutan Gelar Lengkap</label>
                  <input
                    type="text"
                    required
                    value={currentProdi.degreeTitle}
                    onChange={(e) => setCurrentProdi({ ...currentProdi, degreeTitle: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Singkatan Gelar</label>
                  <input
                    type="text"
                    required
                    value={currentProdi.degreeAbbr}
                    onChange={(e) => setCurrentProdi({ ...currentProdi, degreeAbbr: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Level Kualifikasi KKNI</label>
                  <input
                    type="text"
                    value={currentProdi.levelKkni}
                    onChange={(e) => setCurrentProdi({ ...currentProdi, levelKkni: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status Akreditasi</label>
                  <input
                    type="text"
                    value={currentProdi.accreditation}
                    onChange={(e) => setCurrentProdi({ ...currentProdi, accreditation: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nama Ketua Program Studi (Kaprodi)</label>
                  <input
                    type="text"
                    required
                    value={currentProdi.kaprodiName}
                    onChange={(e) => setCurrentProdi({ ...currentProdi, kaprodiName: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 font-semibold"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">NIP Kaprodi (Opsional)</label>
                  <input
                    type="text"
                    value={currentProdi.kaprodiNip || ''}
                    onChange={(e) => setCurrentProdi({ ...currentProdi, kaprodiNip: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">Lama Studi Reguler</label>
                  <input
                    type="text"
                    value={currentProdi.regularDuration}
                    onChange={(e) => setCurrentProdi({ ...currentProdi, regularDuration: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-shine inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-glow-blue transition hover:bg-blue-700 active:scale-95 disabled:opacity-70"
                >
                  <span className="relative z-10 flex items-center gap-1.5">
                    {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                    Simpan Perubahan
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
