import { NextResponse } from 'next/server';

function parseOrigin(value: string): string | undefined {
  if (!/^https?:\/\/[^/?#\\@\s,]+$/.test(value)) return;
  try {
    const url = new URL(value);
    if (url.origin === value) return value;
  } catch {
    return;
  }
}

function refererOrigin(value: string): string | undefined {
  if (!/^https?:\/\/[^/?#\\@\s,]+(?:[/?][^\s,\\#]*)?$/.test(value)) return;
  try {
    return new URL(value).origin;
  } catch {
    return;
  }
}

export function isTrustedOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');
  const fallback = referer === null ? undefined : refererOrigin(referer);
  const candidate = origin === null ? fallback : parseOrigin(origin);
  if (!candidate || (referer !== null && fallback !== candidate)) return false;

  const configured = [process.env.NEXT_PUBLIC_SITE_URL?.trim()];
  if (process.env.NODE_ENV === 'development') {
    configured.push(...(process.env.CSRF_DEVELOPMENT_ORIGINS ?? '').split(',').map((entry) => entry.trim()));
  }
  return configured.some((value) => value !== undefined && parseOrigin(value) === candidate);
}

export function rejectUntrustedOrigin(request: Request) {
  if (!isTrustedOrigin(request)) {
    return NextResponse.json({ success: false, message: 'Untrusted request origin.' }, {
      status: 403,
      headers: { 'Cache-Control': 'private, no-store' },
    });
  }
}
