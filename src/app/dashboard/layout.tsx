import { ReactNode } from 'react';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { TOKEN_COOKIE_NAME, verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import {
  GraduationCap,
  FileText,
  User,
  LogOut,
  Home,
  CheckCircle2,
} from 'lucide-react';
import LogoutButton from '@/components/LogoutButton';

export const dynamic = 'force-dynamic';

export default async function StudentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const token = cookies().get(TOKEN_COOKIE_NAME)?.value;
  if (!token) {
    redirect('/login');
  }

  const session = verifyToken(token);
  if (!session || session.role !== 'STUDENT') {
    redirect('/login');
  }

  const student = await prisma.student.findUnique({
    where: { id: session.userId },
    include: { studyProgram: true },
  });

  if (!student) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800">
      {/* HEADER NAVBAR */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-black text-xs">
                SKPI
              </div>
              <div>
                <span className="font-extrabold text-sm text-slate-900 tracking-tight block">
                  PORTAL MAHASISWA
                </span>
                <span className="text-[10px] text-blue-700 font-bold block -mt-0.5">
                  POLITEKNIK PGRI BANTEN
                </span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center gap-1 pl-4 border-l border-slate-200 text-xs font-semibold">
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-slate-700 hover:text-blue-600 hover:bg-slate-100 transition"
              >
                <Home className="w-4 h-4" />
                Dashboard
              </Link>
              <Link
                href="/dashboard/skpi"
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-slate-700 hover:text-blue-600 hover:bg-slate-100 transition"
              >
                <FileText className="w-4 h-4" />
                Pengisian SKPI
              </Link>
              <Link
                href="/dashboard/profile"
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-slate-700 hover:text-blue-600 hover:bg-slate-100 transition"
              >
                <User className="w-4 h-4" />
                Profil Saya
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <div className="text-xs font-bold text-slate-900 leading-tight">
                {student.fullName}
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                {student.nim} &bull; {student.studyProgram.code}
              </div>
            </div>

            <LogoutButton />
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} Politeknik PGRI Banten &bull; Sistem Informasi SKPI
      </footer>
    </div>
  );
}
