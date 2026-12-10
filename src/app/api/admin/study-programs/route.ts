import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const studyPrograms = await prisma.studyProgram.findMany({
      include: {
        institution: true,
        curriculums: {
          include: {
            learningOutcomes: true,
          },
        },
        _count: {
          select: {
            students: true,
            submissions: true,
          },
        },
      },
      orderBy: { code: 'asc' },
    });

    return NextResponse.json({ studyPrograms });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await requireAuth(['ADMIN']);
    const body = await req.json();
    const {
      id,
      name,
      degreeTitle,
      degreeAbbr,
      level,
      specialization,
      educationType,
      levelKkni,
      admissionRequirements,
      language,
      gradingSystem,
      regularDuration,
      furtherEducation,
      accreditation,
      kaprodiName,
      kaprodiNip,
    } = body;

    if (!id) {
      return NextResponse.json({ message: 'ID Program Studi wajib disertakan.' }, { status: 400 });
    }

    const updated = await prisma.studyProgram.update({
      where: { id },
      data: {
        name,
        degreeTitle,
        degreeAbbr,
        level,
        specialization,
        educationType,
        levelKkni,
        admissionRequirements,
        language,
        gradingSystem,
        regularDuration,
        furtherEducation,
        accreditation,
        kaprodiName,
        kaprodiNip,
      },
    });

    await prisma.auditLog.create({
      data: {
        adminId: session.userId,
        action: 'UPDATE_STUDY_PROGRAM',
        targetType: 'STUDY_PROGRAM',
        targetId: id,
        details: `Memperbarui konfigurasi Program Studi ${updated.name}.`,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Konfigurasi program studi berhasil diperbarui.',
      studyProgram: updated,
    });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
