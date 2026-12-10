import Link from 'next/link';
import { cookies } from 'next/headers';
import { TOKEN_COOKIE_NAME, verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import {
  FileText,
  CheckCircle2,
  Clock,
  Printer,
  Download,
  AlertCircle,
  ArrowRight,
  Sparkles,
  BookOpen,
  Calendar,
  Award,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function StudentDashboardPage() {
  const token = cookies().get(TOKEN_COOKIE_NAME)?.value;
  const session = verifyToken(token!);

  const student = await prisma.student.findUnique({
    where: { id: session!.userId },
    include: {
      studyProgram: true,
      submissions: {
        orderBy: { createdAt: 'desc' },
        include: {
          documents: true,
          _count: {
            select: {
              achievements: true,
              organizations: true,
              certificates: true,
              internships: true,
              finalProjects: true,
            },
          },
        },
      },
    },
  });

  if (!student) return null;

  const latestSubmission = student.submissions[0];
  const isSubmitted = latestSubmission?.status === 'SUBMITTED';
  const isDraft = latestSubmission?.status === 'DRAFT';

  // Hitung kelengkapan profil
  const profileFields = [
    { label: 'Nama Lengkap', filled: Boolean(student.fullName) },
    { label: 'NIM', filled: Boolean(student.nim) },
    { label: 'Program Studi', filled: Boolean(student.studyProgramId) },
    { label: 'Tempat Lahir', filled: Boolean(student.birthPlace) },
    { label: 'Tanggal Lahir', filled: Boolean(student.birthDate) },
    { label: 'Tahun Lulus', filled: Boolean(student.graduationYear) },
    { label: 'Nomor Ijazah', filled: Boolean(student.diplomaNumber) },
  ];
  const filledCount = profileFields.filter((f) => f.filled).length;
  const profilePercent = Math.round((filledCount / profileFields.length) * 100);

  return (
    <div className="space-y-8">
      {/* WELCOME BANNER */}
      <div className="bg-gradient-to-r from-blue-700 via-blue-800 to-indigo-900 rounded-2xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-white/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider bg-blue-500/30 text-blue-100 px-3 py-1 rounded-full border border-blue-400/30">
              Selamat Datang Kembali
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {student.fullName}
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 flex flex-wrap items-center gap-3">
              <span>NIM: <strong className="text-white font-mono">{student.nim}</strong></span>
              <span>&bull;</span>
              <span>Program Studi: <strong className="text-white">{student.studyProgram.name} ({student.studyProgram.level})</strong></span>
              <span>&bull;</span>
              <span>Angkatan: <strong className="text-white">{student.entryYear}</strong></span>
            </p>
          </div>

          <div className="flex-shrink-0">
            {isSubmitted ? (
              <Link
                href={`/skpi-doc/${latestSubmission.id}`}
                className="inline-flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-xl shadow-md transition active:scale-95"
              >
                <Printer className="w-4 h-4" />
                Lihat & Cetak PDF SKPI
              </Link>
            ) : isDraft ? (
              <Link
                href="/dashboard/skpi"
                className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-xl shadow-md transition active:scale-95"
              >
                <FileText className="w-4 h-4" />
                Lanjutkan Draft SKPI
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link
                href="/dashboard/skpi"
                className="inline-flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-xl shadow-md transition active:scale-95"
              >
                <FileText className="w-4 h-4" />
                Mulai Isi SKPI Sekarang
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* STATUS & OVERVIEW GRID */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Status SKPI */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Status Dokumen SKPI
              </span>
              <FileText className="w-5 h-5 text-blue-600" />
            </div>

            {isSubmitted ? (
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold px-3 py-1.5 rounded-lg">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Terkirim & Dokumen PDF Siap
                </div>
                <div className="text-xs text-slate-600 space-y-1">
                  <p>Nomor Dokumen: <strong className="text-slate-900 font-mono">{latestSubmission.referenceNumber}</strong></p>
                  <p>Tanggal Pengajuan: <strong className="text-slate-900">{latestSubmission.submittedAt ? new Date(latestSubmission.submittedAt).toLocaleDateString('id-ID') : '-'}</strong></p>
                </div>
              </div>
            ) : isDraft ? (
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold px-3 py-1.5 rounded-lg">
                  <Clock className="w-4 h-4 text-amber-600" />
                  Dalam Proses Pengisian (Draft)
                </div>
                <p className="text-xs text-slate-600">
                  Data draft tersimpan aman di sistem. Anda dapat melengkapi informasi kapan saja.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-slate-500" />
                  Belum Mengisi Formulir
                </div>
                <p className="text-xs text-slate-600">
                  Silakan mulai melengkapi formulir pengajuan SKPI Anda.
                </p>
              </div>
            )}
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100">
            <Link
              href="/dashboard/skpi"
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center justify-between"
            >
              <span>{isSubmitted ? 'Buka Formulir / Perbarui' : 'Buka Formulir SKPI'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Kelengkapan Profil */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Kelengkapan Profil
              </span>
              <span className="text-xs font-extrabold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                {profilePercent}%
              </span>
            </div>

            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-4">
              <div
                className={`h-full transition-all duration-500 ${
                  profilePercent === 100 ? 'bg-emerald-500' : 'bg-blue-600'
                }`}
                style={{ width: `${profilePercent}%` }}
              />
            </div>

            <div className="text-xs text-slate-600 space-y-1">
              <p>Tempat, Tanggal Lahir: <strong className="text-slate-800">{student.birthPlace || '-'}, {student.birthDate ? new Date(student.birthDate).toLocaleDateString('id-ID') : '-'}</strong></p>
              <p>Nomor Ijazah: <strong className="text-slate-800">{student.diplomaNumber || '(Belum diisi)'}</strong></p>
              <p>Tahun Lulus: <strong className="text-slate-800">{student.graduationYear || '(Belum diisi)'}</strong></p>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100">
            <Link
              href="/dashboard/profile"
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center justify-between"
            >
              <span>Lengkapi Profil</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Informasi Instan Tanpa Approval */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Ketentuan Penerbitan
              </span>
              <Sparkles className="w-5 h-5 text-amber-500" />
            </div>

            <h3 className="text-sm font-bold text-slate-900 mb-2">
              Langsung Cetak & Unduh PDF
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Setelah seluruh formulir diisi dan pernyataan kebenaran data disetujui, Anda dapat langsung melihat preview dan mencetak dokumen SKPI 3 halaman tanpa harus menunggu verifikasi atau persetujuan admin.
            </p>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 text-xs font-medium text-slate-500 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            Standar Format Resmi Politeknik
          </div>
        </div>
      </div>

      {/* RIWAYAT PENGAJUAN */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Riwayat Pengajuan SKPI</h2>
            <p className="text-xs text-slate-500">Daftar berkas pengajuan SKPI Anda yang tersimpan di sistem</p>
          </div>
        </div>

        {student.submissions.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">Nomor Referensi</th>
                  <th className="px-6 py-3.5">Program Studi</th>
                  <th className="px-6 py-3.5">Tanggal</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Item Prestasi/Magang</th>
                  <th className="px-6 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {student.submissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-6 py-4 font-mono font-bold text-blue-900">
                      {sub.referenceNumber}
                    </td>
                    <td className="px-6 py-4">
                      {student.studyProgram.name}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {sub.submittedAt
                        ? new Date(sub.submittedAt).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : 'Draft (Belum Submit)'}
                    </td>
                    <td className="px-6 py-4">
                      {sub.status === 'SUBMITTED' ? (
                        <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2.5 py-1 rounded-full">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Terkirim (PDF Siap)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 text-[10px] font-bold px-2.5 py-1 rounded-full">
                          <Clock className="w-3 h-3 text-amber-600" />
                          Draft
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {sub._count.achievements} Prestasi &bull; {sub._count.certificates} Sertifikat &bull; {sub._count.internships} Magang
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {sub.status === 'SUBMITTED' ? (
                        <Link
                          href={`/skpi-doc/${sub.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg shadow-sm transition"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          Buka & Cetak PDF
                        </Link>
                      ) : (
                        <Link
                          href="/dashboard/skpi"
                          className="inline-flex items-center gap-1 text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-lg shadow-sm transition"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Lanjutkan
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-slate-500 space-y-3">
            <FileText className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold">Belum ada pengajuan SKPI</p>
            <p className="text-xs max-w-sm mx-auto">
              Anda belum membuat pengajuan dokumen SKPI. Klik tombol di bawah untuk memulai pengisian data.
            </p>
            <div className="pt-2">
              <Link
                href="/dashboard/skpi"
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 rounded-xl transition"
              >
                Mulai Pengisian Formulir
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
