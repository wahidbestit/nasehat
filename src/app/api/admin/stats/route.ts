import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    await requireAuth(['ADMIN']);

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
      }),
      prisma.skpiSubmission.findMany({
        take: 5,
        orderBy: { updatedAt: 'desc' },
        include: {
          student: true,
          studyProgram: true,
        },
      }),
    ]);

    const prodiStats = studyPrograms.map((p) => ({
      id: p.id,
      code: p.code,
      name: p.name,
      studentCount: p._count.students,
      submissionCount: p._count.submissions,
    }));

    return NextResponse.json({
      totalStudents,
      totalSubmissions,
      totalDrafts,
      totalDocuments,
      prodiStats,
      recentSubmissions,
    });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 403 });
  }
}
