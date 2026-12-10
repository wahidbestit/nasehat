import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { TOKEN_COOKIE_NAME, verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import AdminShell from '@/components/admin/AdminShell';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const token = cookies().get(TOKEN_COOKIE_NAME)?.value;
  if (!token) {
    redirect('/login?role=admin');
  }

  const session = verifyToken(token);
  if (!session || session.role !== 'ADMIN') {
    redirect('/login?role=admin');
  }

  const admin = await prisma.admin.findUnique({
    where: { id: session.userId },
  });

  if (!admin) {
    redirect('/login?role=admin');
  }

  const institution = await prisma.institution.findFirst();

  return (
    <AdminShell
      admin={{ fullName: admin.fullName, username: admin.username }}
      institutionName={institution?.name}
    >
      {children}
    </AdminShell>
  );
}
