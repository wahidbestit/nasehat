import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }

  if (session.role === 'ADMIN') {
    const admin = await prisma.admin.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        username: true,
        fullName: true,
        email: true,
        role: true,
      },
    });
    if (!admin) {
      return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
    }
    return NextResponse.json({ authenticated: true, role: 'ADMIN', user: admin });
  } else {
    const student = await prisma.student.findUnique({
      where: { id: session.userId },
      include: {
        studyProgram: {
          include: {
            institution: true,
          },
        },
      },
    });
    if (!student) {
      return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
    }
    const { passwordHash, ...studentSafe } = student;
    return NextResponse.json({ authenticated: true, role: 'STUDENT', user: studentSafe });
  }
}
