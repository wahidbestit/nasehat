import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, hashPassword, verifyPassword } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await requireAuth(['STUDENT']);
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
      return NextResponse.json({ message: 'Data mahasiswa tidak ditemukan.' }, { status: 404 });
    }

    const { passwordHash, ...safeStudent } = student;
    return NextResponse.json({ student: safeStudent });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 401 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await requireAuth(['STUDENT']);
    const body = await req.json();
    const {
      fullName,
      phone,
      birthPlace,
      birthDate,
      graduationYear,
      diplomaNumber,
      currentPassword,
      newPassword,
    } = body;

    const student = await prisma.student.findUnique({
      where: { id: session.userId },
    });
    if (!student) {
      return NextResponse.json({ message: 'Mahasiswa tidak ditemukan.' }, { status: 404 });
    }

    const updateData: any = {};
    if (fullName) updateData.fullName = fullName.trim();
    if (phone) updateData.phone = phone.trim();
    if (birthPlace !== undefined) updateData.birthPlace = birthPlace ? birthPlace.trim() : null;
    if (birthDate !== undefined) updateData.birthDate = birthDate ? new Date(birthDate) : null;
    if (graduationYear !== undefined) updateData.graduationYear = graduationYear ? parseInt(graduationYear, 10) : null;
    if (diplomaNumber !== undefined) updateData.diplomaNumber = diplomaNumber ? diplomaNumber.trim() : null;

    // Handle password change if requested
    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json(
          { message: 'Password saat ini harus diisi untuk mengubah password baru!' },
          { status: 400 }
        );
      }
      const isMatch = await verifyPassword(currentPassword, student.passwordHash);
      if (!isMatch) {
        return NextResponse.json(
          { message: 'Password saat ini tidak sesuai!' },
          { status: 400 }
        );
      }
      if (newPassword.length < 6) {
        return NextResponse.json(
          { message: 'Password baru minimal 6 karakter!' },
          { status: 400 }
        );
      }
      updateData.passwordHash = await hashPassword(newPassword);
    }

    const updated = await prisma.student.update({
      where: { id: student.id },
      data: updateData,
      include: {
        studyProgram: true,
      },
    });

    const { passwordHash, ...safeUpdated } = updated;
    return NextResponse.json({
      success: true,
      message: 'Profil mahasiswa berhasil diperbarui.',
      student: safeUpdated,
    });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
