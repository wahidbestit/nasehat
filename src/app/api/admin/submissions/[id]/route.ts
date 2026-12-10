import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth(['ADMIN']);

    const submission = await prisma.skpiSubmission.findUnique({
      where: { id: params.id },
      include: {
        student: true,
        studyProgram: {
          include: {
            institution: true,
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
        files: true,
        documents: true,
      },
    });

    if (!submission) {
      return NextResponse.json({ message: 'Pengajuan tidak ditemukan.' }, { status: 404 });
    }

    return NextResponse.json({ submission });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 403 });
  }
}
