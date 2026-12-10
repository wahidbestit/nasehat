'use client';

import { useState, useEffect } from 'react';
import {
  Building2,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Phone,
  Mail,
  Globe,
  MapPin,
  Upload,
  Image as ImageIcon,
  Trash2,
  Eye,
  FileCheck,
} from 'lucide-react';

export default function AdminInstitutionPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingStamp, setUploadingStamp] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    skPendirian: '',
    address: '',
    phone: '',
    email: '',
    website: '',
    directorName: '',
    directorNip: '',
    logoUrl: '',
    stampUrl: '',
  });

  useEffect(() => {
    async function fetchInstitution() {
      try {
        const res = await fetch('/api/admin/institution');
        if (res.ok) {
          const data = await res.json();
          if (data.institution) {
            setFormData({
              name: data.institution.name || '',
              skPendirian: data.institution.skPendirian || '',
              address: data.institution.address || '',
              phone: data.institution.phone || '',
              email: data.institution.email || '',
              website: data.institution.website || '',
              directorName: data.institution.directorName || '',
              directorNip: data.institution.directorNip || '',
              logoUrl: data.institution.logoUrl || '',
              stampUrl: data.institution.stampUrl || '',
            });
          }
        }
      } catch (err) {
        console.error('Error fetching institution', err);
      } finally {
        setLoading(false);
      }
    }
    fetchInstitution();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setNotification(null);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    setNotification(null);

    const uploadData = new FormData();
    uploadData.append('file', file);
    uploadData.append('category', 'OTHER');

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: uploadData,
      });
      const data = await res.json();
      if (res.ok && data.file?.url) {
        setFormData((prev) => ({ ...prev, logoUrl: data.file.url }));
        setNotification({ type: 'success', message: 'Logo berhasil diunggah! Jangan lupa klik Simpan Pengaturan.' });
      } else {
        setNotification({ type: 'error', message: data.message || 'Gagal mengunggah logo.' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'Gagal mengunggah berkas logo.' });
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleStampUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingStamp(true);
    setNotification(null);

    const uploadData = new FormData();
    uploadData.append('file', file);
    uploadData.append('category', 'OTHER');

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: uploadData,
      });
      const data = await res.json();
      if (res.ok && data.file?.url) {
        setFormData((prev) => ({ ...prev, stampUrl: data.file.url }));
        setNotification({ type: 'success', message: 'Stempel berhasil diunggah! Jangan lupa klik Simpan Pengaturan.' });
      } else {
        setNotification({ type: 'error', message: data.message || 'Gagal mengunggah stempel.' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'Gagal mengunggah berkas stempel.' });
    } finally {
      setUploadingStamp(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await fetch('/api/admin/institution', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok) {
        setNotification({
          type: 'success',
          message: 'Data institusi dan logo berhasil disimpan! Perubahan langsung terhubung ke cetak PDF SKPI.',
        });
      } else {
        setNotification({ type: 'error', message: data.message || 'Gagal menyimpan data institusi.' });
      }
    } catch (err) {
      setNotification({ type: 'error', message: 'Terjadi kesalahan sistem.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center">
        <span className="relative mx-auto flex h-12 w-12 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-blue-100/70" />
          <Loader2 className="relative h-6 w-6 animate-spin text-blue-600" />
        </span>
        <p className="mt-3 text-xs font-semibold text-slate-500">Memuat data institusi...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
          Pengaturan Institusi, Logo & Legalitas
        </h1>
        <p className="mt-0.5 text-xs text-slate-500">
          Informasi perguruan tinggi, logo resmi, dan nama pejabat yang terhubung langsung secara dinamis ke seluruh dokumen cetak PDF SKPI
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

      <form onSubmit={handleSubmit} className="space-y-5 text-xs">
        {/* SECTION 1: LOGO & STEMPEL INSTITUSI */}
        <div className="card space-y-4 p-5">
          <div className="border-b pb-2.5 border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-blue-600" />
                Logo & Stempel Resmi Kampus
              </h2>
              <p className="text-slate-500 text-[11px] mt-0.5">
                Logo ini akan otomatis dicetak pada Kop Surat di halaman dokumen SKPI
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {/* LOGO INSTITUSI */}
            <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 space-y-2.5">
              <label className="block font-bold text-slate-900 text-xs">
                Logo Perguruan Tinggi
              </label>

              <div className="flex items-center gap-3">
                <div className="w-20 h-20 bg-white border border-slate-300 rounded-lg flex items-center justify-center p-1.5 overflow-hidden shadow-2xs">
                  {formData.logoUrl ? (
                    <img
                      src={formData.logoUrl}
                      alt="Logo Institusi"
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <div className="text-center text-slate-400">
                      <ImageIcon className="w-6 h-6 mx-auto mb-1 text-slate-300" />
                      <span className="text-[9px] block">Logo Bawaan</span>
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-1.5">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg cursor-pointer transition text-xs shadow-2xs">
                    {uploadingLogo ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>{uploadingLogo ? 'Mengunggah...' : 'Pilih File Logo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      disabled={uploadingLogo}
                      className="hidden"
                    />
                  </label>

                  {formData.logoUrl && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, logoUrl: '' })}
                        className="inline-flex items-center gap-1 text-[11px] text-rose-600 hover:text-rose-700 font-semibold"
                      >
                        <Trash2 className="w-3 h-3" />
                        Hapus Logo
                      </button>
                    </div>
                  )}
                  <p className="text-[10px] text-slate-500">
                    PNG, JPG, atau WebP (Latar transparan)
                  </p>
                </div>
              </div>
            </div>

            {/* STEMPEL / CAP INSTITUSI */}
            <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 space-y-2.5">
              <label className="block font-bold text-slate-900 text-xs">
                Stempel / Cap Institusi (Opsional)
              </label>

              <div className="flex items-center gap-3">
                <div className="w-20 h-20 bg-white border border-slate-300 rounded-lg flex items-center justify-center p-1.5 overflow-hidden shadow-2xs">
                  {formData.stampUrl ? (
                    <img
                      src={formData.stampUrl}
                      alt="Stempel Institusi"
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <div className="text-center text-slate-400">
                      <FileCheck className="w-6 h-6 mx-auto mb-1 text-slate-300" />
                      <span className="text-[9px] block">Cap Digital</span>
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-1.5">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg cursor-pointer transition text-xs shadow-2xs">
                    {uploadingStamp ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>{uploadingStamp ? 'Mengunggah...' : 'Upload Cap/Stempel'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleStampUpload}
                      disabled={uploadingStamp}
                      className="hidden"
                    />
                  </label>

                  {formData.stampUrl && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, stampUrl: '' })}
                        className="inline-flex items-center gap-1 text-[11px] text-rose-600 hover:text-rose-700 font-semibold"
                      >
                        <Trash2 className="w-3 h-3" />
                        Hapus Stempel
                      </button>
                    </div>
                  )}
                  <p className="text-[10px] text-slate-500">
                    PNG transparan untuk area tanda tangan
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: IDENTITAS & LEGALITAS PERGURUAN TINGGI */}
        <div className="card space-y-3.5 p-5">
          <div className="border-b pb-2.5 border-slate-100">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-blue-600" />
              Identitas & Legalitas Institusi
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Nama Perguruan Tinggi <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 font-bold text-slate-900 text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Nomor SK Pendirian Institusi <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="skPendirian"
                required
                placeholder="Contoh: 143/D/0/2003"
                value={formData.skPendirian}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 font-mono text-xs"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">
                Alamat Kampus Resmi <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="address"
                required
                value={formData.address}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Nomor Telepon Resmi <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="phone"
                required
                value={formData.phone}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Email Resmi <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Website Resmi Kampus
              </label>
              <input
                type="text"
                name="website"
                value={formData.website}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Nama Direktur / Pimpinan Perguruan Tinggi
              </label>
              <input
                type="text"
                name="directorName"
                placeholder="Contoh: Arief Rahman, S.T., M.T."
                value={formData.directorName}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 font-semibold text-slate-900 text-xs"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">
                NIP / NIDN Direktur (Opsional)
              </label>
              <input
                type="text"
                name="directorNip"
                placeholder="Contoh: 197508122003121002"
                value={formData.directorNip}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10 font-mono text-xs"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={saving}
            className="btn-shine inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-glow-blue transition hover:bg-blue-700 active:scale-95 disabled:opacity-70"
          >
            <span className="relative z-10 flex items-center gap-1.5">
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              Simpan Seluruh Pengaturan Institusi
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
