import { rejectUntrustedOrigin } from '@/lib/csrf';
import { NextResponse } from 'next/server';
import { loginController } from '@/controllers/auth.controller';
import { loginSchema } from '@/validations/auth.validation';

export async function POST(request: Request) {
  const rejected = rejectUntrustedOrigin(request);
  if (rejected) return rejected;
  const headers = new Headers({ 'Cache-Control': 'private, no-store' });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid request.' }, { status: 400, headers });
  }

  const validation = loginSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json(
      { success: false, message: validation.error.issues[0].message },
      { status: 400, headers },
    );
  }

  try {
    const { email, password } = validation.data;
    if (!(await loginController(email, password, headers))) {
      return NextResponse.json({ success: false, message: 'Invalid credentials.' }, { status: 401, headers });
    }
    return NextResponse.json({ success: true, message: 'Login successful.' }, { headers });
  } catch {
    return NextResponse.json({ success: false, message: 'Login unavailable.' }, { status: 500, headers });
  }
}
