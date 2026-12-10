import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyPassword, createToken, TOKEN_COOKIE_NAME } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { identifier, password, roleHint } = body;

    if (!identifier || !password) {
      return NextResponse.json(
        { message: 'Email/NIM/Username dan Password wajib diisi!' },
        { status: 400 }
      );
    }

    const cleanIdentifier = identifier.trim();

    // 1. Coba Cari Admin jika roleHint ADMIN atau secara umum
    if (roleHint === 'ADMIN' || !roleHint) {
      const admin = await prisma.admin.findFirst({
        where: {
          OR: [
            { username: cleanIdentifier },
            { email: cleanIdentifier.toLowerCase() },
          ],
        },
      });

      if (admin) {
        if (!admin.isActive) {
          return NextResponse.json(
            { message: 'Akun admin ini telah dinonaktifkan.' },
            { status: 403 }
          );
        }

        const isMatch = await verifyPassword(password, admin.passwordHash);
        if (isMatch) {
          // Update lastLoginAt
          await prisma.admin.update({
            where: { id: admin.id },
            data: { lastLoginAt: new Date() },
          });

          // Catat audit log
          await prisma.auditLog.create({
            data: {
              adminId: admin.id,
              action: 'ADMIN_LOGIN',
              targetType: 'AUTH',
              details: `Admin ${admin.username} berhasil login.`,
            },
          });

          const token = createToken({
            userId: admin.id,
            role: 'ADMIN',
            email: admin.email,
            fullName: admin.fullName,
          });

          const res = NextResponse.json({
            success: true,
            role: 'ADMIN',
            redirectUrl: '/admin/dashboard',
            user: {
              id: admin.id,
              username: admin.username,
              fullName: admin.fullName,
              email: admin.email,
              role: 'ADMIN',
            },
          });

          res.cookies.set({
            name: TOKEN_COOKIE_NAME,
            value: token,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 7 * 24 * 60 * 60,
          });

          return res;
        }
      }
    }

    // 2. Coba Cari Mahasiswa jika roleHint STUDENT atau belum cocok admin
    if (roleHint === 'STUDENT' || !roleHint) {
      const student = await prisma.student.findFirst({
        where: {
          OR: [
            { nim: cleanIdentifier },
            { email: cleanIdentifier.toLowerCase() },
          ],
        },
        include: {
          studyProgram: true,
        },
      });

      if (student) {
        if (!student.isActive) {
          return NextResponse.json(
            { message: 'Akun mahasiswa Anda saat ini sedang dinonaktifkan. Silakan hubungi admin.' },
            { status: 403 }
          );
        }

        const isMatch = await verifyPassword(password, student.passwordHash);
        if (isMatch) {
          await prisma.student.update({
            where: { id: student.id },
            data: { lastLoginAt: new Date() },
          });

          const token = createToken({
            userId: student.id,
            role: 'STUDENT',
            email: student.email,
            nim: student.nim,
            fullName: student.fullName,
          });

          const res = NextResponse.json({
            success: true,
            role: 'STUDENT',
            redirectUrl: '/dashboard',
            user: {
              id: student.id,
              nim: student.nim,
              fullName: student.fullName,
              email: student.email,
              role: 'STUDENT',
              studyProgram: {
                id: student.studyProgram.id,
                name: student.studyProgram.name,
                code: student.studyProgram.code,
              },
            },
          });

          res.cookies.set({
            name: TOKEN_COOKIE_NAME,
            value: token,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 7 * 24 * 60 * 60,
          });

          return res;
        }
      }
    }

    // Jika tidak cocok kredensial
    return NextResponse.json(
      { message: 'Kredensial login tidak valid. Periksa kembali NIM/Email/Username dan Password Anda.' },
      { status: 401 }
    );
  } catch (error: any) {
    console.error('Error saat login:', error);
    return NextResponse.json(
      { message: 'Terjadi kesalahan sistem saat memproses login.', error: error.message },
      { status: 500 }
    );
  }
}
