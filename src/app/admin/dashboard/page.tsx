import Link from 'next/link';
import {
  Users,
  FileText,
  Clock,
  Printer,
  GraduationCap,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  Activity,
} from 'lucide-react';
import { prisma } from '@/lib/prisma';
import AnimatedNumber from '@/components/AnimatedNumber';

export const dynamic = 'force-dynamic';

interface KpiCardProps {
  label: string;
  value: number;
  hint: string;
  icon: React.ElementType;
  accent: 'blue' | 'emerald' | 'amber' | 'indigo';
  delay: number;
}

const ACCENTS = {
  blue: {
    bar: 'from-blue-500 via-sky-400 to-cyan-400',
    chip: 'from-blue-500 to-blue-600 shadow-glow-blue',
    glow: 'bg-blue-100',
    value: 'text-blue-600',
    hint: 'text-blue-700',
  },
  emerald: {
    bar: 'from-emerald-500 via-teal-400 to-emerald-400',
    chip: 'from-emerald-500 to-teal-600 shadow-glow-emerald',
    glow: 'bg-emerald-100',
    value: 'text-emerald-600',
    hint: 'text-emerald-700',
  },
  amber: {
    bar: 'from-amber-500 via-orange-400 to-amber-400',
    chip: 'from-amber-500 to-orange-500 shadow-glow-amber',
    glow: 'bg-amber-100',
    value: 'text-amber-600',
    hint: 'text-amber-700',
  },
  indigo: {
    bar: 'from-indigo-500 via-violet-400 to-indigo-400',
    chip: 'from-indigo-500 to-violet-600 shadow-glow-indigo',
    glow: 'bg-indigo-100',
    value: 'text-indigo-600',
    hint: 'text-indigo-700',
  },
} as const;

function KpiCard({ label, value, hint, icon: Icon, accent, delay }: KpiCardProps) {
  const style = ACCENTS[accent];

  return (
    <div
      className="card card-hover group relative overflow-hidden p-5 animate-fade-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Aksen gradien di tepi atas kartu */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${style.bar}`}
      />
      {/* Dekorasi bulat yang membesar saat hover */}
      <div
        aria-hidden="true"
        className={`absolute -right-10 -top-12 h-32 w-32 rounded-full ${style.glow} opacity-60 transition-transform duration-500 ease-out group-hover:scale-150`}
      />

      <div className="relative flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {label}
          </span>
          <div className="text-3xl font-extrabold tracking-tight text-slate-900">
            <AnimatedNumber value={value} />
          </div>
          <span
            className={`flex items-center gap-1 text-[11px] font-semibold ${style.hint}`}
          >
            {accent === 'blue' || accent === 'indigo' ? (
              <CheckCircle2 className="h-3 w-3" />
            ) : accent === 'emerald' ? (
              <ShieldCheck className="h-3 w-3" />
            ) : (
              <Clock className="h-3 w-3" />
            )}
            {hint}
          </span>
        </div>
        <div
          className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${style.chip} text-white transition-all duration-300 group-hover:-rotate-6 group-hover:scale-110`}
        >
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}

export default async function AdminDashboardPage() {
  const [
    totalStudents,
    totalSubmissions,
    totalDrafts,
    totalDocuments,
    studyPrograms,
    recentSubmissions,
  ] = await Promise.all([
    prisma.student.count(),
    prisma.skpiSubmission.count({ where: { status: 'SUBMITTED' } }),
    prisma.skpiSubmission.count({ where: { status: 'DRAFT' } }),
    prisma.skpiDocument.count(),
    prisma.studyProgram.findMany({
      include: {
        _count: {
          select: {
            students: true,
            submissions: true,
          },
        },
      },
      orderBy: { code: 'asc' },
    }),
    prisma.skpiSubmission.findMany({
      take: 6,
      orderBy: { updatedAt: 'desc' },
      include: {
        student: true,
        studyProgram: true,
      },
    }),
  ]);

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}
      <div
        className="flex flex-col gap-4 pb-1 sm:flex-row sm:items-end sm:justify-between animate-fade-up"
        style={{ animationDelay: '40ms' }}
      >
        <div>
          <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-blue-700">
            <Activity className="h-3 w-3" />
            Monitoring Real-Time
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Dashboard Analitik{' '}
            <span className="text-gradient-brand">&amp; Monitoring SKPI</span>
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Ikhtisar data rekam jejak mahasiswa, pengajuan SKPI, dan dokumen cetak
            resmi
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/submissions"
            className="btn-shine inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-glow-blue transition hover:bg-blue-700 active:scale-95"
          >
            <span className="relative z-10 flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5" />
              Buka Semua Arsip Pengajuan
            </span>
          </Link>
        </div>
      </div>

      {/* KPI METRIC CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Mahasiswa"
          value={totalStudents}
          hint="Akun Terverifikasi"
          icon={Users}
          accent="blue"
          delay={80}
        />
        <KpiCard
          label="Pengajuan Terkirim"
          value={totalSubmissions}
          hint="Langsung Terbit Otomatis"
          icon={ShieldCheck}
          accent="emerald"
          delay={160}
        />
        <KpiCard
          label="Draft Dalam Proses"
          value={totalDrafts}
          hint="Belum Finalisasi"
          icon={Clock}
          accent="amber"
          delay={240}
        />
        <KpiCard
          label="Dokumen Sah Terbit"
          value={totalDocuments}
          hint="Siap Unduh & Cetak"
          icon={Printer}
          accent="indigo"
          delay={320}
        />
      </div>

      {/* SEKSI STATUS PRODI & DISTRIBUSI */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* DISTRIBUSI PER PROGRAM STUDI */}
        <div
          className="card space-y-4 p-5 animate-fade-up lg:col-span-1"
          style={{ animationDelay: '380ms' }}
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-50">
                <GraduationCap className="h-4 w-4 text-purple-600" />
              </span>
              6 Program Studi Resmi
            </h2>
            <Link
              href="/admin/study-programs"
              className="text-xs font-bold text-blue-600 transition hover:text-blue-800 hover:underline"
            >
              Kelola
            </Link>
          </div>

          <div className="space-y-2">
            {studyPrograms.map((p, idx) => (
              <div
                key={p.id}
                className="group flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 p-2.5 text-xs transition-all duration-200 hover:border-blue-200 hover:bg-blue-50/50 hover:shadow-soft"
                style={{ animationDelay: `${420 + idx * 50}ms` }}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="flex-shrink-0 rounded-md bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white transition group-hover:bg-blue-600">
                      {p.code}
                    </span>
                    <span className="truncate font-bold text-slate-900">{p.name}</span>
                  </div>
                  <span className="mt-0.5 block truncate text-[11px] text-slate-400">
                    {p.degreeAbbr} &bull; KKNI {p.levelKkni}
                  </span>
                </div>
                <div className="flex-shrink-0 pl-2 text-right">
                  <span className="block whitespace-nowrap text-xs font-extrabold text-slate-900">
                    {p._count.students} Mahasiswa
                  </span>
                  <span className="whitespace-nowrap text-[10px] font-semibold text-emerald-600">
                    {p._count.submissions} Berkas
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* PENGAJUAN SKPI TERBARU */}
        <div
          className="card space-y-4 p-5 animate-fade-up lg:col-span-2"
          style={{ animationDelay: '460ms' }}
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50">
                <TrendingUp className="h-4 w-4 text-blue-600" />
              </span>
              Aktivitas Pengajuan SKPI Terkini
            </h2>
            <Link
              href="/admin/submissions"
              className="group flex items-center gap-1 text-xs font-bold text-blue-600 transition hover:text-blue-800"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {recentSubmissions.length > 0 ? (
            <div className="-mx-1 overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr className="border-b border-slate-200/80">
                    <th className="px-3.5 py-2.5">No Referensi</th>
                    <th className="px-3.5 py-2.5">Mahasiswa</th>
                    <th className="px-3.5 py-2.5">Program Studi</th>
                    <th className="px-3.5 py-2.5">Status</th>
                    <th className="px-3.5 py-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {recentSubmissions.map((sub) => (
                    <tr
                      key={sub.id}
                      className="group transition-colors duration-150 hover:bg-blue-50/40"
                    >
                      <td className="px-3.5 py-3 font-mono text-xs font-bold text-blue-900">
                        {sub.referenceNumber}
                      </td>
                      <td className="px-3.5 py-3">
                        <div className="font-bold text-slate-900">
                          {sub.student.fullName}
                        </div>
                        <div className="font-mono text-[11px] text-slate-400">
                          {sub.student.nim}
                        </div>
                      </td>
                      <td className="px-3.5 py-3 text-xs text-slate-600">
                        {sub.studyProgram.name}
                      </td>
                      <td className="px-3.5 py-3">
                        {sub.status === 'SUBMITTED' ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[10.5px] font-bold text-emerald-700">
                            <span className="status-dot bg-emerald-500" />
                            Terkirim
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10.5px] font-bold text-amber-700">
                            <span className="status-dot bg-amber-500" />
                            Draft
                          </span>
                        )}
                      </td>
                      <td className="px-3.5 py-3 text-right">
                        <Link
                          href={`/skpi-doc/${sub.id}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700 transition hover:bg-blue-600 hover:text-white active:scale-95"
                        >
                          <Printer className="h-3 w-3" />
                          Cetak
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-10 text-center">
              <TrendingUp className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              <p className="text-xs font-semibold text-slate-400">
                Belum ada aktivitas pengajuan SKPI tercatat.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
