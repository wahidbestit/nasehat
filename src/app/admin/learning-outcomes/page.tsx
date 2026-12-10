'use client';

import { useState, useEffect } from 'react';
import {
  BookOpen,
  Plus,
  Edit,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
} from 'lucide-react';

export default function AdminLearningOutcomesPage() {
  const [prodis, setProdis] = useState<any[]>([]);
  const [selectedProdi, setSelectedProdi] = useState('');
  const [outcomes, setOutcomes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState({
    curriculumId: '',
    category: 'KEMAMPUAN_KERJA',
    content: '',
    orderNum: 1,
  });

  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Load prodis
  useEffect(() => {
    async function loadProdis() {
      try {
        const res = await fetch('/api/admin/study-programs');
        if (res.ok) {
          const data = await res.json();
          setProdis(data.studyPrograms || []);
          if (data.studyPrograms && data.studyPrograms.length > 0) {
            setSelectedProdi(data.studyPrograms[0].id);
          }
        }
      } catch (err) {
        console.error('Error fetching prodis', err);
      }
    }
    loadProdis();
  }, []);

  // Load outcomes when prodi changes
  const fetchOutcomes = async () => {
    if (!selectedProdi) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/learning-outcomes?prodiId=${selectedProdi}`);
      if (res.ok) {
        const data = await res.json();
        setOutcomes(data.outcomes || []);
      }
    } catch (err) {
      console.error('Error fetching outcomes', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOutcomes();
  }, [selectedProdi]);

  const handleOpenAdd = () => {
    const activeProdi = prodis.find((p) => p.id === selectedProdi);
    const curriculumId = activeProdi?.curriculums?.[0]?.id || '';

    setEditingItem(null);
    setFormData({
      curriculumId,
      category: 'KEMAMPUAN_KERJA',
      content: '',
      orderNum: outcomes.length + 1,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (item: any) => {
    setEditingItem(item);
    setFormData({
      curriculumId: item.curriculumId,
      category: item.category,
      content: item.content,
      orderNum: item.orderNum,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const method = editingItem ? 'PUT' : 'POST';
      const body = editingItem ? { id: editingItem.id, ...formData } : formData;

      const res = await fetch('/api/admin/learning-outcomes', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (res.ok) {
        setNotification({ type: 'success', message: data.message });
        setModalOpen(false);
        fetchOutcomes();
      } else {
        setNotification({ type: 'error', message: data.message });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'Terjadi kesalahan sistem.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus butir Capaian Pembelajaran ini?')) return;

    try {
      const res = await fetch(`/api/admin/learning-outcomes?id=${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok) {
        setNotification({ type: 'success', message: 'Butir CP berhasil dihapus.' });
        fetchOutcomes();
      } else {
        setNotification({ type: 'error', message: data.message });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'Gagal menghapus butir CP.' });
    }
  };

  const cpKerja = outcomes.filter((o) => o.category === 'KEMAMPUAN_KERJA');
  const cpPengetahuan = outcomes.filter((o) => o.category === 'PENGUASAAN_PENGETAHUAN');

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Manajemen Capaian Pembelajaran (CP)
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Kelola butir kemampuan kerja dan penguasaan pengetahuan resmi per program studi
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="btn-shine inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-glow-blue transition hover:bg-blue-700 active:scale-95"
        >
          <Plus className="relative z-10 h-3.5 w-3.5" />
          <span className="relative z-10">Tambah Butir CP Baru</span>
        </button>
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

      {/* PRODI SELECTOR TABS */}
      <div className="card flex flex-wrap gap-1.5 p-2">
        {prodis.map((p) => (
          <button
            key={p.id}
            onClick={() => setSelectedProdi(p.id)}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all duration-200 ${
              selectedProdi === p.id
                ? 'bg-blue-600 text-white shadow-glow-blue'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            [{p.code}] {p.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="p-10 text-center">
          <span className="relative mx-auto flex h-12 w-12 items-center justify-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-blue-100/70" />
            <Loader2 className="relative h-6 w-6 animate-spin text-blue-600" />
          </span>
          <p className="mt-3 text-xs font-semibold text-slate-500">Memuat capaian pembelajaran...</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-5">
          {/* KEMAMPUAN KERJA */}
          <div className="card space-y-3 p-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h2 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-blue-900">
                <span className="h-2 w-2 rounded-full bg-blue-600" />
                Kemampuan Di Bidang Kerja ({cpKerja.length})
              </h2>
            </div>

            {cpKerja.length > 0 ? (
              <div className="space-y-2.5">
                {cpKerja.map((item, idx) => (
                  <div
                    key={item.id}
                    className="space-y-1.5 rounded-xl border border-slate-100 bg-slate-50 p-3 transition-all duration-200 hover:border-blue-200 hover:bg-blue-50/40 hover:shadow-soft"
                    style={{ animationDelay: `${idx * 40}ms` }}
                  >
                    <p className="text-xs text-slate-800 text-justify leading-relaxed">
                      <span className="font-bold text-blue-900 mr-1.5">{idx + 1}.</span>
                      {item.content}
                    </p>
                    <div className="flex justify-end gap-2.5 pt-1.5 border-t border-slate-200/60">
                      <button
                        onClick={() => handleOpenEdit(item)}
                        className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition"
                      >
                        <Edit className="w-3 h-3" /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="text-[11px] font-semibold text-rose-500 hover:text-rose-700 flex items-center gap-1 transition"
                      >
                        <Trash2 className="w-3 h-3" /> Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic py-2">Belum ada butir kemampuan kerja untuk prodi ini.</p>
            )}
          </div>

          {/* PENGUASAAN PENGETAHUAN */}
          <div className="card space-y-3 p-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h2 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-indigo-900">
                <span className="h-2 w-2 rounded-full bg-indigo-600" />
                Penguasaan Pengetahuan ({cpPengetahuan.length})
              </h2>
            </div>

            {cpPengetahuan.length > 0 ? (
              <div className="space-y-2.5">
                {cpPengetahuan.map((item, idx) => (
                  <div
                    key={item.id}
                    className="space-y-1.5 rounded-xl border border-slate-100 bg-slate-50 p-3 transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50/40 hover:shadow-soft"
                    style={{ animationDelay: `${idx * 40}ms` }}
                  >
                    <p className="text-xs text-slate-800 text-justify leading-relaxed">
                      <span className="font-bold text-indigo-900 mr-1.5">{idx + 1}.</span>
                      {item.content}
                    </p>
                    <div className="flex justify-end gap-2.5 pt-1.5 border-t border-slate-200/60">
                      <button
                        onClick={() => handleOpenEdit(item)}
                        className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition"
                      >
                        <Edit className="w-3 h-3" /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="text-[11px] font-semibold text-rose-500 hover:text-rose-700 flex items-center gap-1 transition"
                      >
                        <Trash2 className="w-3 h-3" /> Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic py-2">Belum ada butir penguasaan pengetahuan untuk prodi ini.</p>
            )}
          </div>
        </div>
      )}

      {/* FORM MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm animate-fade-in">
          <div className="max-h-[90vh] w-full max-w-lg animate-modal-in space-y-4 overflow-y-auto rounded-2xl border border-slate-200/70 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <h3 className="text-base font-extrabold text-slate-900">
                {editingItem ? 'Edit Butir Capaian Pembelajaran' : 'Tambah Butir Capaian Pembelajaran'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                aria-label="Tutup dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Kategori Capaian Pembelajaran
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 bg-white font-medium"
                >
                  <option value="KEMAMPUAN_KERJA">Kemampuan Di Bidang Kerja (Working Competencies)</option>
                  <option value="PENGUASAAN_PENGETAHUAN">Penguasaan Pengetahuan (Knowledge Competencies)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nomor Urut Tampilan
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={formData.orderNum}
                  onChange={(e) => setFormData({ ...formData, orderNum: parseInt(e.target.value) || 1 })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Uraian Capaian Pembelajaran
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Mampu menerapkan pemikiran logis, kritis, dan sistematis dalam bidang keahlian..."
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 leading-relaxed"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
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
                    Simpan Butir CP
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
