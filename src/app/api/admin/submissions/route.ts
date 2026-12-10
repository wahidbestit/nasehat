import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import * as XLSX from 'xlsx';

export async function GET(req: NextRequest) {
  try {
    await requireAuth(['ADMIN']);

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const prodiId = searchParams.get('prodiId') || '';
    const status = searchParams.get('status') || '';
    const exportFormat = searchParams.get('export'); // 'csv' | 'xlsx'

    const whereClause: any = {};

    if (search) {
      whereClause.OR = [
        { referenceNumber: { contains: search } },
        { student: { fullName: { contains: search } } },
        { student: { nim: { contains: search } } },
      ];
    }

    if (prodiId) {
      whereClause.studyProgramId = prodiId;
    }

    if (status) {
      whereClause.status = status;
    }

    const submissions = await prisma.skpiSubmission.findMany({
      where: whereClause,
      include: {
        student: true,
        studyProgram: true,
        documents: true,
        _count: {
          select: {
            achievements: true,
            organizations: true,
            certificates: true,
            internships: true,
            finalProjects: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Handle export request if requested
    if (exportFormat === 'csv' || exportFormat === 'xlsx') {
      const rows = submissions.map((sub, idx) => ({
        No: idx + 1,
        'No Referensi': sub.referenceNumber,
        NIM: sub.student.nim,
        'Nama Mahasiswa': sub.student.fullName,
        'Program Studi': sub.studyProgram.name,
        'Tahun Masuk': sub.student.entryYear,
        'Tahun Lulus': sub.student.graduationYear || '-',
        'No Ijazah': sub.student.diplomaNumber || '-',
        Status: sub.status === 'SUBMITTED' ? 'Terkirim (PDF Dibuat)' : 'Draft',
        'Tanggal Submit': sub.submittedAt ? new Date(sub.submittedAt).toLocaleDateString('id-ID') : '-',
        'Jml Prestasi': sub._count.achievements,
        'Jml Organisasi': sub._count.organizations,
        'Jml Sertifikat': sub._count.certificates,
        'Jml Magang': sub._count.internships,
      }));

      const worksheet = XLSX.utils.json_to_sheet(rows);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Data SKPI');

      if (exportFormat === 'csv') {
        const csvContent = XLSX.utils.sheet_to_csv(worksheet);
        return new NextResponse(csvContent, {
          headers: {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `attachment; filename="data-skpi-${Date.now()}.csv"`,
          },
        });
      } else {
        const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
        return new NextResponse(excelBuffer, {
          headers: {
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition': `attachment; filename="data-skpi-${Date.now()}.xlsx"`,
          },
        });
      }
    }

    return NextResponse.json({ submissions });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 403 });
  }
}
