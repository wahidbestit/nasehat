import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Printer, ArrowLeft, ShieldCheck, Download, Award, Building, FileCheck } from 'lucide-react';
import PrintButton from './PrintButton';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: { id: string };
}

export default async function SkpiDocumentPage({ params }: PageProps) {
  // Query submission with its children
  const submission = await prisma.skpiSubmission.findUnique({
    where: { id: params.id },
    include: {
      student: true,
      studyProgram: {
        include: {
          curriculums: {
            where: { isActive: true },
            include: {
              learningOutcomes: {
                orderBy: { orderNum: 'asc' },
              },
            },
          },
        },
      },
      achievements: true,
      organizations: true,
      certificates: true,
      internships: true,
      finalProjects: true,
    },
  });

  if (!submission) {
    notFound();
  }

  // Always fetch latest institution data directly to guarantee changes from admin/institution are reflected immediately!
  const institution = (await prisma.institution.findFirst()) || {
    name: 'POLITEKNIK PGRI BANTEN',
    skPendirian: '143/D/0/2003',
    address: 'Cilegon Business Square, Banten 42423',
    phone: '(0254) 8493568',
    email: 'educ@politeknikpgribanten.ac.id',
    website: 'https://politeknikpgribanten.ac.id',
    directorName: 'Arief Rahman, S.T., M.T.',
    directorNip: '197508122003121002',
    logoUrl: null,
    stampUrl: null,
  };

  const { student, studyProgram } = submission;
  const curriculum = studyProgram.curriculums[0];

  const cpKerja = curriculum?.learningOutcomes.filter(
    (item) => item.category === 'KEMAMPUAN_KERJA'
  ) || [];

  const cpPengetahuan = curriculum?.learningOutcomes.filter(
    (item) => item.category === 'PENGUASAAN_PENGETAHUAN'
  ) || [];

  const formattedBirthDate = student.birthDate
    ? new Date(student.birthDate).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '-';

  const issuedDate = submission.submittedAt
    ? new Date(submission.submittedAt).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });

  return (
    <div className="min-h-screen bg-slate-100 py-6 print:p-0 print:bg-white text-slate-900 skpi-official-doc">
      {/* ACTION BAR (Hidden when printed) */}
      <div className="no-print max-w-5xl mx-auto mb-6 px-4">
        <div className="bg-white border border-slate-200 shadow-md rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-600 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali
            </Link>
            <div className="flex items-center gap-1.5 text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Dokumen Resmi Terbit (Tanpa Perlu Approval)
            </div>
          </div>
          <div className="flex items-center gap-2">
            <PrintButton />
          </div>
        </div>
      </div>

      {/* A4 DOCUMENT CONTAINER */}
      <div className="max-w-[210mm] mx-auto bg-white shadow-2xl print:shadow-none space-y-8 print:space-y-0 text-slate-900">
        
        {/* ==================== HALAMAN 1 ==================== */}
        <section className="print-page w-[210mm] min-h-[297mm] p-[16mm] bg-white flex flex-col justify-between text-[11px] leading-relaxed relative">
          <div>
            {/* KOP SURAT FORMAL */}
            <div className="flex items-center gap-4 pb-3 border-b-[2.5px] border-slate-900">
              {/* LOGO RESMI INSTITUSI */}
              <div className="w-18 h-18 flex-shrink-0 flex items-center justify-center">
                {institution.logoUrl ? (
                  <img
                    src={institution.logoUrl}
                    alt="Logo Perguruan Tinggi"
                    className="max-h-16 max-w-16 object-contain"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full border-2 border-blue-900 bg-blue-50/50 flex flex-col items-center justify-center text-center p-1 shadow-xs">
                    <span className="text-[8.5px] font-black text-blue-950 uppercase leading-none">POLITEKNIK</span>
                    <span className="text-[7px] font-bold text-emerald-700 leading-tight">PGRI BANTEN</span>
                    <span className="text-[6px] text-slate-500">Cilegon</span>
                  </div>
                )}
              </div>

              {/* TEKS IDENTITAS KOP */}
              <div className="flex-1 text-center pr-2">
                <p className="text-[10px] font-bold tracking-widest text-slate-700 uppercase">
                  KEMENTERIAN PENDIDIKAN TINGGI, SAINS, DAN TEKNOLOGI
                </p>
                <h2 className="text-base sm:text-lg font-black text-blue-950 uppercase tracking-wide leading-tight my-0.5">
                  {institution.name}
                </h2>
                <p className="text-[10px] text-slate-600 leading-tight">
                  {institution.address} &bull; Telp: {institution.phone}
                </p>
                <p className="text-[9.5px] text-slate-600 leading-tight">
                  Email: {institution.email} &bull; Website: {institution.website}
                </p>
              </div>
            </div>
            {/* Garis Ganda Formal Kop Surat */}
            <div className="w-full border-b border-slate-900 mt-[1.5px] mb-4"></div>

            {/* JUDUL DOKUMEN & NOMOR REFERENSI */}
            <div className="text-center mb-5">
              <h1 className="text-lg font-black text-slate-950 uppercase tracking-wider">
                SURAT KETERANGAN PENDAMPING IJAZAH
              </h1>
              <p className="text-xs font-semibold text-slate-600 italic tracking-wider">
                DIPLOMA SUPPLEMENT
              </p>
              
              <div className="inline-block mt-2 px-3.5 py-1 bg-slate-50 border border-slate-300 rounded-md">
                <span className="text-xs font-mono font-bold text-blue-950">
                  Nomor: {submission.referenceNumber}
                </span>
              </div>

              <p className="text-[10.5px] text-slate-700 max-w-xl mx-auto mt-2 text-center leading-normal italic">
                Surat Keterangan Pendamping Ijazah (SKPI) ini dikeluarkan oleh {institution.name} sebagai pelengkap ijazah yang menerangkan kualifikasi, capaian pembelajaran, dan rekam jejak pemegang ijazah.
              </p>
            </div>

            {/* BAGIAN I: IDENTITAS DIRI PEMEGANG SKPI */}
            <div className="mb-5">
              <div className="bg-slate-900 text-white font-bold text-[11px] px-3 py-1.5 rounded-t-md uppercase tracking-wider flex items-center justify-between">
                <span>I. INFORMASI TENTANG IDENTITAS DIRI PEMEGANG SKPI</span>
                <span className="text-[9.5px] font-normal text-slate-300 italic">Holder Information</span>
              </div>

              <div className="border border-slate-300 border-t-0 rounded-b-md p-3 text-[11px]">
                <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                  <div className="flex border-b border-slate-100 pb-1.5">
                    <span className="w-38 text-slate-600 font-medium">1.1 Nama Lengkap</span>
                    <span className="font-bold text-slate-900 flex-1">{student.fullName}</span>
                  </div>

                  <div className="flex border-b border-slate-100 pb-1.5">
                    <span className="w-38 text-slate-600 font-medium">1.5 Tahun Kelulusan</span>
                    <span className="font-bold text-slate-900 flex-1">{student.graduationYear || '-'}</span>
                  </div>

                  <div className="flex border-b border-slate-100 pb-1.5">
                    <span className="w-38 text-slate-600 font-medium">1.2 Tempat & Tanggal Lahir</span>
                    <span className="font-semibold text-slate-800 flex-1">{student.birthPlace || '-'}, {formattedBirthDate}</span>
                  </div>

                  <div className="flex border-b border-slate-100 pb-1.5">
                    <span className="w-38 text-slate-600 font-medium">1.6 Nomor Seri Ijazah</span>
                    <span className="font-mono font-bold text-slate-900 flex-1">{student.diplomaNumber || '-'}</span>
                  </div>

                  <div className="flex border-b border-slate-100 pb-1.5">
                    <span className="w-38 text-slate-600 font-medium">1.3 Nomor Induk Mahasiswa</span>
                    <span className="font-mono font-bold text-blue-900 flex-1">{student.nim}</span>
                  </div>

                  <div className="flex border-b border-slate-100 pb-1.5">
                    <span className="w-38 text-slate-600 font-medium">1.7 Gelar & Sebutan</span>
                    <span className="font-bold text-slate-900 flex-1">{studyProgram.degreeAbbr} ({studyProgram.degreeTitle})</span>
                  </div>

                  <div className="flex">
                    <span className="w-38 text-slate-600 font-medium">1.4 Tahun Masuk</span>
                    <span className="font-bold text-slate-800 flex-1">{student.entryYear}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* BAGIAN II: IDENTITAS PENYELENGGARA PROGRAM */}
            <div>
              <div className="bg-slate-900 text-white font-bold text-[11px] px-3 py-1.5 rounded-t-md uppercase tracking-wider flex items-center justify-between">
                <span>II. INFORMASI TENTANG IDENTITAS PENYELENGGARA PROGRAM</span>
                <span className="text-[9.5px] font-normal text-slate-300 italic">Awarding Institution Information</span>
              </div>

              <div className="border border-slate-300 border-t-0 rounded-b-md p-3 text-[11px]">
                <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                  <div className="flex border-b border-slate-100 pb-1.5">
                    <span className="w-38 text-slate-600 font-medium">2.1 SK Pendirian PT</span>
                    <span className="font-mono font-bold text-slate-900 flex-1">{institution.skPendirian}</span>
                  </div>

                  <div className="flex border-b border-slate-100 pb-1.5">
                    <span className="w-38 text-slate-600 font-medium">2.7 Jenjang KKNI</span>
                    <span className="font-bold text-slate-900 flex-1">{studyProgram.levelKkni}</span>
                  </div>

                  <div className="flex border-b border-slate-100 pb-1.5">
                    <span className="w-38 text-slate-600 font-medium">2.2 Perguruan Tinggi</span>
                    <span className="font-bold text-slate-900 flex-1">{institution.name}</span>
                  </div>

                  <div className="flex border-b border-slate-100 pb-1.5">
                    <span className="w-38 text-slate-600 font-medium">2.8 Syarat Penerimaan</span>
                    <span className="font-semibold text-slate-800 flex-1">{studyProgram.admissionRequirements}</span>
                  </div>

                  <div className="flex border-b border-slate-100 pb-1.5">
                    <span className="w-38 text-slate-600 font-medium">2.3 Program Studi</span>
                    <span className="font-bold text-blue-900 flex-1">{studyProgram.name}</span>
                  </div>

                  <div className="flex border-b border-slate-100 pb-1.5">
                    <span className="w-38 text-slate-600 font-medium">2.9 Bahasa Pengantar</span>
                    <span className="font-semibold text-slate-800 flex-1">{studyProgram.language}</span>
                  </div>

                  <div className="flex border-b border-slate-100 pb-1.5">
                    <span className="w-38 text-slate-600 font-medium">2.4 Peminatan</span>
                    <span className="font-semibold text-slate-800 flex-1">{studyProgram.specialization || studyProgram.name}</span>
                  </div>

                  <div className="flex border-b border-slate-100 pb-1.5">
                    <span className="w-38 text-slate-600 font-medium">2.10 Sistem Penilaian</span>
                    <span className="font-mono font-semibold text-slate-800 flex-1">{studyProgram.gradingSystem}</span>
                  </div>

                  <div className="flex border-b border-slate-100 pb-1.5">
                    <span className="w-38 text-slate-600 font-medium">2.5 Jenis Pendidikan</span>
                    <span className="font-semibold text-slate-800 flex-1">{studyProgram.educationType}</span>
                  </div>

                  <div className="flex border-b border-slate-100 pb-1.5">
                    <span className="w-38 text-slate-600 font-medium">2.11 Lama Studi Reguler</span>
                    <span className="font-semibold text-slate-800 flex-1">{studyProgram.regularDuration}</span>
                  </div>

                  <div className="flex">
                    <span className="w-38 text-slate-600 font-medium">2.6 Jenjang Pendidikan</span>
                    <span className="font-semibold text-slate-800 flex-1">{studyProgram.level} ({studyProgram.degreeTitle})</span>
                  </div>

                  <div className="flex">
                    <span className="w-38 text-slate-600 font-medium">2.12 Pendidikan Lanjut</span>
                    <span className="font-semibold text-slate-800 flex-1">{studyProgram.furtherEducation}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* FOOTER HALAMAN 1 */}
          <div className="flex justify-between items-center text-[9.5px] text-slate-400 pt-2.5 border-t border-slate-200 mt-4">
            <span>Sistem Informasi SKPI Resmi &bull; {institution.name}</span>
            <span>Halaman 1 dari 3</span>
          </div>
        </section>

        {/* ==================== HALAMAN 2 ==================== */}
        <section className="print-page w-[210mm] min-h-[297mm] p-[16mm] bg-white flex flex-col justify-between text-[11px] leading-relaxed relative">
          <div>
            {/* MINI HEADER HALAMAN 2 */}
            <div className="flex justify-between items-center pb-1.5 mb-3 border-b border-slate-300 text-[10px] font-semibold text-slate-600">
              <span className="font-bold text-slate-800 uppercase">{institution.name} &bull; SKPI</span>
              <span>Nomor: {submission.referenceNumber}</span>
            </div>

            {/* BAGIAN III: KUALIFIKASI DAN CAPAIAN PEMBELAJARAN */}
            <div className="bg-slate-900 text-white font-bold text-[11px] px-3 py-1.5 rounded-t-md uppercase tracking-wider flex items-center justify-between mb-3">
              <span>III. INFORMASI TENTANG KUALIFIKASI DAN HASIL YANG DICAPAI</span>
              <span className="text-[9.5px] font-normal text-slate-300 italic">Learning Outcomes and Results</span>
            </div>

            <div className="space-y-3.5">
              {/* 3.1 CAPAIAN PEMBELAJARAN */}
              <div>
                <h3 className="font-bold text-xs text-slate-950 mb-1.5">
                  3.1 Capaian Pembelajaran Lulusan (Learning Outcomes) Program Studi {studyProgram.name}:
                </h3>

                {/* Kemampuan Kerja */}
                <div className="border border-slate-200 rounded-lg p-2.5 bg-slate-50/50 mb-2.5">
                  <h4 className="font-bold text-[10.5px] text-blue-900 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                    A. KEMAMPUAN DI BIDANG KERJA (Working Competencies)
                  </h4>
                  <ol className="space-y-1 pl-4 text-justify list-decimal text-slate-800 text-[10px] leading-relaxed">
                    {cpKerja.map((cp) => (
                      <li key={cp.id} className="pl-1">{cp.content}</li>
                    ))}
                  </ol>
                </div>

                {/* Penguasaan Pengetahuan */}
                <div className="border border-slate-200 rounded-lg p-2.5 bg-slate-50/50">
                  <h4 className="font-bold text-[10.5px] text-indigo-900 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                    B. PENGUASAAN PENGETAHUAN (Knowledge Competencies)
                  </h4>
                  <ol className="space-y-1 pl-4 text-justify list-decimal text-slate-800 text-[10px] leading-relaxed">
                    {cpPengetahuan.map((cp) => (
                      <li key={cp.id} className="pl-1">{cp.content}</li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* 3.2 INFORMASI TAMBAHAN (BAGIAN PRESTASI & ORGANISASI) */}
              <div className="space-y-2.5 pt-1">
                <h3 className="font-bold text-xs text-slate-950">
                  3.2 Informasi Tambahan (Additional Information):
                </h3>

                {/* 3.2.1 Prestasi */}
                <div>
                  <h4 className="font-bold text-[10.5px] text-slate-900 mb-1">
                    3.2.1 Prestasi dan Penghargaan (Achievements & Awards)
                  </h4>
                  {submission.achievements.length > 0 ? (
                    <table className="w-full text-left text-[10px] border border-slate-300 rounded-md overflow-hidden">
                      <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300">
                        <tr>
                          <th className="p-1.5 w-7 text-center">No</th>
                          <th className="p-1.5">Nama Prestasi / Kegiatan</th>
                          <th className="p-1.5 w-24">Tingkat</th>
                          <th className="p-1.5 w-36">Penyelenggara</th>
                          <th className="p-1.5 w-14 text-center">Tahun</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {submission.achievements.map((ach, idx) => (
                          <tr key={ach.id} className="hover:bg-slate-50">
                            <td className="p-1.5 text-center font-medium text-slate-500">{idx + 1}</td>
                            <td className="p-1.5 font-semibold text-slate-900">
                              {ach.name} {ach.event && <span className="text-slate-600 font-normal">({ach.event})</span>}
                            </td>
                            <td className="p-1.5 text-slate-700">{ach.level}</td>
                            <td className="p-1.5 text-slate-700">{ach.organizer}</td>
                            <td className="p-1.5 text-center font-mono text-slate-700">{ach.year}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="p-2 border border-dashed border-slate-200 rounded text-slate-400 italic text-[10px]">
                      - Tidak ada data prestasi / penghargaan tercatat -
                    </div>
                  )}
                </div>

                {/* 3.2.2 Organisasi */}
                <div>
                  <h4 className="font-bold text-[10.5px] text-slate-900 mb-1">
                    3.2.2 Keikutsertaan dalam Organisasi (Organizational Experiences)
                  </h4>
                  {submission.organizations.length > 0 ? (
                    <table className="w-full text-left text-[10px] border border-slate-300 rounded-md overflow-hidden">
                      <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300">
                        <tr>
                          <th className="p-1.5 w-7 text-center">No</th>
                          <th className="p-1.5">Nama Organisasi</th>
                          <th className="p-1.5">Jabatan / Peran</th>
                          <th className="p-1.5 w-28 text-center">Periode</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {submission.organizations.map((org, idx) => (
                          <tr key={org.id} className="hover:bg-slate-50">
                            <td className="p-1.5 text-center font-medium text-slate-500">{idx + 1}</td>
                            <td className="p-1.5 font-semibold text-slate-900">{org.name}</td>
                            <td className="p-1.5 text-slate-700">{org.position}</td>
                            <td className="p-1.5 text-center font-mono text-slate-700">{org.period}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="p-2 border border-dashed border-slate-200 rounded text-slate-400 italic text-[10px]">
                      - Tidak ada data keikutsertaan organisasi tercatat -
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* FOOTER HALAMAN 2 */}
          <div className="flex justify-between items-center text-[9.5px] text-slate-400 pt-2.5 border-t border-slate-200 mt-4">
            <span>Sistem Informasi SKPI Resmi &bull; {institution.name}</span>
            <span>Halaman 2 dari 3</span>
          </div>
        </section>

        {/* ==================== HALAMAN 3 ==================== */}
        <section className="print-page w-[210mm] min-h-[297mm] p-[16mm] bg-white flex flex-col justify-between text-[11px] leading-relaxed relative">
          <div>
            {/* MINI HEADER HALAMAN 3 */}
            <div className="flex justify-between items-center pb-1.5 mb-3 border-b border-slate-300 text-[10px] font-semibold text-slate-600">
              <span className="font-bold text-slate-800 uppercase">{institution.name} &bull; SKPI</span>
              <span>Nomor: {submission.referenceNumber}</span>
            </div>

            <div className="space-y-3.5">
              {/* 3.2.3 SERTIFIKAT KEAHLIAN */}
              <div>
                <h4 className="font-bold text-[10.5px] text-slate-900 mb-1">
                  3.2.3 Sertifikat Keahlian & Kompetensi (Professional Certifications)
                </h4>
                {submission.certificates.length > 0 ? (
                  <table className="w-full text-left text-[10px] border border-slate-300 rounded-md overflow-hidden">
                    <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300">
                      <tr>
                        <th className="p-1.5 w-7 text-center">No</th>
                        <th className="p-1.5">Nama Sertifikasi / Kompetensi</th>
                        <th className="p-1.5">Lembaga Penerbit</th>
                        <th className="p-1.5 w-36">Nomor Sertifikat</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {submission.certificates.map((cert, idx) => (
                        <tr key={cert.id} className="hover:bg-slate-50">
                          <td className="p-1.5 text-center font-medium text-slate-500">{idx + 1}</td>
                          <td className="p-1.5 font-semibold text-slate-900">{cert.name}</td>
                          <td className="p-1.5 text-slate-700">{cert.issuer}</td>
                          <td className="p-1.5 font-mono text-slate-700">{cert.certificateNumber || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="p-2 border border-dashed border-slate-200 rounded text-slate-400 italic text-[10px]">
                    - Tidak ada data sertifikat keahlian tercatat -
                  </div>
                )}
              </div>

              {/* 3.2.4 KERJA PRAKTIK / MAGANG INDUSTRI */}
              <div>
                <h4 className="font-bold text-[10.5px] text-slate-900 mb-1">
                  3.2.4 Kerja Praktik / Magang Industri (Practical Work / Internship)
                </h4>
                {submission.internships.length > 0 ? (
                  <table className="w-full text-left text-[10px] border border-slate-300 rounded-md overflow-hidden">
                    <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300">
                      <tr>
                        <th className="p-1.5 w-7 text-center">No</th>
                        <th className="p-1.5">Perusahaan / Instansi</th>
                        <th className="p-1.5 w-28">Lokasi</th>
                        <th className="p-1.5 w-32 text-center">Periode</th>
                        <th className="p-1.5">Deskripsi Singkat</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {submission.internships.map((intern, idx) => (
                        <tr key={intern.id} className="hover:bg-slate-50">
                          <td className="p-1.5 text-center font-medium text-slate-500">{idx + 1}</td>
                          <td className="p-1.5 font-semibold text-slate-900">{intern.companyName}</td>
                          <td className="p-1.5 text-slate-700">{intern.location || '-'}</td>
                          <td className="p-1.5 text-center font-mono text-slate-700">{intern.period}</td>
                          <td className="p-1.5 text-slate-600 italic">{intern.description || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="p-2 border border-dashed border-slate-200 rounded text-slate-400 italic text-[10px]">
                    - Tidak ada data magang industri tercatat -
                  </div>
                )}
              </div>

              {/* 3.2.5 PROYEK AKHIR / TUGAS AKHIR */}
              <div>
                <h4 className="font-bold text-[10.5px] text-slate-900 mb-1">
                  3.2.5 Proyek Akhir / Tugas Akhir (Final Project / Undergraduate Thesis)
                </h4>
                {submission.finalProjects.length > 0 ? (
                  <div className="border border-slate-300 rounded-md p-3 bg-slate-50/50 space-y-1.5 text-[10.5px]">
                    {submission.finalProjects.map((proj) => (
                      <div key={proj.id} className="space-y-1">
                        <div className="flex items-start justify-between gap-3">
                          <p className="font-bold text-slate-950 uppercase leading-snug text-xs">
                            {proj.title}
                          </p>
                          {proj.year && (
                            <span className="font-mono text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded text-[10px]">
                              Tahun {proj.year}
                            </span>
                          )}
                        </div>
                        {proj.summary && (
                          <p className="text-slate-700 text-justify leading-relaxed pt-1 border-t border-slate-200/60 text-[10.5px]">
                            {proj.summary}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-2 border border-dashed border-slate-200 rounded text-slate-400 italic text-[10px]">
                    - Tidak ada data proyek akhir tercatat -
                  </div>
                )}
              </div>
            </div>

            {/* PENGESAHAN DOKUMEN RESMI (LEGALIZATION & SIGNATURES) */}
            <div className="mt-6 pt-3.5 border-t border-slate-300">
              <div className="flex justify-between items-start text-[10.5px]">
                {/* Kolom Kiri: Direktur Politeknik PGRI Banten */}
                <div className="w-64 text-left">
                  <p className="text-[10px] text-slate-500 font-medium">Mengetahui,</p>
                  <p className="font-bold text-slate-900 mb-1">
                    Direktur {institution.name}
                  </p>

                  <div className="relative h-16 flex items-center justify-start my-1.5">
                    {institution.stampUrl ? (
                      <img
                        src={institution.stampUrl}
                        alt="Cap Stempel Resmi"
                        className="h-16 w-auto object-contain opacity-85"
                      />
                    ) : (
                      <div className="w-28 h-14 border border-dashed border-slate-300 rounded flex flex-col items-center justify-center text-slate-400 text-[10px] italic">
                        <span>[Cap Stempel Sah]</span>
                      </div>
                    )}
                  </div>

                  <p className="font-bold text-slate-950 underline text-xs">
                    {institution.directorName || 'Arief Rahman, S.T., M.T.'}
                  </p>
                  {institution.directorNip && (
                    <p className="text-[10px] text-slate-600 font-mono">
                      NIP. {institution.directorNip}
                    </p>
                  )}
                </div>

                {/* Kolom Kanan: Ketua Program Studi */}
                <div className="w-64 text-left">
                  <p className="text-[10px] text-slate-500 font-medium">
                    Cilegon, {issuedDate}
                  </p>
                  <p className="font-bold text-slate-900 mb-1">
                    Ketua Program Studi {studyProgram.name}
                  </p>

                  <div className="relative h-16 flex items-center justify-start my-1.5">
                    <div className="w-28 h-14 border border-dashed border-slate-300 rounded flex flex-col items-center justify-center text-slate-400 text-[10px] italic">
                      <span>[Tanda Tangan Sah]</span>
                    </div>
                  </div>

                  <p className="font-bold text-slate-950 underline text-xs">
                    {studyProgram.kaprodiName}
                  </p>
                  {studyProgram.kaprodiNip && (
                    <p className="text-[10px] text-slate-600 font-mono">
                      NIP. {studyProgram.kaprodiNip}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* FOOTER HALAMAN 3 */}
          <div className="flex justify-between items-center text-[9.5px] text-slate-400 pt-2.5 border-t border-slate-200 mt-4">
            <span>Sistem Informasi SKPI Resmi &bull; {institution.name}</span>
            <span>Halaman 3 dari 3 &bull; Terverifikasi Sah Tanpa Approval</span>
          </div>
        </section>

      </div>
    </div>
  );
}
