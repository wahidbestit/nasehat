const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('--- Memulai Seeding Data Master SKPI ---');

  // 1. Institusi Politeknik PGRI Banten
  const institution = await prisma.institution.upsert({
    where: { id: 'inst-politeknik-pgri-banten' },
    update: {},
    create: {
      id: 'inst-politeknik-pgri-banten',
      name: 'POLITEKNIK PGRI BANTEN',
      skPendirian: '143/D/0/2003',
      address: 'Cilegon Business Square, Banten 42423',
      phone: '(0254) 8493568',
      email: 'educ@politeknikpgribanten.ac.id',
      website: 'https://politeknikpgribanten.ac.id',
      directorName: 'Arief Rahman, S.T., M.T.',
      directorNip: '197508122003121002',
    },
  });
  console.log('Institusi:', institution.name);

  // 2. Enam Program Studi
  const prodis = [
    {
      id: 'prodi-tm',
      code: 'TM',
      name: 'Teknik Mesin',
      degreeTitle: 'Ahli Madya (D3)',
      degreeAbbr: 'A.Md',
      level: 'D3',
      specialization: 'Teknik Mesin',
      educationType: 'Vokasi',
      levelKkni: 'Level 5',
      admissionRequirements: 'SMK / SMA',
      language: 'Bahasa Indonesia',
      gradingSystem: 'A= 4, B= 3, C= 2, D= 1',
      regularDuration: '3 Tahun (6 Semester) dengan menempuh 114 SKS',
      furtherEducation: 'S1 & S1 Terapan',
      accreditation: 'Baik Sekali',
      kaprodiName: 'Ikbal, ST., MT.',
      curriculumName: 'Kurikulum Berbasis KKNI Teknik Mesin 2020',
      curriculumYear: 2020,
      cpKerja: [
        'Mampu menerapkan matematika, sains alam, dan prinsip rekayasa ke dalam prosedur dan praktek teknikal (pemesinan konvensional dan non konvensional, fabrikasi, dan CNC, perancangan, perawatan dan perbaikan) untuk menyelesaikan masalah di lingkup teknik mesin yang terdefinisi dengan jelas (well defined) pada bidang spesialisasi produksi dan perawatan',
        'Mampu mengidentifikasi masalah dan menangkap kebutuhan akan suatu produk melalui analisa kebutuhan alat dan bahan, kemudian menyelesaikan masalah dengan rekayasa produk dengan jelas dan sesuai dengan hasil perencanaan yang telah disusun dengan memperhatikan tahapan dalam rekayasa produk dengan standar industri.',
        'Mampu mengidentifikasi dan menyelesaikan masalah di lingkup teknik mesin bidang produksi dan perawatan, yang terdefinisi dengan jelas (well defined) dengan menggunakan analisis data berdasarkan standar yang relevan, serta memilih metode dengan memperhatikan faktor ekonomi, kesehatan, keselamatan dan lingkungan.',
        'Mampu merancang dan merealisasikan komponen mesin, dan bagian-bagian rancangan sistem yang yang terdefinisi dengan jelas (well defined), untuk memenuhi kebutuhan yang spesifik dengan mempertimbangkan masalah keselamatan, kesehatan kerja dan lingkungan.',
        'Mampu melakukan pengujian dan pengukuran obyek kerja berdasarkan prosedur dan standar, menganalisa, menginterpretasi, dan menerapkan sesuai peruntukan.',
        'Mampu memanfaatkan dan menggunakan peralatan produksi dan perawatan dengan teknologi terkini untuk melaksanakan pekerjaan.',
        'Mampu melakukan pembuatan produk dengan proses tepat (CAD/CAM, pembentukan logam, pengelasan, injeksi Molding, proses pemesinan konvensional dan non konvensional).',
        'Mampu merencanakan dan mengelola sistem perawatan dan perbaikan untuk pencapaian keterandalan kerja',
        'Mampu merancang dan merealisasikan komponen perpipaan, dan bagian-bagian rancangan sistem yang yang terdefinisi dengan jelas (well defined), untuk memenuhi kebutuhan yang spesifik dengan mempertimbangkan masalah keselamatan, kesehatan kerja dan lingkungan',
      ],
      cpPengetahuan: [
        'Menguasai konsep teoritis sains alam, aplikasi matematika rekayasa; prinsip, sains dan teknik perancangan rekayasa Engineering yang diperlukan dalam pengembangan produk.',
        'Menguasai dengan baik konsep teoritis secara umum bentuk dan teknologi industri sehingga mampu melakukan tahapan pengujian dan pengukuran dalam penerapannya.',
        'Menguasai konsep teoritis secara umum tentang metode penyelesaian masalah dibidang rekayasa engineering, kebutuhan sumberdaya yang handal serta teknologi dan perangkat IT modern yang digunakan dalam menyelesaikan masalah rekayasa.',
        'Menguasai pengetahuan tentang rekayasa engineering dan standar yang berlaku dalam menyelesaikan masalah rekayasa engineering dalam pengembangan produk.',
        'Menguasai prinsip dan issue terkini dalam masalah ekonomi dan sosial secara umum dalam menangkap kebutuhan sistem yang digunakan dalam penerapan Teknologi rekayasa engineering.',
        'Menguasai pengetahuan tentang teknik berkomunikasi yang baik sebagai keterampilan soft skill dalam berinteraksi dan bersosialisasi.',
        'Menguasai pengetahuan tentang perkembangan Teknologi rekayasa engineering yang terbaru dan terkini.',
      ],
    },
    {
      id: 'prodi-te',
      code: 'TE',
      name: 'Teknik Elektronika',
      degreeTitle: 'Ahli Madya (D3)',
      degreeAbbr: 'A.Md',
      level: 'D3',
      specialization: 'Teknik Elektronika Industri',
      educationType: 'Vokasi',
      levelKkni: 'Level 5',
      admissionRequirements: 'SMK / SMA',
      language: 'Bahasa Indonesia',
      gradingSystem: 'A= 4, B= 3, C= 2, D= 1',
      regularDuration: '3 Tahun (6 Semester) dengan menempuh 114 SKS',
      furtherEducation: 'S1 & S1 Terapan',
      accreditation: 'Baik Sekali',
      kaprodiName: 'Ahmad Fauzi, S.T., M.Eng.',
      curriculumName: 'Kurikulum Berbasis KKNI Teknik Elektronika 2020',
      curriculumYear: 2020,
      cpKerja: [
        'Mampu menerapkan prinsip elektronika analog, digital, mikrokontroler, dan PLC pada perancangan dan pemeliharaan otomasi industri.',
        'Mampu melakukan inspeksi, pengujian, kalibrasi, dan troubleshooting sistem instrumentasi elektronika berbasis standar industri.',
        'Mampu merancang skematik rangkaian dan layout PCB menggunakan perangkat lunak otomasi desain elektronik (EDA) terkini.',
        'Mampu memprogram dan mengintegrasikan sistem kendali tertanam (embedded systems) dan sensor IoT untuk efisiensi produksi.',
      ],
      cpPengetahuan: [
        'Menguasai teori dasar rangkaian listrik, elektromagnetika, dan komponen semikonduktor modern.',
        'Menguasai arsitektur mikrokontroler, protokol komunikasi industri, dan sistem kendali terdistribusi.',
        'Menguasai standar keselamatan kelistrikan K3 dan regulasi lingkungan industri ketenagalistrikan.',
      ],
    },
    {
      id: 'prodi-mi',
      code: 'MI',
      name: 'Manajemen Informatika',
      degreeTitle: 'Ahli Madya Komputer (D3)',
      degreeAbbr: 'A.Md.Kom',
      level: 'D3',
      specialization: 'Rekayasa Perangkat Lunak & Sistem Informasi',
      educationType: 'Vokasi',
      levelKkni: 'Level 5',
      admissionRequirements: 'SMA / SMK / MA',
      language: 'Bahasa Indonesia',
      gradingSystem: 'A= 4, B= 3, C= 2, D= 1',
      regularDuration: '3 Tahun (6 Semester) dengan menempuh 112 SKS',
      furtherEducation: 'S1 & S1 Terapan',
      accreditation: 'Baik Sekali',
      kaprodiName: 'Rudi Hartono, S.Kom., M.M.S.I.',
      curriculumName: 'Kurikulum Berbasis KKNI Manajemen Informatika 2021',
      curriculumYear: 2021,
      cpKerja: [
        'Mampu merancang, mengembangkan, dan menguji aplikasi web dan mobile berbasis basis data relasional serta API modern.',
        'Mampu mengelola basis data perusahaan, backup data, keamanan basis data, dan optimalisasi query.',
        'Mampu mengkonfigurasi jaringan lokal (LAN), server sistem operasi, dan layanan komputasi awan skala menengah.',
        'Mampu menyusun dokumentasi teknis sistem informasi, user requirement, dan manual operasional aplikasi.',
      ],
      cpPengetahuan: [
        'Menguasai konsep algoritma pemrograman, struktur data, dan arsitektur rekayasa perangkat lunak.',
        'Menguasai konsep perancangan database relasional, normalisasi data, dan manajemen transaksi.',
        'Menguasai prinsip tata kelola sistem informasi, keamanan siber dasar, dan etika profesi IT.',
      ],
    },
    {
      id: 'prodi-bd',
      code: 'BD',
      name: 'Bisnis Digital',
      degreeTitle: 'Sarjana Terapan Bisnis (S1 Terapan / D4)',
      degreeAbbr: 'S.Tr.Bns',
      level: 'S1 Terapan (D4)',
      specialization: 'Digital Marketing & E-Commerce Operations',
      educationType: 'Vokasi',
      levelKkni: 'Level 6',
      admissionRequirements: 'SMA / SMK / MA',
      language: 'Bahasa Indonesia',
      gradingSystem: 'A= 4, B= 3, C= 2, D= 1',
      regularDuration: '4 Tahun (8 Semester) dengan menempuh 144 SKS',
      furtherEducation: 'S2 Terapan / Magister Bisnis',
      accreditation: 'Baik Sekali',
      kaprodiName: 'Siti Rahmawati, S.E., M.M.',
      curriculumName: 'Kurikulum MBKM Bisnis Digital 2022',
      curriculumYear: 2022,
      cpKerja: [
        'Mampu merancang strategi pemasaran digital, kampanye omnichannel, Search Engine Optimization (SEO), dan social media marketing.',
        'Mampu mengoperasikan platform e-commerce, mengelola katalog produk, supply chain digital, dan payment gateway.',
        'Mampu menganalisis data metrik bisnis, konversi penjualan, dan visualisasi data dashboard menggunakan business intelligence tools.',
      ],
      cpPengetahuan: [
        'Menguasai konsep dasar model bisnis digital, ekonomi platform, dan perilaku konsumen era digital.',
        'Menguasai metode analisis pasar, riset tren digital, dan manajemen portofolio produk daring.',
        'Menguasai regulasi transaksi elektronik (UU ITE), perlindungan data pribadi, dan etika periklanan digital.',
      ],
    },
    {
      id: 'prodi-msdm',
      code: 'MSDM',
      name: 'MSDM',
      degreeTitle: 'Sarjana Terapan Manajemen (S1 Terapan / D4)',
      degreeAbbr: 'S.Tr.M',
      level: 'S1 Terapan (D4)',
      specialization: 'Manajemen Sumber Daya Manusia Industri',
      educationType: 'Vokasi',
      levelKkni: 'Level 6',
      admissionRequirements: 'SMA / SMK / MA',
      language: 'Bahasa Indonesia',
      gradingSystem: 'A= 4, B= 3, C= 2, D= 1',
      regularDuration: '4 Tahun (8 Semester) dengan menempuh 144 SKS',
      furtherEducation: 'S2 Terapan / Magister Manajemen',
      accreditation: 'Baik Sekali',
      kaprodiName: 'Hendra Wijaya, S.E., M.M.',
      curriculumName: 'Kurikulum MBKM MSDM 2022',
      curriculumYear: 2022,
      cpKerja: [
        'Mampu menyusun analisis jabatan, perencanaan tenaga kerja, dan proses rekrutmen serta seleksi berbasis kompetensi.',
        'Mampu merancang program pelatihan dan pengembangan SDM (Training Needs Analysis) serta evaluasi kinerja karyawan.',
        'Mampu mengelola sistem kompensasi dan benefit sesuai regulasi ketenagakerjaan dan undang-undang yang berlaku.',
        'Mampu memfasilitasi hubungan industrial, mediasi ketenagakerjaan, dan pembinaan budaya organisasi unggul.',
      ],
      cpPengetahuan: [
        'Menguasai prinsip ilmu manajemen organisasi, psikologi industri, dan kepemimpinan strategis.',
        'Menguasai hukum ketenagakerjaan Indonesia, regulasi jaminan sosial tenaga kerja, dan standar keselamatan kerja (K3).',
        'Menguasai teknologi sistem informasi SDM (HRIS) dan analitik data kepegawaian.',
      ],
    },
    {
      id: 'prodi-bmr',
      code: 'BMR',
      name: 'Bisnis dan Manajemen Ritel',
      degreeTitle: 'Sarjana Terapan Bisnis (S1 Terapan / D4)',
      degreeAbbr: 'S.Tr.B',
      level: 'S1 Terapan (D4)',
      specialization: 'Operasional & Merchandising Ritel Modern',
      educationType: 'Vokasi',
      levelKkni: 'Level 6',
      admissionRequirements: 'SMA / SMK / MA',
      language: 'Bahasa Indonesia',
      gradingSystem: 'A= 4, B= 3, C= 2, D= 1',
      regularDuration: '4 Tahun (8 Semester) dengan menempuh 144 SKS',
      furtherEducation: 'S2 Terapan / Magister Bisnis',
      accreditation: 'Baik Sekali',
      kaprodiName: 'Dewi Lestari, S.E., M.Sc.',
      curriculumName: 'Kurikulum MBKM Bisnis dan Manajemen Ritel 2022',
      curriculumYear: 2022,
      cpKerja: [
        'Mampu mengelola operasional gerai ritel modern, visual merchandising, display produk, dan customer service excellence.',
        'Mampu merencanakan pengadaan barang dagangan (merchandising), pengendalian persediaan, dan optimasi rantai pasok (supply chain).',
        'Mampu merancang program promosi penjualan, loyalitas pelanggan (CRM ritel), dan penetapan strategi harga kompetitif.',
      ],
      cpPengetahuan: [
        'Menguasai konsep tata kelola bisnis ritel modern, psikologi belanja konsumen, dan tata letak toko (store layout).',
        'Menguasai analisis margin keuntungan, perputaran stok (inventory turnover), dan laporan laba-rugi ritel.',
        'Menguasai regulasi perdagangan ritel dan standar sanitasi serta keamanan toko.',
      ],
    },
  ];

  for (const p of prodis) {
    const studyProgram = await prisma.studyProgram.upsert({
      where: { code: p.code },
      update: {
        name: p.name,
        degreeTitle: p.degreeTitle,
        degreeAbbr: p.degreeAbbr,
        level: p.level,
        specialization: p.specialization,
        educationType: p.educationType,
        levelKkni: p.levelKkni,
        admissionRequirements: p.admissionRequirements,
        language: p.language,
        gradingSystem: p.gradingSystem,
        regularDuration: p.regularDuration,
        furtherEducation: p.furtherEducation,
        accreditation: p.accreditation,
        kaprodiName: p.kaprodiName,
      },
      create: {
        id: p.id,
        institutionId: institution.id,
        code: p.code,
        name: p.name,
        degreeTitle: p.degreeTitle,
        degreeAbbr: p.degreeAbbr,
        level: p.level,
        specialization: p.specialization,
        educationType: p.educationType,
        levelKkni: p.levelKkni,
        admissionRequirements: p.admissionRequirements,
        language: p.language,
        gradingSystem: p.gradingSystem,
        regularDuration: p.regularDuration,
        furtherEducation: p.furtherEducation,
        accreditation: p.accreditation,
        kaprodiName: p.kaprodiName,
      },
    });

    // Create or update curriculum
    let curriculum = await prisma.curriculum.findFirst({
      where: { studyProgramId: studyProgram.id, name: p.curriculumName },
    });
    if (!curriculum) {
      curriculum = await prisma.curriculum.create({
        data: {
          studyProgramId: studyProgram.id,
          name: p.curriculumName,
          year: p.curriculumYear,
          isActive: true,
        },
      });
    }

    // Delete existing outcomes and re-seed
    await prisma.learningOutcome.deleteMany({
      where: { curriculumId: curriculum.id },
    });

    let order = 1;
    for (const item of p.cpKerja) {
      await prisma.learningOutcome.create({
        data: {
          curriculumId: curriculum.id,
          category: 'KEMAMPUAN_KERJA',
          content: item,
          orderNum: order++,
        },
      });
    }

    order = 1;
    for (const item of p.cpPengetahuan) {
      await prisma.learningOutcome.create({
        data: {
          curriculumId: curriculum.id,
          category: 'PENGUASAAN_PENGETAHUAN',
          content: item,
          orderNum: order++,
        },
      });
    }

    console.log(`- Prodi tersimpan: [${p.code}] ${p.name} (CP Kerja: ${p.cpKerja.length}, CP Pengetahuan: ${p.cpPengetahuan.length})`);
  }

  // 3. Admin Awal
  const adminPasswordHash = await bcrypt.hash('AdminPassword123!', 10);
  const admin = await prisma.admin.upsert({
    where: { username: 'admin' },
    update: {
      fullName: 'Administrator SKPI',
      email: 'admin@politeknikpgribanten.ac.id',
      passwordHash: adminPasswordHash,
    },
    create: {
      username: 'admin',
      fullName: 'Administrator SKPI',
      email: 'admin@politeknikpgribanten.ac.id',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      isActive: true,
    },
  });
  console.log('Admin dibuat: username=admin, password=AdminPassword123!');

  // 4. Mahasiswa Awal (Contoh Sesuai PDF Teknik Mesin Dymas Maulana)
  const tmProdi = await prisma.studyProgram.findUnique({ where: { code: 'TM' } });
  const studentPasswordHash = await bcrypt.hash('Mahasiswa123!', 10);
  const student = await prisma.student.upsert({
    where: { nim: '1621210068' },
    update: {
      fullName: 'Dymas Maulana',
      email: 'dymas.maulana@student.politeknikpgribanten.ac.id',
      phone: '081234567890',
      passwordHash: studentPasswordHash,
      studyProgramId: tmProdi.id,
      entryYear: 2016,
      graduationYear: 2019,
      birthPlace: 'Serang',
      birthDate: new Date('1998-02-20'),
      diplomaNumber: 'TM 0103/PBB00343/VII/19',
      isActive: true,
    },
    create: {
      nim: '1621210068',
      fullName: 'Dymas Maulana',
      email: 'dymas.maulana@student.politeknikpgribanten.ac.id',
      phone: '081234567890',
      passwordHash: studentPasswordHash,
      studyProgramId: tmProdi.id,
      entryYear: 2016,
      graduationYear: 2019,
      birthPlace: 'Serang',
      birthDate: new Date('1998-02-20'),
      diplomaNumber: 'TM 0103/PBB00343/VII/19',
      isActive: true,
    },
  });
  console.log('Mahasiswa dibuat: NIM=1621210068, password=Mahasiswa123!');

  // 5. Contoh Submission Terkirim yang cocok dengan 3 halaman PDF
  const existingSub = await prisma.skpiSubmission.findUnique({
    where: { referenceNumber: '118/SK/AK/PPB/2020' },
  });

  if (!existingSub) {
    const sub = await prisma.skpiSubmission.create({
      data: {
        studentId: student.id,
        studyProgramId: tmProdi.id,
        referenceNumber: '118/SK/AK/PPB/2020',
        status: 'SUBMITTED',
        version: 1,
        declarationAgreed: true,
        submittedAt: new Date('2020-08-15'),
        notes: 'Pengajuan SKPI Resmi Lulusan 2019',
        internships: {
          create: [
            {
              companyName: 'Pt. Siemens Indonesia',
              location: 'Cilegon',
              period: 'Januari - Maret 2019',
              description: 'Kerja Praktik pada divisi Maintenance & Assembly Turbin Mesin.',
            },
          ],
        },
        finalProjects: {
          create: [
            {
              title: 'OPTIMALISASI KETINGGIAN POSISI TANGKI DENGAN TEKNOLOGI POMPA VAKUM PADA KETINGGIAN 2 METER DAN 3 METER',
              summary: 'Penelitian dan perancangan optimalisasi ketinggian tangki menggunakan teknologi pompa vakum.',
              year: 2019,
            },
          ],
        },
        documents: {
          create: [
            {
              documentNumber: '118/SK/AK/PPB/2020',
              version: 1,
              fileUrl: '/api/pdf/preview/118-SK-AK-PPB-2020',
            },
          ],
        },
      },
    });
    console.log('Contoh Pengajuan Dibuat:', sub.referenceNumber);
  }

  console.log('--- Selesai Seeding Data Master SKPI ---');
}

main()
  .catch((e) => {
    console.error('Error saat seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
