import { NextResponse } from 'next/server';

import {
  createCertificateController,
  getCertificatesController,
} from '@/controllers/certificate.controller';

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
  try {
    const body = await request.json();

    const data = certificateSchema.parse(body);

    const certificate = await createCertificateController(data);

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
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      {
        status: 400,
      },
    );
  }
}
