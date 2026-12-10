import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { generateReferenceNumber } from '@/lib/referenceNumber';

export async function GET() {
  try {
    const session = await requireAuth(['STUDENT']);

    // Cari submission aktif atau draft milik mahasiswa
    let submission = await prisma.skpiSubmission.findFirst({
      where: { studentId: session.userId },
      orderBy: { createdAt: 'desc' },
      include: {
        achievements: true,
        organizations: true,
        certificates: true,
        internships: true,
        finalProjects: true,
        files: true,
        documents: true,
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
      },
    });

    const student = await prisma.student.findUnique({
      where: { id: session.userId },
      include: {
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
      },
    });

    return NextResponse.json({
      submission,
      student,
    });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 401 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth(['STUDENT']);
    const body = await req.json();
    const {
      action, // 'SAVE_DRAFT' | 'SUBMIT'
      identityData,
      achievements = [],
      organizations = [],
      certificates = [],
      internships = [],
      finalProjects = [],
      declarationAgreed = false,
      notes,
    } = body;

    const student = await prisma.student.findUnique({
      where: { id: session.userId },
      include: { studyProgram: true },
    });

    if (!student) {
      return NextResponse.json({ message: 'Mahasiswa tidak ditemukan.' }, { status: 404 });
    }

    // Update profil mahasiswa jika ada data identitas yang diubah di form (tempat lahir, tanggal lahir, no ijazah, tahun lulus)
    if (identityData) {
      const studentUpdate: any = {};
      if (identityData.birthPlace) studentUpdate.birthPlace = identityData.birthPlace;
      if (identityData.birthDate) studentUpdate.birthDate = new Date(identityData.birthDate);
      if (identityData.diplomaNumber) studentUpdate.diplomaNumber = identityData.diplomaNumber;
      if (identityData.graduationYear) studentUpdate.graduationYear = parseInt(identityData.graduationYear, 10);
      if (identityData.fullName) studentUpdate.fullName = identityData.fullName;

      await prisma.student.update({
        where: { id: student.id },
        data: studentUpdate,
      });
    }

    // Cari submission yang sedang DRAFT atau buat baru
    let submission = await prisma.skpiSubmission.findFirst({
      where: {
        studentId: student.id,
        status: 'DRAFT',
      },
    });

    const isSubmitting = action === 'SUBMIT';

    if (isSubmitting && !declarationAgreed) {
      return NextResponse.json(
        { message: 'Anda wajib menyetujui pernyataan kebenaran data sebelum mengirim pengajuan.' },
        { status: 400 }
      );
    }

    let refNumber = submission?.referenceNumber;
    if (!refNumber) {
      refNumber = await generateReferenceNumber();
    }

    // Siapkan data snapshot
    const snapshotObj = {
      student: {
        fullName: identityData?.fullName || student.fullName,
        nim: student.nim,
        birthPlace: identityData?.birthPlace || student.birthPlace,
        birthDate: identityData?.birthDate || student.birthDate,
        entryYear: student.entryYear,
        graduationYear: identityData?.graduationYear || student.graduationYear,
        diplomaNumber: identityData?.diplomaNumber || student.diplomaNumber,
      },
      studyProgram: student.studyProgram,
      achievements,
      organizations,
      certificates,
      internships,
      finalProjects,
      submittedAt: new Date(),
    };

    if (submission) {
      // Update submission
      submission = await prisma.skpiSubmission.update({
        where: { id: submission.id },
        data: {
          status: isSubmitting ? 'SUBMITTED' : 'DRAFT',
          submittedAt: isSubmitting ? new Date() : null,
          declarationAgreed: Boolean(declarationAgreed),
          notes: notes || null,
          snapshotData: JSON.stringify(snapshotObj),
        },
      });
    } else {
      // Create new submission
      submission = await prisma.skpiSubmission.create({
        data: {
          studentId: student.id,
          studyProgramId: student.studyProgramId,
          referenceNumber: refNumber,
          status: isSubmitting ? 'SUBMITTED' : 'DRAFT',
          submittedAt: isSubmitting ? new Date() : null,
          declarationAgreed: Boolean(declarationAgreed),
          notes: notes || null,
          snapshotData: JSON.stringify(snapshotObj),
        },
      });
    }

    // Re-sync children items (Achievements, Organizations, Certificates, Internships, Final Projects)
    await prisma.studentAchievement.deleteMany({ where: { submissionId: submission.id } });
    if (achievements.length > 0) {
      for (const item of achievements) {
        if (item.name && item.name.trim()) {
          await prisma.studentAchievement.create({
            data: {
              submissionId: submission.id,
              name: item.name.trim(),
              event: item.event?.trim() || null,
              level: item.level || 'Lokal',
              organizer: item.organizer?.trim() || '-',
              year: parseInt(item.year, 10) || new Date().getFullYear(),
              description: item.description?.trim() || null,
              fileUrl: item.fileUrl || null,
            },
          });
        }
      }
    }

    await prisma.studentOrganization.deleteMany({ where: { submissionId: submission.id } });
    if (organizations.length > 0) {
      for (const item of organizations) {
        if (item.name && item.name.trim()) {
          await prisma.studentOrganization.create({
            data: {
              submissionId: submission.id,
              name: item.name.trim(),
              position: item.position?.trim() || '-',
              period: item.period?.trim() || '-',
              description: item.description?.trim() || null,
              fileUrl: item.fileUrl || null,
            },
          });
        }
      }
    }

    await prisma.studentCertificate.deleteMany({ where: { submissionId: submission.id } });
    if (certificates.length > 0) {
      for (const item of certificates) {
        if (item.name && item.name.trim()) {
          await prisma.studentCertificate.create({
            data: {
              submissionId: submission.id,
              name: item.name.trim(),
              issuer: item.issuer?.trim() || '-',
              certificateNumber: item.certificateNumber?.trim() || null,
              issueDate: item.issueDate ? new Date(item.issueDate) : null,
              validUntil: item.validUntil ? new Date(item.validUntil) : null,
              fileUrl: item.fileUrl || null,
            },
          });
        }
      }
    }

    await prisma.studentInternship.deleteMany({ where: { submissionId: submission.id } });
    if (internships.length > 0) {
      for (const item of internships) {
        if (item.companyName && item.companyName.trim()) {
          await prisma.studentInternship.create({
            data: {
              submissionId: submission.id,
              companyName: item.companyName.trim(),
              location: item.location?.trim() || null,
              period: item.period?.trim() || '-',
              description: item.description?.trim() || null,
              fileUrl: item.fileUrl || null,
            },
          });
        }
      }
    }

    await prisma.finalProject.deleteMany({ where: { submissionId: submission.id } });
    if (finalProjects.length > 0) {
      for (const item of finalProjects) {
        if (item.title && item.title.trim()) {
          await prisma.finalProject.create({
            data: {
              submissionId: submission.id,
              title: item.title.trim(),
              summary: item.summary?.trim() || null,
              year: item.year ? parseInt(item.year, 10) : new Date().getFullYear(),
              fileUrl: item.fileUrl || null,
            },
          });
        }
      }
    }

    // Jika SUBMIT, buat catatan dokumen PDF otomatis
    if (isSubmitting) {
      await prisma.skpiDocument.deleteMany({ where: { submissionId: submission.id } });
      await prisma.skpiDocument.create({
        data: {
          submissionId: submission.id,
          documentNumber: submission.referenceNumber,
          version: submission.version,
          fileUrl: `/skpi-doc/${submission.id}`,
        },
      });
    }

    const updatedSubmission = await prisma.skpiSubmission.findUnique({
      where: { id: submission.id },
      include: {
        achievements: true,
        organizations: true,
        certificates: true,
        internships: true,
        finalProjects: true,
        documents: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: isSubmitting
        ? 'Pengajuan SKPI berhasil dikirim! Dokumen PDF resmi Anda telah siap diunduh dan dicetak.'
        : 'Draft pengajuan SKPI berhasil disimpan.',
      submission: updatedSubmission,
      documentUrl: `/skpi-doc/${submission.id}`,
    });
  } catch (error: any) {
    console.error('Error saat simpan/kirim pengajuan:', error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
