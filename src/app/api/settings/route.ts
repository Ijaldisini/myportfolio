import { rejectUntrustedOrigin } from '@/lib/csrf';
import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { getSiteSettingsController, updateSiteSettingsController } from '@/controllers/site-settings.controller';
import { siteSettingsSchema } from '@/validations/site-settings.validation';
import { verifyAdmin } from '@/lib/auth/admin';

export async function GET() {
  try {
    const settings = await getSiteSettingsController();
    return NextResponse.json(settings);
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch site settings.',
      },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  const auth = await verifyAdmin();
  if (auth.response) return auth.response;
  const rejected = rejectUntrustedOrigin(request);
  if (rejected) return rejected;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: 'Invalid JSON payload' },
      { status: 400 },
    );
  }

  const result = siteSettingsSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      {
        success: false,
        message: 'Site settings validation failed.',
        issues: result.error.issues.map((issue) => ({
          path: issue.path.map(String),
          message: issue.message,
        })),
        errors: result.error.flatten(),
      },
      { status: 400 },
    );
  }

  try {
    const settings = await updateSiteSettingsController(result.data);

    revalidatePath('/');

    return NextResponse.json({
      success: true,
      message: 'Site settings updated successfully.',
      data: settings,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update site settings.',
      },
      { status: 400 },
    );
  }
}
