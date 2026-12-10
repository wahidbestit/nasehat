import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import fs from 'fs';
import path from 'path';

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth();

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const category = (formData.get('category') as string) || 'OTHER';
    const submissionId = formData.get('submissionId') as string | null;

    if (!file) {
      return NextResponse.json({ message: 'Tidak ada berkas yang diunggah!' }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        { message: 'Format berkas tidak diizinkan! Hanya PDF, JPG, PNG, dan WebP yang diterima.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { message: 'Ukuran berkas melebihi batas maksimal 5 MB.' },
        { status: 400 }
      );
    }

    const uploadDir = path.resolve(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const ext = path.extname(file.name) || '.bin';
    const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}${ext}`;
    const destinationPath = path.join(uploadDir, uniqueName);

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    fs.writeFileSync(destinationPath, buffer);

    let savedFile = null;
    if (submissionId) {
      savedFile = await prisma.submissionFile.create({
        data: {
          submissionId,
          originalName: file.name,
          fileName: uniqueName,
          fileSize: file.size,
          mimeType: file.type,
          category,
          filePath: destinationPath,
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Berkas berhasil diunggah.',
      file: {
        id: savedFile?.id,
        originalName: file.name,
        fileName: uniqueName,
        url: `/api/files/${uniqueName}`,
        size: file.size,
        mimeType: file.type,
      },
    });
  } catch (error: any) {
    console.error('Error saat upload berkas:', error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
