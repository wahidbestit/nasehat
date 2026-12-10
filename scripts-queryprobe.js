const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({ log: [] });

const withTimeout = (label, p, ms = 8000) =>
  Promise.race([
    p.then((r) => ({ label, ok: true, ms: Date.now() - t0 })),
    new Promise((res) => setTimeout(() => res({ label, ok: false, timeout: true }), ms)),
  ]).catch((e) => ({ label, ok: false, err: String(e.message).replace(/\s+/g, ' ').slice(0, 160) }));

let t0 = Date.now();

(async () => {
  const jobs = [
    ['student.count', prisma.student.count()],
    ['submission.SUBMITTED', prisma.skpiSubmission.count({ where: { status: 'SUBMITTED' } })],
    ['submission.DRAFT', prisma.skpiSubmission.count({ where: { status: 'DRAFT' } })],
    ['skpiDocument.count', prisma.skpiDocument.count()],
    ['studyProgram.findMany', prisma.studyProgram.findMany({ include: { _count: { select: { students: true, submissions: true } } }, orderBy: { code: 'asc' } })],
    ['recentSubmissions', prisma.skpiSubmission.findMany({ take: 6, orderBy: { updatedAt: 'desc' }, include: { student: true, studyProgram: true } })],
    ['institution.findFirst', prisma.institution.findFirst()],
    ['admin.findFirst', prisma.admin.findFirst()],
  ];
  const results = await Promise.all(jobs.map(([l, p]) => withTimeout(l, p)));
  for (const r of results) console.log(JSON.stringify(r));
  await prisma.$disconnect();
  process.exit(0);
})();
