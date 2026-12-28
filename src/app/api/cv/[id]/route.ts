import { rejectUntrustedOrigin } from '@/lib/csrf';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

import {
  deleteCvController,
  getCvByIdController,
  updateCvController,
} from '@/controllers/cv.controller';
import { verifyAdmin } from '@/lib/auth/admin';
import { BodyError, boundedFormData } from '@/lib/bounded-body';
import { MULTIPART_MAX_BYTES } from '@/lib/upload-limits';
import { cleanupRetiredCvFile, CvUploadError, uploadCvFile } from '@/services/cv.service';

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function errorStatus(error: unknown): number {
  return error instanceof CvUploadError || error instanceof BodyError ? error.status : 500;
}

function recordChanged(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2025';
}

export async function GET(request: NextRequest, { params }: RouteContext) {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;

  try {
    const { id } = await params;

    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid CV ID.' },
        { status: 400 },
      );
    }

    const existing = await getCvByIdController(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, message: 'CV not found.' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: existing.id,
        fileName: existing.fileName,
        fileUrl: existing.fileUrl,
        fileSize: existing.fileSize != null ? Number(existing.fileSize) : null,
        uploadedAt: existing.uploadedAt,
        createdAt: existing.createdAt,
        updatedAt: existing.updatedAt,
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch CV.' },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest, { params }: RouteContext) {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;
  const rejected = rejectUntrustedOrigin(request);
  if (rejected) return rejected;

  try {
    const { id } = await params;

    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid CV ID.' },
        { status: 400 },
      );
    }

    const existing = await getCvByIdController(id);
    if (!existing) {
      return NextResponse.json(
        { success: false, message: 'CV not found.' },
        { status: 404 },
      );
    }

    const formData = await boundedFormData(request, MULTIPART_MAX_BYTES);
    const rawFileName = formData.get('fileName');
    const fileName = typeof rawFileName === 'string' ? rawFileName.trim() : undefined;
    const rawFile = formData.get('file');
    const file = rawFile instanceof File && rawFile.size > 0 ? rawFile : null;

    if (!fileName && !file) {
      return NextResponse.json(
        { success: false, message: 'Nothing to update.' },
        { status: 400 },
      );
    }

    if (fileName !== undefined && fileName.length === 0) {
      return NextResponse.json(
        { success: false, message: 'File name cannot be empty.' },
        { status: 400 },
      );
    }

    let newUrl: string | undefined;
    let newSize: number | undefined;
    if (file) {
      const uploaded = await uploadCvFile(file);
      newUrl = uploaded.fileUrl;
      newSize = uploaded.fileSize;
    }

    const update = { fileName, fileUrl: newUrl, fileSize: newSize, previousFileUrl: newUrl ? existing.fileUrl : undefined };
    let result;
    try {
      result = await updateCvController(id, update);
    } catch (updateError) {
      // A transport error can follow a committed write. Only remove an unreferenced upload.
      if (newUrl) await cleanupRetiredCvFile(newUrl);
      throw updateError;
    }

    // Delete old storage object only after DB update succeeded.
    const warning = newUrl && existing.fileUrl && existing.fileUrl !== newUrl
      ? await cleanupRetiredCvFile(existing.fileUrl)
      : undefined;

    revalidatePath('/');
    return NextResponse.json({
      success: true,
      message: 'CV updated successfully.',
      ...(warning ? { warning } : {}),
      data: {
        ...result,
        fileSize: result.fileSize != null ? Number(result.fileSize) : null,
      },
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, message: recordChanged(error)
        ? 'CV changed or was deleted; reload before trying again.'
        : error instanceof BodyError || (error instanceof CvUploadError && error.status < 500)
          ? error.message : 'Failed to update CV.' },
      { status: recordChanged(error) ? 409 : errorStatus(error) },
    );
  }
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;
  const rejected = rejectUntrustedOrigin(request);
  if (rejected) return rejected;

  try {
    const { id } = await params;

    if (!uuidRegex.test(id)) {
      return NextResponse.json(
        { success: false, message: 'Invalid CV ID.' },
        { status: 400 },
      );
    }

    await deleteCvController(id);

    revalidatePath('/');
    return NextResponse.json({
      success: true,
      message: 'CV deleted successfully.',
    });
  } catch (error: unknown) {
    const changed = recordChanged(error);
    return NextResponse.json(
      { success: false, message: changed ? 'CV changed or was deleted; reload before trying again.'
        : error instanceof CvUploadError ? error.message : 'Failed to delete CV.' },
      { status: changed ? 409 : errorStatus(error) },
    );
  }
}