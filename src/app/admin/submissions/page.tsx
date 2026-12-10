'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileText,
  Search,
  Filter,
  Download,
  Printer,
  CheckCircle2,
  Clock,
  Eye,
  Loader2,
  FileSpreadsheet,
  X,
} from 'lucide-react';

export default function AdminSubmissionsPage() {
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [prodis, setProdis] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedProdi, setSelectedProdi] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Detail Modal
  const [selectedSub, setSelectedSub] = useState<any>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (search) query.set('search', search);
      if (selectedProdi) query.set('prodiId', selectedProdi);
      if (selectedStatus) query.set('status', selectedStatus);

      const res = await fetch(`/api/admin/submissions?${query.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setSubmissions(data.submissions || []);
      }
    } catch (err) {
      console.error('Error fetching submissions', err);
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
    fetchSubmissions();
  }, [search, selectedProdi, selectedStatus]);

  const openDetail = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/submissions/${id}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedSub(data.submission);
        setDetailModalOpen(true);
      }
    } catch (err) {
      console.error('Error fetching submission detail', err);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Pengajuan & Arsip Dokumen SKPI
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Daftar pengajuan SKPI resmi Politeknik PGRI Banten, preview berkas, dan cetak ulang
          </p>
        </div>

        {/* EXPORT BUTTONS */}
        <div className="flex items-center gap-2">
          <a
            href={`/api/admin/submissions?export=csv${selectedProdi ? `&prodiId=${selectedProdi}` : ''}`}
            download
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:border-slate-400 hover:bg-slate-50 active:scale-95"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            Ekspor CSV
          </a>
          <a
            href={`/api/admin/submissions?export=xlsx${selectedProdi ? `&prodiId=${selectedProdi}` : ''}`}
            download
            className="btn-shine inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-glow-emerald transition hover:bg-emerald-700 active:scale-95"
          >
            <FileSpreadsheet className="relative z-10 h-3.5 w-3.5" />
            <span className="relative z-10">Ekspor Excel</span>
          </a>
        </div>
      </div>

      {/* FILTER & SEARCH */}
      <div className="card grid gap-2.5 p-3.5 sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nomor referensi, nama, atau NIM..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={selectedProdi}
            onChange={(e) => setSelectedProdi(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
          >
            <option value="">Semua Program Studi</option>
            {prodis.map((p) => (
              <option key={p.id} value={p.id}>
                [{p.code}] {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 transition focus:border-blue-400 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
          >
            <option value="">Semua Status</option>
            <option value="SUBMITTED">Terkirim (PDF Siap)</option>
            <option value="DRAFT">Draft</option>
          </select>
        </div>
      </div>

      {/* TABLE PENGAJUAN */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-10 text-center">
            <span className="relative mx-auto flex h-12 w-12 items-center justify-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-blue-100/70" />
              <Loader2 className="relative h-6 w-6 animate-spin text-blue-600" />
            </span>
            <p className="mt-3 text-xs font-semibold text-slate-500">Memuat daftar pengajuan SKPI...</p>
          </div>
        ) : submissions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">No Referensi</th>
                  <th className="px-4 py-3">NIM & Mahasiswa</th>
                  <th className="px-4 py-3">Program Studi</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Entri Berkas</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {submissions.map((sub) => (
                  <tr
                    key={sub.id}
                    className="transition-colors duration-150 hover:bg-blue-50/40"
                  >
                    <td className="px-4 py-3 font-mono font-bold text-blue-900 text-xs">
                      {sub.referenceNumber}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-900">{sub.student.fullName}</p>
                      <p className="text-[10.5px] text-slate-400 font-mono">{sub.student.nim}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {sub.studyProgram.name}
                    </td>
                    <td className="px-4 py-3">
                      {sub.status === 'SUBMITTED' ? (
                        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10.5px] font-bold px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Terkirim
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-200 text-[10.5px] font-bold px-2 py-0.5 rounded-full">
                          <Clock className="w-3 h-3 text-amber-600" />
                          Draft
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {sub.submittedAt
                        ? new Date(sub.submittedAt).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : 'Draft'}
                    </td>
                    <td className="px-4 py-3 text-slate-600 text-[11px]">
                      {sub._count.achievements} Pres &bull; {sub._count.certificates} Sert &bull; {sub._count.internships} Magang
                    </td>
                    <td className="px-4 py-3 text-right space-x-1.5">
                      <button
                        onClick={() => openDetail(sub.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-md transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Detail
                      </button>

                      <Link
                        href={`/skpi-doc/${sub.id}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1 rounded-md transition"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Cetak PDF
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center text-slate-400">
            <FileText className="w-8 h-8 mx-auto mb-2 text-slate-300" />
            <p className="text-xs font-semibold">Tidak ada data pengajuan yang ditemukan.</p>
          </div>
        )}
      </div>

      {/* DETAIL MODAL */}
      {detailModalOpen && selectedSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm animate-fade-in">
          <div className="max-h-[85vh] w-full max-w-2xl animate-modal-in space-y-4 overflow-y-auto rounded-2xl border border-slate-200/70 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Detail Pengajuan SKPI #{selectedSub.referenceNumber}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedSub.student.fullName} (NIM: <span className="font-mono font-semibold">{selectedSub.student.nim}</span>)
                </p>
              </div>
              <button
                onClick={() => setDetailModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                aria-label="Tutup dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs">
              {/* Prestasi */}
              <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                <h4 className="font-bold text-slate-800 mb-1">Prestasi & Penghargaan:</h4>
                {selectedSub.achievements.length > 0 ? (
                  <ul className="pl-4 list-disc space-y-1 text-slate-600">
                    {selectedSub.achievements.map((item: any) => (
                      <li key={item.id}>
                        {item.name} ({item.level}, {item.year}) — {item.organizer}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-slate-400 italic">Tidak ada prestasi</p>
                )}
              </div>

              {/* Organisasi */}
              <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                <h4 className="font-bold text-slate-800 mb-1">Keikutsertaan Organisasi:</h4>
                {selectedSub.organizations.length > 0 ? (
                  <ul className="pl-4 list-disc space-y-1 text-slate-600">
                    {selectedSub.organizations.map((item: any) => (
                      <li key={item.id}>
                        {item.name} — {item.position} ({item.period})
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-slate-400 italic">Tidak ada organisasi</p>
                )}
              </div>

              {/* Sertifikat */}
              <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                <h4 className="font-bold text-slate-800 mb-1">Sertifikat Keahlian & Kompetensi:</h4>
                {selectedSub.certificates.length > 0 ? (
                  <ul className="pl-4 list-disc space-y-1 text-slate-600">
                    {selectedSub.certificates.map((item: any) => (
                      <li key={item.id}>
                        {item.name} — Penerbit: {item.issuer} {item.certificateNumber ? `(No: ${item.certificateNumber})` : ''}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-slate-400 italic">Tidak ada sertifikat</p>
                )}
              </div>

              {/* Magang */}
              <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                <h4 className="font-bold text-slate-800 mb-1">Kerja Praktik / Magang Industri:</h4>
                {selectedSub.internships.length > 0 ? (
                  <ul className="pl-4 list-disc space-y-1 text-slate-600">
                    {selectedSub.internships.map((item: any) => (
                      <li key={item.id}>
                        {item.companyName} ({item.period}) {item.description && `— ${item.description}`}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-slate-400 italic">Tidak ada magang</p>
                )}
              </div>

              {/* Proyek Akhir */}
              <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                <h4 className="font-bold text-slate-800 mb-1">Proyek Akhir:</h4>
                {selectedSub.finalProjects.length > 0 ? (
                  <div>
                    <p className="font-semibold text-slate-900 uppercase">
                      {selectedSub.finalProjects[0].title}
                    </p>
                    {selectedSub.finalProjects[0].summary && (
                      <p className="text-slate-600 mt-1">
                        {selectedSub.finalProjects[0].summary}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-slate-400 italic">Tidak ada proyek akhir</p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 pt-3">
              <Link
                href={`/skpi-doc/${selectedSub.id}`}
                target="_blank"
                className="btn-shine inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-glow-blue transition hover:bg-blue-700 active:scale-95"
              >
                <Printer className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">Buka Dokumen PDF Resmi</span>
              </Link>
              <button
                type="button"
                onClick={() => setDetailModalOpen(false)}
                className="rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-800"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
