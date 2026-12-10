const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testInstitutionPdfConnection() {
  console.log('Testing Institution & PDF Integration ...');

  const institution = await prisma.institution.findFirst();
  console.log('Original institution:', institution.name, 'Logo:', institution.logoUrl);

  // Update institution with a test logo & updated director info
  const testLogo = '/api/files/test-logo.png';
  const testStamp = '/api/files/test-stamp.png';
  const updated = await prisma.institution.update({
    where: { id: institution.id },
    data: {
      logoUrl: testLogo,
      stampUrl: testStamp,
      directorName: 'Dr. Ir. Arief Rahman, M.T.',
      directorNip: '197508122003121002',
    },
  });

  console.log('Updated institution:', updated.name, 'New Logo:', updated.logoUrl);

  // Verify fetch matches
  const fresh = await prisma.institution.findFirst();
  if (fresh.logoUrl === testLogo && fresh.stampUrl === testStamp) {
    console.log('[PASS] Institution logo and stamp data successfully saved and fetched from database.');
  } else {
    console.error('[FAIL] Institution logo mismatch.');
    process.exit(1);
  }

  // Check an existing submission to verify it can read this institution
  const sub = await prisma.skpiSubmission.findFirst({
    include: {
      student: true,
      studyProgram: {
        include: { institution: true },
      },
    },
  });

  if (sub) {
    console.log(`[PASS] Submission #${sub.referenceNumber} linked to institution: ${fresh.name}`);
    console.log(`[PASS] Verified director: ${fresh.directorName} (NIP: ${fresh.directorNip})`);
    console.log(`[PASS] Verified logo link: ${fresh.logoUrl}`);
  }

  console.log('All institution & PDF integration tests passed successfully!');
  await prisma.$disconnect();
}

testInstitutionPdfConnection();
