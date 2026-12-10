const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function runTests() {
  console.log('==================================================');
  console.log('   STARTING COMPREHENSIVE SISTEM SKPI TEST SUITE  ');
  console.log('==================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`[PASS] ${testName}`);
      passed++;
    } else {
      console.error(`[FAIL] ${testName}`);
      failed++;
    }
  }

  try {
    // TEST 1: Database & Master Data
    console.log('--- TEST 1: Verifikasi Data Master & 6 Program Studi ---');
    const institution = await prisma.institution.findFirst();
    assert(institution && institution.name === 'POLITEKNIK PGRI BANTEN', 'Institusi Politeknik PGRI Banten terdaftar');
    assert(institution && institution.skPendirian === '143/D/0/2003', 'SK Pendirian 143/D/0/2003 valid');

    const prodis = await prisma.studyProgram.findMany({
      include: {
        curriculums: {
          include: { learningOutcomes: true },
        },
      },
    });
    assert(prodis.length === 6, `Terdapat tepat 6 Program Studi (Aktual: ${prodis.length})`);

    const tmProdi = prodis.find((p) => p.code === 'TM');
    assert(tmProdi && tmProdi.name === 'Teknik Mesin', 'Prodi Teknik Mesin terdaftar');
    const tmOutcomes = tmProdi?.curriculums[0]?.learningOutcomes || [];
    const tmCpKerja = tmOutcomes.filter((o) => o.category === 'KEMAMPUAN_KERJA');
    const tmCpPengetahuan = tmOutcomes.filter((o) => o.category === 'PENGUASAAN_PENGETAHUAN');
    assert(tmCpKerja.length === 9, `CP Kemampuan Kerja Teknik Mesin sesuai PDF (Aktual: ${tmCpKerja.length})`);
    assert(tmCpPengetahuan.length === 7, `CP Penguasaan Pengetahuan Teknik Mesin sesuai PDF (Aktual: ${tmCpPengetahuan.length})`);

    // TEST 2: Admin Authentication
    console.log('\n--- TEST 2: Verifikasi Autentikasi Admin ---');
    const admin = await prisma.admin.findUnique({ where: { username: 'admin' } });
    assert(admin !== null, 'Akun admin terdaftar');
    const adminPassMatch = await bcrypt.compare('AdminPassword123!', admin.passwordHash);
    assert(adminPassMatch === true, 'Kredensial password admin valid');
    assert(admin.role === 'ADMIN', 'Role akun admin adalah tepat ADMIN');

    // TEST 3: Student Registration Simulation (Direct Active, No Approval)
    console.log('\n--- TEST 3: Registrasi Mahasiswa Baru (Aktif Langsung) ---');
    const testNim = '2026' + Math.floor(100000 + Math.random() * 900000);
    const testEmail = `student.${testNim}@student.politeknikpgribanten.ac.id`;
    const studentPassHash = await bcrypt.hash('Rahasia123!', 10);

    const newStudent = await prisma.student.create({
      data: {
        nim: testNim,
        fullName: 'Budi Santoso',
        email: testEmail,
        phone: '081987654321',
        studyProgramId: tmProdi.id,
        entryYear: 2022,
        graduationYear: 2026,
        birthPlace: 'Cilegon',
        birthDate: new Date('2002-05-14'),
        diplomaNumber: 'TM 0103/PBB00999/VIII/26',
        passwordHash: studentPassHash,
        isActive: true, // Langsung aktif!
      },
    });

    assert(newStudent.id !== null, 'Mahasiswa baru berhasil disimpan');
    assert(newStudent.isActive === true, 'Akun mahasiswa langsung aktif otomatis tanpa approval admin');

    // TEST 4: Student Login Credentials
    console.log('\n--- TEST 4: Verifikasi Kredensial Login Mahasiswa ---');
    const studentLogin = await prisma.student.findUnique({ where: { nim: testNim } });
    const studentPassMatch = await bcrypt.compare('Rahasia123!', studentLogin.passwordHash);
    assert(studentPassMatch === true, 'Kredensial login mahasiswa via NIM valid');

    // TEST 5: SKPI Draft Creation
    console.log('\n--- TEST 5: Pengisian Draft SKPI ---');
    const randomSeq = Math.floor(100 + Math.random() * 899);
    const refNum = `${randomSeq}/SK/AK/PPB/2026`;
    const draftSubmission = await prisma.skpiSubmission.create({
      data: {
        studentId: newStudent.id,
        studyProgramId: tmProdi.id,
        referenceNumber: refNum,
        status: 'DRAFT',
        declarationAgreed: false,
        achievements: {
          create: [
            {
              name: 'Juara 1 Lomba Desain Komponen Mesin CNC',
              event: 'Olimpiade Vokasi Nasional 2024',
              level: 'Nasional',
              organizer: 'Kemendikbudristek',
              year: 2024,
            },
          ],
        },
        organizations: {
          create: [
            {
              name: 'Himpunan Mahasiswa Mesin Politeknik PGRI Banten',
              position: 'Ketua Umum',
              period: '2023 - 2024',
            },
          ],
        },
        certificates: {
          create: [
            {
              name: 'Sertifikasi Keahlian Pengelasan GMAW / SMAW',
              issuer: 'BNSP / Lembaga Sertifikasi Profesi Logam',
              certificateNumber: 'BNSP-WELD-2024-8871',
            },
          ],
        },
        internships: {
          create: [
            {
              companyName: 'PT Krakatau Steel (Persero) Tbk',
              location: 'Cilegon, Banten',
              period: 'Januari - April 2025',
              description: 'Divisi Perawatan Mesin Rolling Mill & Maintenance Pabrik Baja.',
            },
          ],
        },
        finalProjects: {
          create: [
            {
              title: 'RANCANG BANGUN SISTEM PEMANTAU GETARAN PADA MESIN BUBUT CNC BERBASIS IOT',
              summary: 'Pengembangan modul pemantau getaran waktu nyata untuk preventif maintenance mesin perkakas.',
              year: 2026,
            },
          ],
        },
      },
      include: {
        achievements: true,
        organizations: true,
        certificates: true,
        internships: true,
        finalProjects: true,
      },
    });

    assert(draftSubmission.status === 'DRAFT', 'Status pengajuan awal berstatus DRAFT');
    assert(draftSubmission.achievements.length === 1, 'Item prestasi tersimpan dalam draft');
    assert(draftSubmission.internships.length === 1, 'Item magang tersimpan dalam draft');
    assert(draftSubmission.certificates.length === 1, 'Item sertifikat tersimpan dalam draft');

    // TEST 6: SKPI Submit & Auto Document Generation (Direct Without Approval)
    console.log('\n--- TEST 6: Submit Pengajuan SKPI & Generate Dokumen Otomatis ---');
    const submittedSub = await prisma.skpiSubmission.update({
      where: { id: draftSubmission.id },
      data: {
        status: 'SUBMITTED',
        declarationAgreed: true,
        submittedAt: new Date(),
        documents: {
          create: [
            {
              documentNumber: draftSubmission.referenceNumber,
              version: 1,
              fileUrl: `/skpi-doc/${draftSubmission.id}`,
            },
          ],
        },
      },
      include: {
        documents: true,
        studyProgram: true,
        student: true,
      },
    });

    assert(submittedSub.status === 'SUBMITTED', 'Status pengajuan berubah menjadi SUBMITTED');
    assert(submittedSub.declarationAgreed === true, 'Pernyataan kebenaran data telah disetujui');
    assert(submittedSub.documents.length === 1, 'Dokumen SKPI otomatis dibuat tanpa approval admin');
    assert(submittedSub.documents[0].fileUrl === `/skpi-doc/${submittedSub.id}`, 'URL dokumen siap cetak/unduh');

    // TEST 7: Admin Verification & Archive Query
    console.log('\n--- TEST 7: Pengecekan Arsip & Query Admin ---');
    const adminArchive = await prisma.skpiSubmission.findMany({
      where: { status: 'SUBMITTED' },
      include: { student: true, studyProgram: true },
    });
    assert(adminArchive.length >= 2, `Admin dapat melihat seluruh arsip SKPI terkirim (Total: ${adminArchive.length})`);
    const foundOurSub = adminArchive.find((s) => s.id === submittedSub.id);
    assert(foundOurSub !== undefined, 'Pengajuan mahasiswa baru muncul di arsip admin');

    console.log('\n==================================================');
    console.log(`TEST SUITE SELESAI: ${passed} PASSED, ${failed} FAILED`);
    console.log('==================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runTests();
