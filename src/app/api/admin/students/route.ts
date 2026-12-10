import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, hashPassword } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    await requireAuth(['ADMIN']);

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const prodiId = searchParams.get('prodiId') || '';
    const year = searchParams.get('year') || '';

    const whereClause: any = {};

    if (search) {
      whereClause.OR = [
        { fullName: { contains: search } },
        { nim: { contains: search } },
        { email: { contains: search } },
      ];
    }

    if (prodiId) {
      whereClause.studyProgramId = prodiId;
    }

    if (year) {
      whereClause.entryYear = parseInt(year, 10);
    }

    const students = await prisma.student.findMany({
      where: whereClause,
      include: {
        studyProgram: true,
        _count: {
          select: { submissions: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const safeStudents = students.map(({ passwordHash, ...rest }) => rest);

    return NextResponse.json({ students: safeStudents });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 403 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await requireAuth(['ADMIN']);
    const body = await req.json();
    const { studentId, action, newPassword, isActive } = body;

    if (!studentId) {
      return NextResponse.json({ message: 'studentId wajib disertakan.' }, { status: 400 });
    }

    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });
    if (!student) {
      return NextResponse.json({ message: 'Mahasiswa tidak ditemukan.' }, { status: 404 });
    }

    if (action === 'TOGGLE_STATUS') {
      const updated = await prisma.student.update({
        where: { id: studentId },
        data: { isActive: typeof isActive === 'boolean' ? isActive : !student.isActive },
      });

      await prisma.auditLog.create({
        data: {
          adminId: session.userId,
          action: 'TOGGLE_STUDENT_STATUS',
          targetType: 'STUDENT',
          targetId: studentId,
          details: `Mengubah status mahasiswa NIM ${student.nim} menjadi ${updated.isActive ? 'Aktif' : 'Nonaktif'}.`,
        },
      });

      return NextResponse.json({
        success: true,
        message: `Status akun mahasiswa berhasil diubah ke ${updated.isActive ? 'Aktif' : 'Nonaktif'}.`,
        isActive: updated.isActive,
      });
    }

    if (action === 'RESET_PASSWORD') {
      if (!newPassword || newPassword.length < 6) {
        return NextResponse.json({ message: 'Password baru minimal 6 karakter!' }, { status: 400 });
      }

      const passwordHash = await hashPassword(newPassword);
      await prisma.student.update({
        where: { id: studentId },
        data: { passwordHash },
      });

      await prisma.auditLog.create({
        data: {
          adminId: session.userId,
          action: 'RESET_STUDENT_PASSWORD',
          targetType: 'STUDENT',
          targetId: studentId,
          details: `Reset password untuk mahasiswa NIM ${student.nim}.`,
        },
      });

      return NextResponse.json({
        success: true,
        message: `Password mahasiswa NIM ${student.nim} berhasil direset.`,
      });
    }

    return NextResponse.json({ message: 'Aksi tidak dikenali.' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
