import { prisma } from './prisma';

export async function generateReferenceNumber(): Promise<string> {
  const currentYear = new Date().getFullYear();
  const count = await prisma.skpiSubmission.count();
  const nextSeq = (count + 1).toString().padStart(3, '0');
  return `${nextSeq}/SK/AK/PPB/${currentYear}`;
}
