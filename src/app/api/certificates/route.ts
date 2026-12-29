import { rejectUntrustedOrigin } from '@/lib/csrf';
import { NextResponse } from 'next/server';

import {
  createCertificateController,
  getCertificatesController,
} from '@/controllers/certificate.controller';
import { verifyAdmin } from '@/lib/auth/admin';
import { certificateSchema } from '@/validations/certificate.validation';

export async function GET() {
  try {
    const certificates = await getCertificatesController();

    return NextResponse.json(certificates);
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch certificates.',
      },
      {
        status: 500,
      },
    );
  }
}

export async function POST(request: Request) {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;
  const rejected = rejectUntrustedOrigin(request);
  if (rejected) return rejected;

  try {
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

    const certificate = await createCertificateController(result.data);

    return NextResponse.json(
      {
        success: true,
        message: 'Certificate created successfully.',
        data: certificate,
      },
      {
        status: 201,
      },
    );
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to create certificate.',
      },
      {
        status: 400,
      },
    );
  }
}
