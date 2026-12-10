import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const institution = await prisma.institution.findFirst();
    return NextResponse.json({ institution });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await requireAuth(['ADMIN']);
    const body = await req.json();
    const {
      name,
      skPendirian,
      address,
      phone,
      email,
      website,
      directorName,
      directorNip,
      logoUrl,
      stampUrl,
    } = body;

    const existing = await prisma.institution.findFirst();
    if (!existing) {
      return NextResponse.json({ message: 'Institusi tidak ditemukan.' }, { status: 404 });
    }

    const updated = await prisma.institution.update({
      where: { id: existing.id },
      data: {
        name,
        skPendirian,
        address,
        phone,
        email,
        website,
        directorName,
        directorNip,
        logoUrl: logoUrl !== undefined ? logoUrl : existing.logoUrl,
        stampUrl: stampUrl !== undefined ? stampUrl : existing.stampUrl,
      },
    });

    await prisma.auditLog.create({
      data: {
        adminId: session.userId,
        action: 'UPDATE_INSTITUTION',
        targetType: 'INSTITUTION',
        targetId: existing.id,
        details: `Memperbarui data profil dan legalitas institusi.`,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Data institusi berhasil disimpan.',
      institution: updated,
    });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
