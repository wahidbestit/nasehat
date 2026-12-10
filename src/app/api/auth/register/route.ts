import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, createToken, TOKEN_COOKIE_NAME } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      fullName,
      nim,
      email,
      phone,
      studyProgramId,
      entryYear,
      password,
      confirmPassword,
    } = body;

    // 1. Validasi Input
    if (!fullName || !nim || !email || !phone || !studyProgramId || !entryYear || !password) {
      return NextResponse.json(
        { message: 'Seluruh kolom wajib diisi!' },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { message: 'Konfirmasi password tidak cocok dengan password!' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { message: 'Password minimal terdiri dari 6 karakter!' },
        { status: 400 }
      );
    }

    // 2. Cek keunikan NIM
    const existingNim = await prisma.student.findUnique({
      where: { nim: nim.trim() },
    });
    if (existingNim) {
      return NextResponse.json(
        { message: `NIM ${nim} sudah terdaftar dalam sistem!` },
        { status: 409 }
      );
    }

    // 3. Cek keunikan Email
    const existingEmail = await prisma.student.findUnique({
      where: { email: email.trim().toLowerCase() },
    });
    if (existingEmail) {
      return NextResponse.json(
        { message: `Email ${email} sudah terdaftar!` },
        { status: 409 }
      );
    }

    // 4. Verifikasi Program Studi
    const prodi = await prisma.studyProgram.findUnique({
      where: { id: studyProgramId },
    });
    if (!prodi) {
      return NextResponse.json(
        { message: 'Program studi yang dipilih tidak valid!' },
        { status: 400 }
      );
    }

    // 5. Hash Password & Simpan Mahasiswa (Otomatis Aktif)
    const passwordHash = await hashPassword(password);
    const newStudent = await prisma.student.create({
      data: {
        fullName: fullName.trim(),
        nim: nim.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        studyProgramId: prodi.id,
        entryYear: parseInt(entryYear, 10),
        passwordHash,
        isActive: true, // Langsung aktif tanpa approval admin
      },
      include: {
        studyProgram: true,
      },
    });

    // 6. Buat Sesi Token JWT
    const token = createToken({
      userId: newStudent.id,
      role: 'STUDENT',
      email: newStudent.email,
      nim: newStudent.nim,
      fullName: newStudent.fullName,
    });

    // 7. Siapkan Response dengan Cookie HttpOnly
    const response = NextResponse.json({
      success: true,
      message: 'Registrasi berhasil! Akun Anda telah aktif secara otomatis.',
      user: {
        id: newStudent.id,
        fullName: newStudent.fullName,
        nim: newStudent.nim,
        email: newStudent.email,
        role: 'STUDENT',
        studyProgram: {
          id: prodi.id,
          name: prodi.name,
          code: prodi.code,
        },
      },
    });

    response.cookies.set({
      name: TOKEN_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60, // 7 hari
    });

    return response;
  } catch (error: any) {
    console.error('Error saat registrasi mahasiswa:', error);
    return NextResponse.json(
      { message: 'Terjadi kesalahan sistem saat memproses registrasi.', error: error.message },
      { status: 500 }
    );
  }
}
