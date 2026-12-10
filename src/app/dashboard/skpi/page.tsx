'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FileText,
  User,
  Building2,
  BookOpen,
  Award,
  Users,
  ShieldCheck,
  Briefcase,
  Layers,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Save,
  Plus,
  Trash2,
  Upload,
  Printer,
  Loader2,
  AlertCircle,
  Clock,
  Sparkles,
} from 'lucide-react';

interface Achievement {
  id?: string;
  name: string;
  event: string;
  level: string;
  organizer: string;
  year: number;
  description: string;
  fileUrl?: string;
}

interface Organization {
  id?: string;
  name: string;
  position: string;
  period: string;
  description: string;
  fileUrl?: string;
}

interface Certificate {
  id?: string;
  name: string;
  issuer: string;
  certificateNumber: string;
  issueDate?: string;
  validUntil?: string;
  fileUrl?: string;
}

interface Internship {
  id?: string;
  companyName: string;
  location: string;
  period: string;
  description: string;
  fileUrl?: string;
}

interface FinalProject {
  id?: string;
  title: string;
  summary: string;
  year: number;
  fileUrl?: string;
}

const STEPS = [
  { id: 1, title: 'Identitas Diri', icon: User },
  { id: 2, title: 'Identitas Pendidikan', icon: Building2 },
  { id: 3, title: 'Capaian Pembelajaran', icon: BookOpen },
  { id: 4, title: 'Prestasi & Penghargaan', icon: Award },
  { id: 5, title: 'Organisasi', icon: Users },
  { id: 6, title: 'Sertifikat Keahlian', icon: ShieldCheck },
  { id: 7, title: 'Magang / PKL', icon: Briefcase },
  { id: 8, title: 'Proyek Akhir', icon: Layers },
  { id: 9, title: 'Review & Submit', icon: CheckCircle2 },
];

export default function SkpiWizardPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [savingDraft, setSavingDraft] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState<any>(null);

  // Student & Program Data
  const [student, setStudent] = useState<any>(null);
  const [studyProgram, setStudyProgram] = useState<any>(null);
  const [institution, setInstitution] = useState<any>(null);
  const [curriculum, setCurriculum] = useState<any>(null);

  // Form State
  const [identityData, setIdentityData] = useState({
    fullName: '',
    birthPlace: '',
    birthDate: '',
    graduationYear: '',
    diplomaNumber: '',
  });

  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [internships, setInternships] = useState<Internship[]>([]);
  const [finalProjects, setFinalProjects] = useState<FinalProject[]>([
    { title: '', summary: '', year: new Date().getFullYear() },
  ]);

  const [declarationAgreed, setDeclarationAgreed] = useState(false);
  const [notes, setNotes] = useState('');

  // Load existing submission / draft data
  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch('/api/student/submission');
        if (res.ok) {
          const data = await res.json();
          if (data.student) {
            setStudent(data.student);
            setStudyProgram(data.student.studyProgram);
            setInstitution(data.student.studyProgram.institution);
            setCurriculum(data.student.studyProgram.curriculums?.[0]);

            setIdentityData({
              fullName: data.student.fullName || '',
              birthPlace: data.student.birthPlace || '',
              birthDate: data.student.birthDate ? data.student.birthDate.split('T')[0] : '',
              graduationYear: data.student.graduationYear?.toString() || new Date().getFullYear().toString(),
              diplomaNumber: data.student.diplomaNumber || '',
            });
          }

          if (data.submission) {
            setSubmissionId(data.submission.id);
            if (data.submission.achievements?.length) {
              setAchievements(data.submission.achievements);
            }
            if (data.submission.organizations?.length) {
              setOrganizations(data.submission.organizations);
            }
            if (data.submission.certificates?.length) {
              setCertificates(data.submission.certificates);
            }
            if (data.submission.internships?.length) {
              setInternships(data.submission.internships);
            }
            if (data.submission.finalProjects?.length) {
              setFinalProjects(data.submission.finalProjects);
            }
            if (data.submission.declarationAgreed) {
              setDeclarationAgreed(data.submission.declarationAgreed);
            }
            if (data.submission.notes) {
              setNotes(data.submission.notes);
            }
          }
        }
      } catch (err) {
        console.error('Error loading submission', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Save Draft Handler
  const handleSaveDraft = async () => {
    setSavingDraft(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const res = await fetch('/api/student/submission', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'SAVE_DRAFT',
          identityData,
          achievements,
          organizations,
          certificates,
          internships,
          finalProjects,
          declarationAgreed,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.message || 'Gagal menyimpan draft.');
      } else {
        setSuccessMessage('Draft berhasil disimpan di sistem! Anda dapat melanjutkan kapan saja.');
        if (data.submission?.id) {
          setSubmissionId(data.submission.id);
        }
        setTimeout(() => setSuccessMessage(''), 4000);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal menyimpan draft.');
    } finally {
      setSavingDraft(false);
    }
  };

  // Submit Handler
  const handleSubmitFinal = async () => {
    if (!declarationAgreed) {
      setErrorMessage('Anda wajib menyetujui pernyataan kebenaran data sebelum mengirim pengajuan.');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');

    try {
      const res = await fetch('/api/student/submission', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'SUBMIT',
          identityData,
          achievements,
          organizations,
          certificates,
          internships,
          finalProjects,
          declarationAgreed,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.message || 'Gagal mengirim pengajuan.');
        setSubmitting(false);
      } else {
        setSubmittedSuccess(data);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Terjadi kesalahan sistem.');
      setSubmitting(false);
    }
  };

  // Upload handler helper
  const handleFileUpload = async (
    file: File,
    category: string,
    onSuccess: (url: string) => void
  ) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);
    if (submissionId) {
      formData.append('submissionId', submissionId);
    }

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.file?.url) {
        onSuccess(data.file.url);
      } else {
        alert(data.message || 'Gagal mengunggah berkas.');
      }
    } catch (err) {
      alert('Error saat mengunggah berkas.');
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
        <p className="text-xs text-slate-500 mt-2">Memuat formulir pengisian SKPI...</p>
      </div>
    );
  }

  // Jika Berhasil Submit: Tampilkan Layar Sukses & Tombol Cetak PDF
  if (submittedSuccess) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center space-y-6">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto shadow-md">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
            Pengajuan Berhasil & Resmi
          </span>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Dokumen SKPI Anda Telah Diterbitkan!
          </h1>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Sistem telah menyimpan seluruh data dan menghasilkan dokumen Surat Keterangan Pendamping Ijazah (SKPI) resmi Anda.
          </p>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm text-xs font-mono max-w-md mx-auto text-slate-800">
          <p className="text-slate-500 font-sans text-[11px] mb-1">Nomor Referensi SKPI Resmi:</p>
          <strong className="text-blue-900 text-base">{submittedSuccess.submission.referenceNumber}</strong>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link
            href={submittedSuccess.documentUrl || `/skpi-doc/${submittedSuccess.submission.id}`}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-6 py-3.5 rounded-xl shadow-lg shadow-emerald-600/25 transition active:scale-95"
          >
            <Printer className="w-4 h-4" />
            Buka & Cetak PDF SKPI
          </Link>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm px-6 py-3.5 rounded-xl border border-slate-200 shadow-sm transition"
          >
            Kembali ke Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* HEADER WIZARD */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Formulir Pengisian SKPI
          </h1>
          <p className="text-xs text-slate-500">
            Program Studi: <strong className="text-blue-900">{studyProgram?.name} ({studyProgram?.level})</strong> &bull; Politeknik PGRI Banten
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={savingDraft}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 px-4 py-2.5 rounded-xl shadow-sm transition active:scale-95"
          >
            {savingDraft ? <Loader2 className="w-4 h-4 animate-spin text-blue-600" /> : <Save className="w-4 h-4 text-blue-600" />}
            Simpan Draft
          </button>
        </div>
      </div>

      {/* FEEDBACK MESSAGES */}
      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* STEP INDICATOR BAR */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <div className="flex items-center justify-between min-w-[700px] gap-2">
          {STEPS.map((s) => {
            const Icon = s.icon;
            const isActive = currentStep === s.id;
            const isDone = currentStep > s.id;

            return (
              <button
                key={s.id}
                onClick={() => setCurrentStep(s.id)}
                className={`flex-1 flex flex-col items-center gap-1.5 py-2 px-1 rounded-xl text-center transition ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 font-bold'
                    : isDone
                    ? 'text-emerald-700 font-semibold'
                    : 'text-slate-400 hover:text-slate-700 font-medium'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : isDone
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                </div>
                <span className="text-[10.5px] truncate max-w-[85px]">{s.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* WIZARD CONTENT PER STEP */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm">
        
        {/* STEP 1: IDENTITAS MAHASISWA */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="border-b pb-4 border-slate-100">
              <h2 className="text-base font-bold text-slate-900">
                1. Informasi Tentang Identitas Diri Pemegang SKPI
              </h2>
              <p className="text-xs text-slate-500">
                Data identitas yang akan tercantum pada Bagian 1 dokumen resmi SKPI
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  1.1 Nama Lengkap <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={identityData.fullName}
                  onChange={(e) => setIdentityData({ ...identityData, fullName: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  1.3 Nomor Induk Mahasiswa (NIM)
                </label>
                <input
                  type="text"
                  disabled
                  value={student?.nim || ''}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 font-mono text-slate-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  1.2 Tempat Lahir <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Serang"
                  value={identityData.birthPlace}
                  onChange={(e) => setIdentityData({ ...identityData, birthPlace: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  1.2 Tanggal Lahir <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={identityData.birthDate}
                  onChange={(e) => setIdentityData({ ...identityData, birthDate: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  1.4 Tahun Masuk
                </label>
                <input
                  type="text"
                  disabled
                  value={student?.entryYear || ''}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 text-slate-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  1.5 Tahun Lulus <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  placeholder="Contoh: 2026"
                  value={identityData.graduationYear}
                  onChange={(e) => setIdentityData({ ...identityData, graduationYear: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  1.6 Nomor Ijazah (Opsional jika belum terbit)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: TM 0103/PBB00343/VII/26"
                  value={identityData.diplomaNumber}
                  onChange={(e) => setIdentityData({ ...identityData, diplomaNumber: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  1.7 Gelar / Sebutan Lulusan
                </label>
                <input
                  type="text"
                  disabled
                  value={`${studyProgram?.degreeAbbr || ''} (${studyProgram?.degreeTitle || ''})`}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50 text-slate-600 font-semibold"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: IDENTITAS PENDIDIKAN */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="border-b pb-4 border-slate-100">
              <h2 className="text-base font-bold text-slate-900">
                2. Informasi Tentang Identitas Penyelenggara Program
              </h2>
              <p className="text-xs text-slate-500">
                Data institusi dan program pendidikan yang diambil otomatis dari konfigurasi resmi perguruan tinggi
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-slate-500 block mb-0.5">2.1 SK. Pendirian</span>
                <span className="font-bold text-slate-900">{institution?.skPendirian}</span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-slate-500 block mb-0.5">2.2 Nama Perguruan Tinggi</span>
                <span className="font-bold text-slate-900">{institution?.name}</span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-slate-500 block mb-0.5">2.3 Nama Program Studi</span>
                <span className="font-bold text-slate-900">{studyProgram?.name}</span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-slate-500 block mb-0.5">2.4 Peminatan</span>
                <span className="font-bold text-slate-900">{studyProgram?.specialization || studyProgram?.name}</span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-slate-500 block mb-0.5">2.5 Jenis Pendidikan</span>
                <span className="font-bold text-slate-900">{studyProgram?.educationType}</span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-slate-500 block mb-0.5">2.6 Jenjang Pendidikan</span>
                <span className="font-bold text-slate-900">{studyProgram?.level} ({studyProgram?.degreeTitle})</span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-slate-500 block mb-0.5">2.7 Jenjang Kualifikasi Sesuai KKNI</span>
                <span className="font-bold text-slate-900">{studyProgram?.levelKkni}</span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-slate-500 block mb-0.5">2.8 Persyaratan Penerimaan</span>
                <span className="font-bold text-slate-900">{studyProgram?.admissionRequirements}</span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-slate-500 block mb-0.5">2.9 Bahasa Pengantar Kuliah</span>
                <span className="font-bold text-slate-900">{studyProgram?.language}</span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-slate-500 block mb-0.5">2.10 Sistem Penilaian</span>
                <span className="font-bold text-slate-900">{studyProgram?.gradingSystem}</span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-slate-500 block mb-0.5">2.11 Lama Studi Reguler</span>
                <span className="font-bold text-slate-900">{studyProgram?.regularDuration}</span>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-slate-500 block mb-0.5">2.12 Jenis & Jenjang Pendidikan Lanjutan</span>
                <span className="font-bold text-slate-900">{studyProgram?.furtherEducation}</span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: CAPAIAN PEMBELAJARAN (CP) */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="border-b pb-4 border-slate-100">
              <h2 className="text-base font-bold text-slate-900">
                3.1 Capaian Pembelajaran (CP) Lulusan
              </h2>
              <p className="text-xs text-slate-500">
                Capaian pembelajaran kurikulum resmi program studi {studyProgram?.name} (KKNI) yang tercantum otomatis di SKPI
              </p>
            </div>

            <div className="space-y-6 text-xs">
              <div>
                <h3 className="font-bold text-blue-900 uppercase tracking-wide text-xs mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                  Kemampuan Di Bidang Kerja
                </h3>
                <ul className="space-y-2 pl-4 list-disc text-slate-700 leading-relaxed">
                  {curriculum?.learningOutcomes
                    ?.filter((item: any) => item.category === 'KEMAMPUAN_KERJA')
                    .map((item: any) => (
                      <li key={item.id}>{item.content}</li>
                    ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <h3 className="font-bold text-blue-900 uppercase tracking-wide text-xs mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                  Penguasaan Pengetahuan
                </h3>
                <ul className="space-y-2 pl-4 list-disc text-slate-700 leading-relaxed">
                  {curriculum?.learningOutcomes
                    ?.filter((item: any) => item.category === 'PENGUASAAN_PENGETAHUAN')
                    .map((item: any) => (
                      <li key={item.id}>{item.content}</li>
                    ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: PRESTASI & PENGHARGAAN (MULTI-ENTRY) */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b pb-4 border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  3.2.1 Prestasi / Penghargaan
                </h2>
                <p className="text-xs text-slate-500">
                  Tambahkan penghargaan, juara lomba akademik/non-akademik selama kuliah (Opsional)
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setAchievements([
                    ...achievements,
                    {
                      name: '',
                      event: '',
                      level: 'Lokal',
                      organizer: '',
                      year: new Date().getFullYear(),
                      description: '',
                    },
                  ])
                }
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-xl transition"
              >
                <Plus className="w-4 h-4" />
                Tambah Prestasi
              </button>
            </div>

            {achievements.length === 0 ? (
              <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <Award className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                <p className="text-xs font-semibold">Belum ada prestasi yang ditambahkan.</p>
                <p className="text-[11px]">Jika tidak memiliki prestasi, Anda dapat melanjutkan ke langkah berikutnya.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {achievements.map((ach, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 relative">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                      <span className="text-xs font-bold text-slate-700">Prestasi #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => setAchievements(achievements.filter((_, i) => i !== idx))}
                        className="text-rose-500 hover:text-rose-700 text-xs flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Hapus
                      </button>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nama Prestasi / Juara *</label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: Juara 1 Lomba CAD/CAM"
                          value={ach.name}
                          onChange={(e) => {
                            const updated = [...achievements];
                            updated[idx].name = e.target.value;
                            setAchievements(updated);
                          }}
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nama Kegiatan / Event</label>
                        <input
                          type="text"
                          placeholder="Contoh: Banten Vocational Expo"
                          value={ach.event}
                          onChange={(e) => {
                            const updated = [...achievements];
                            updated[idx].event = e.target.value;
                            setAchievements(updated);
                          }}
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Tingkat</label>
                        <select
                          value={ach.level}
                          onChange={(e) => {
                            const updated = [...achievements];
                            updated[idx].level = e.target.value;
                            setAchievements(updated);
                          }}
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white"
                        >
                          <option value="Lokal">Lokal / Kampus</option>
                          <option value="Regional">Regional / Provinsi</option>
                          <option value="Nasional">Nasional</option>
                          <option value="Internasional">Internasional</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Penyelenggara</label>
                        <input
                          type="text"
                          placeholder="Contoh: Dinas Pendidikan Banten"
                          value={ach.organizer}
                          onChange={(e) => {
                            const updated = [...achievements];
                            updated[idx].organizer = e.target.value;
                            setAchievements(updated);
                          }}
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Tahun</label>
                        <input
                          type="number"
                          value={ach.year}
                          onChange={(e) => {
                            const updated = [...achievements];
                            updated[idx].year = parseInt(e.target.value, 10) || new Date().getFullYear();
                            setAchievements(updated);
                          }}
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Upload Piagam / Bukti</label>
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              handleFileUpload(file, 'ACHIEVEMENT', (url) => {
                                const updated = [...achievements];
                                updated[idx].fileUrl = url;
                                setAchievements(updated);
                              });
                            }
                          }}
                          className="w-full text-[10px] text-slate-500 file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-blue-50 file:text-blue-700"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STEP 5: ORGANISASI (MULTI-ENTRY) */}
        {currentStep === 5 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b pb-4 border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  3.2.2 Keikutsertaan dalam Organisasi
                </h2>
                <p className="text-xs text-slate-500">
                  Pengalaman organisasi kemahasiswaan atau kepemudaan (Opsional)
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setOrganizations([
                    ...organizations,
                    { name: '', position: '', period: '', description: '' },
                  ])
                }
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-xl transition"
              >
                <Plus className="w-4 h-4" />
                Tambah Organisasi
              </button>
            </div>

            {organizations.length === 0 ? (
              <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <Users className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                <p className="text-xs font-semibold">Belum ada organisasi yang ditambahkan.</p>
                <p className="text-[11px]">Jika tidak memiliki riwayat organisasi, Anda dapat langsung lanjut.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {organizations.map((org, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                      <span className="text-xs font-bold text-slate-700">Organisasi #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => setOrganizations(organizations.filter((_, i) => i !== idx))}
                        className="text-rose-500 hover:text-rose-700 text-xs flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Hapus
                      </button>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nama Organisasi *</label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: Himpunan Mahasiswa Mesin"
                          value={org.name}
                          onChange={(e) => {
                            const updated = [...organizations];
                            updated[idx].name = e.target.value;
                            setOrganizations(updated);
                          }}
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Jabatan / Posisi *</label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: Koordinator Divisi Litbang"
                          value={org.position}
                          onChange={(e) => {
                            const updated = [...organizations];
                            updated[idx].position = e.target.value;
                            setOrganizations(updated);
                          }}
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Periode Keaktifan</label>
                        <input
                          type="text"
                          placeholder="Contoh: 2017 - 2018"
                          value={org.period}
                          onChange={(e) => {
                            const updated = [...organizations];
                            updated[idx].period = e.target.value;
                            setOrganizations(updated);
                          }}
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STEP 6: SERTIFIKAT KEAHLIAN (MULTI-ENTRY) */}
        {currentStep === 6 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b pb-4 border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  3.2.3 Sertifikat Keahlian
                </h2>
                <p className="text-xs text-slate-500">
                  Sertifikat kompetensi, pelatihan keahlian teknis, atau sertifikasi BNSP (Opsional)
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setCertificates([
                    ...certificates,
                    { name: '', issuer: '', certificateNumber: '' },
                  ])
                }
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-xl transition"
              >
                <Plus className="w-4 h-4" />
                Tambah Sertifikat
              </button>
            </div>

            {certificates.length === 0 ? (
              <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <ShieldCheck className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                <p className="text-xs font-semibold">Belum ada sertifikat keahlian yang ditambahkan.</p>
                <p className="text-[11px]">Jika tidak memiliki sertifikat keahlian, silakan lanjutkan.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {certificates.map((cert, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                      <span className="text-xs font-bold text-slate-700">Sertifikat #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => setCertificates(certificates.filter((_, i) => i !== idx))}
                        className="text-rose-500 hover:text-rose-700 text-xs flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Hapus
                      </button>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nama Sertifikat *</label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: Pengoperasian Mesin CNC Milling"
                          value={cert.name}
                          onChange={(e) => {
                            const updated = [...certificates];
                            updated[idx].name = e.target.value;
                            setCertificates(updated);
                          }}
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Lembaga Penerbit *</label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: BNSP / LSP Logam Mesin"
                          value={cert.issuer}
                          onChange={(e) => {
                            const updated = [...certificates];
                            updated[idx].issuer = e.target.value;
                            setCertificates(updated);
                          }}
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nomor Sertifikat</label>
                        <input
                          type="text"
                          placeholder="Contoh: CERT-2019-0982"
                          value={cert.certificateNumber}
                          onChange={(e) => {
                            const updated = [...certificates];
                            updated[idx].certificateNumber = e.target.value;
                            setCertificates(updated);
                          }}
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STEP 7: KERJA PRAKTIK / MAGANG (MULTI-ENTRY) */}
        {currentStep === 7 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b pb-4 border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  3.2.4 Kerja Praktik / Magang
                </h2>
                <p className="text-xs text-slate-500">
                  Pengalaman kerja praktik atau magang industri (contoh: Pt. Siemens Indonesia)
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setInternships([
                    ...internships,
                    { companyName: '', location: '', period: '', description: '' },
                  ])
                }
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-2 rounded-xl transition"
              >
                <Plus className="w-4 h-4" />
                Tambah Magang
              </button>
            </div>

            {internships.length === 0 ? (
              <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <Briefcase className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                <p className="text-xs font-semibold">Belum ada data magang.</p>
                <p className="text-[11px]">Klik &apos;Tambah Magang&apos; untuk memasukkan riwayat kerja praktik Anda.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {internships.map((intern, idx) => (
                  <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                      <span className="text-xs font-bold text-slate-700">Magang #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => setInternships(internships.filter((_, i) => i !== idx))}
                        className="text-rose-500 hover:text-rose-700 text-xs flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Hapus
                      </button>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Nama Perusahaan / Instansi *</label>
                        <input
                          type="text"
                          required
                          placeholder="Contoh: Pt. Siemens Indonesia"
                          value={intern.companyName}
                          onChange={(e) => {
                            const updated = [...internships];
                            updated[idx].companyName = e.target.value;
                            setInternships(updated);
                          }}
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Lokasi</label>
                        <input
                          type="text"
                          placeholder="Contoh: Cilegon"
                          value={intern.location}
                          onChange={(e) => {
                            const updated = [...internships];
                            updated[idx].location = e.target.value;
                            setInternships(updated);
                          }}
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">Periode Magang</label>
                        <input
                          type="text"
                          placeholder="Contoh: Januari - Maret 2019"
                          value={intern.period}
                          onChange={(e) => {
                            const updated = [...internships];
                            updated[idx].period = e.target.value;
                            setInternships(updated);
                          }}
                          className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 focus:outline-none bg-white"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STEP 8: PROYEK AKHIR */}
        {currentStep === 8 && (
          <div className="space-y-6">
            <div className="border-b pb-4 border-slate-100">
              <h2 className="text-base font-bold text-slate-900">
                3.2.5 Proyek Akhir / Tugas Akhir
              </h2>
              <p className="text-xs text-slate-500">
                Judul dan ringkasan penelitian atau tugas akhir kelulusan Anda
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Judul Proyek Akhir <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="Contoh: OPTIMALISASI KETINGGIAN POSISI TANGKI DENGAN TEKNOLOGI POMPA VAKUM PADA KETINGGIAN 2 METER DAN 3 METER"
                  value={finalProjects[0]?.title || ''}
                  onChange={(e) => {
                    const updated = [...finalProjects];
                    if (!updated[0]) updated[0] = { title: '', summary: '', year: new Date().getFullYear() };
                    updated[0].title = e.target.value;
                    setFinalProjects(updated);
                  }}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ringkasan / Abstrak Singkat
                </label>
                <textarea
                  rows={3}
                  placeholder="Ringkasan singkat mengenai fokus dan tujuan tugas akhir Anda"
                  value={finalProjects[0]?.summary || ''}
                  onChange={(e) => {
                    const updated = [...finalProjects];
                    if (!updated[0]) updated[0] = { title: '', summary: '', year: new Date().getFullYear() };
                    updated[0].summary = e.target.value;
                    setFinalProjects(updated);
                  }}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 9: REVIEW & SUBMIT */}
        {currentStep === 9 && (
          <div className="space-y-6">
            <div className="border-b pb-4 border-slate-100">
              <h2 className="text-base font-bold text-slate-900">
                9. Review Pengajuan & Pernyataan Kebenaran Data
              </h2>
              <p className="text-xs text-slate-500">
                Periksa kembali data Anda sebelum mengirimkan pengajuan dan menerbitkan PDF secara otomatis
              </p>
            </div>

            {/* RINGKASAN DATA */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-4 text-xs">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-500 block">Nama Pemegang SKPI</span>
                  <span className="font-bold text-slate-900 text-sm">{identityData.fullName || student.fullName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">NIM & Program Studi</span>
                  <span className="font-bold text-slate-900 text-sm">{student.nim} &bull; {studyProgram.name}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Tempat, Tanggal Lahir</span>
                  <span className="font-semibold text-slate-800">{identityData.birthPlace || '-'}, {identityData.birthDate || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Tahun Lulus & No Ijazah</span>
                  <span className="font-semibold text-slate-800">{identityData.graduationYear || '-'} &bull; {identityData.diplomaNumber || '-'}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 grid grid-cols-4 gap-2 text-center">
                <div className="bg-white p-2 rounded-lg border border-slate-200">
                  <div className="font-bold text-blue-900 text-base">{achievements.length}</div>
                  <div className="text-[10px] text-slate-500">Prestasi</div>
                </div>
                <div className="bg-white p-2 rounded-lg border border-slate-200">
                  <div className="font-bold text-blue-900 text-base">{organizations.length}</div>
                  <div className="text-[10px] text-slate-500">Organisasi</div>
                </div>
                <div className="bg-white p-2 rounded-lg border border-slate-200">
                  <div className="font-bold text-blue-900 text-base">{certificates.length}</div>
                  <div className="text-[10px] text-slate-500">Sertifikat</div>
                </div>
                <div className="bg-white p-2 rounded-lg border border-slate-200">
                  <div className="font-bold text-blue-900 text-base">{internships.length}</div>
                  <div className="text-[10px] text-slate-500">Magang</div>
                </div>
              </div>
            </div>

            {/* PERNYATAAN KEBENARAN DATA */}
            <div className="p-4 bg-blue-50/60 border border-blue-200 rounded-2xl space-y-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={declarationAgreed}
                  onChange={(e) => setDeclarationAgreed(e.target.checked)}
                  className="mt-0.5 w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                />
                <span className="text-xs text-slate-700 leading-relaxed">
                  <strong>Pernyataan Kebenaran Data:</strong> Saya menyatakan dengan sebenar-benarnya bahwa seluruh data, informasi akademik, prestasi, sertifikasi, dan riwayat yang saya cantumkan dalam pengajuan Surat Keterangan Pendamping Ijazah (SKPI) ini adalah sah, benar, dan dapat dipertanggungjawabkan sesuai hukum dan peraturan yang berlaku.
                </span>
              </label>
            </div>
          </div>
        )}

        {/* WIZARD NAVIGATION BUTTONS */}
        <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            disabled={currentStep === 1}
            onClick={() => setCurrentStep(currentStep - 1)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 disabled:opacity-40 transition px-3 py-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Sebelumnya
          </button>

          <div className="flex items-center gap-3">
            {currentStep < 9 ? (
              <button
                type="button"
                onClick={() => setCurrentStep(currentStep + 1)}
                className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-5 py-2.5 rounded-xl shadow-md transition active:scale-95"
              >
                Lanjutkan
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitFinal}
                disabled={submitting || !declarationAgreed}
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-lg shadow-emerald-600/25 transition disabled:opacity-60 active:scale-95"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sedang Membuat Dokumen SKPI...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Kirim Pengajuan & Buat PDF Sekarang
                  </>
                )}
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
