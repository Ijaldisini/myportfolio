import { rejectUntrustedOrigin } from '@/lib/csrf';
import { NextResponse } from 'next/server';

import { deleteCertificateController, updateCertificateController } from '@/controllers/certificate.controller';
import { verifyAdmin } from '@/lib/auth/admin';
import { certificateSchema } from '@/validations/certificate.validation';

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;
  const rejected = rejectUntrustedOrigin(request);
  if (rejected) return rejected;

  try {
    const { id } = await context.params;
    const result = certificateSchema.safeParse(await request.json());

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: 'Certificate validation failed.',
          issues: result.error.issues.map((issue) => ({ path: issue.path.map(String), message: issue.message })),
          errors: result.error.flatten(),
        },
        { status: 400 },
      );
    }

    const certificate = await updateCertificateController(id, result.data);
    return NextResponse.json({ success: true, message: 'Certificate updated successfully.', data: certificate });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : 'Failed to update certificate.' },
      { status: 400 },
    );
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;
  const rejected = rejectUntrustedOrigin(request);
  if (rejected) return rejected;

  try {
    const { id } = await context.params;
    await deleteCertificateController(id);
    return NextResponse.json({ success: true, message: 'Certificate deleted successfully.' });
  } catch (error: unknown) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : 'Failed to delete certificate.' },
      { status: 500 },
    );
  }
}
