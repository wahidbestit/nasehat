import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const prodiId = searchParams.get('prodiId');

    const whereClause: any = {};
    if (prodiId) {
      whereClause.curriculum = { studyProgramId: prodiId };
    }

    const outcomes = await prisma.learningOutcome.findMany({
      where: whereClause,
      include: {
        curriculum: {
          include: {
            studyProgram: true,
          },
        },
      },
      orderBy: [{ curriculum: { studyProgramId: 'asc' } }, { category: 'asc' }, { orderNum: 'asc' }],
    });

    return NextResponse.json({ outcomes });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth(['ADMIN']);
    const body = await req.json();
    const { curriculumId, category, content, orderNum } = body;

    if (!curriculumId || !category || !content) {
      return NextResponse.json({ message: 'Kurikulum, kategori, dan isi CP wajib diisi.' }, { status: 400 });
    }

    const outcome = await prisma.learningOutcome.create({
      data: {
        curriculumId,
        category,
        content: content.trim(),
        orderNum: orderNum ? parseInt(orderNum, 10) : 1,
      },
    });

    await prisma.auditLog.create({
      data: {
        adminId: session.userId,
        action: 'CREATE_LEARNING_OUTCOME',
        targetType: 'LEARNING_OUTCOME',
        targetId: outcome.id,
        details: `Menambahkan butir Capaian Pembelajaran baru kategori ${category}.`,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Capaian Pembelajaran berhasil ditambahkan.',
      outcome,
    });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await requireAuth(['ADMIN']);
    const body = await req.json();
    const { id, content, orderNum, category } = body;

    if (!id) {
      return NextResponse.json({ message: 'ID butir CP wajib disertakan.' }, { status: 400 });
    }

    const updated = await prisma.learningOutcome.update({
      where: { id },
      data: {
        content: content ? content.trim() : undefined,
        orderNum: orderNum ? parseInt(orderNum, 10) : undefined,
        category: category || undefined,
      },
    });

    await prisma.auditLog.create({
      data: {
        adminId: session.userId,
        action: 'UPDATE_LEARNING_OUTCOME',
        targetType: 'LEARNING_OUTCOME',
        targetId: id,
        details: `Memperbarui butir Capaian Pembelajaran ID ${id}.`,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Capaian Pembelajaran berhasil diperbarui.',
      outcome: updated,
    });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireAuth(['ADMIN']);
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ message: 'ID butir CP wajib disertakan.' }, { status: 400 });
    }

    await prisma.learningOutcome.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        adminId: session.userId,
        action: 'DELETE_LEARNING_OUTCOME',
        targetType: 'LEARNING_OUTCOME',
        targetId: id,
        details: `Menghapus butir Capaian Pembelajaran ID ${id}.`,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Capaian Pembelajaran berhasil dihapus.',
    });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
