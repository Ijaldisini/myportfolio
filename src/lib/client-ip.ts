import { createHmac } from 'crypto';
import { isIP } from 'node:net';

const VERCEL_ENV = process.env.VERCEL_ENV;
const TRUSTED_PROXY =
  process.env.VERCEL === '1' ||
  VERCEL_ENV === 'production' ||
  VERCEL_ENV === 'preview';

function isIpv4Strict(s: string): boolean {
  if (isIP(s) !== 4) return false;
  const parts = s.split('.');
  if (parts.length !== 4) return false;
  for (const part of parts) {
    if (!/^\d+$/.test(part)) return false;
    // Reject leading zeros as ambiguous (e.g. 01.0.0.0).
    if (part.length > 1 && part.startsWith('0')) return false;
    const n = Number(part);
    if (n < 0 || n > 255) return false;
  }
  return true;
}

function expandIpv6ToFull(s: string): string | null {
  const groups: string[] = [];

  if (s.includes('::')) {
    const parts = s.split('::');
    if (parts.length !== 2) return null;
    const left = parts[0] ? parts[0].split(':') : [];
    const right = parts[1] ? parts[1].split(':') : [];
    // Reject empty groups produced by misplaced colons, e.g. "1::2::3" handled above,
    // but "1:::2" yields empty middle group after split(':').
    if (left.some((g) => g === '') || right.some((g) => g === '')) return null;
    const missing = 8 - (left.length + right.length);
    if (missing < 1) return null;
    groups.push(...left, ...Array(missing).fill('0'), ...right);
  } else {
    s.split(':').forEach((g) => groups.push(g));
  }

  if (groups.length !== 8) return null;
  for (const g of groups) {
    if (!/^[0-9a-fA-F]{1,4}$/.test(g)) return null;
  }
  return groups.map((g) => g.toLowerCase().padStart(4, '0')).join(':');
}

export function normalizeIp(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Strict IPv4.
  if (isIpv4Strict(trimmed)) return trimmed;

  if (trimmed.includes('%') || isIP(trimmed) !== 6) return null;

  let hex = trimmed;
  if (hex.includes('.')) {
    const lastColon = hex.lastIndexOf(':');
    const tail = hex.slice(lastColon + 1);
    if (!isIpv4Strict(tail)) return null;
    const [a, b, c, d] = tail.split('.').map(Number);
    hex = `${hex.slice(0, lastColon + 1)}${((a << 8) | b).toString(16)}:${((c << 8) | d).toString(16)}`;
  }

  const expanded = expandIpv6ToFull(hex);
  if (expanded?.startsWith('0000:0000:0000:0000:0000:ffff:')) {
    return expanded.slice(-9).split(':').flatMap((group) => {
      const value = Number.parseInt(group, 16);
      return [value >> 8, value & 255];
    }).join('.');
  }
  return expanded;
}

export function extractClientIp(headers: Headers): string {
  // Vercel supplies one client IP and overwrites external X-Forwarded-For.
  // https://vercel.com/docs/headers/request-headers#x-forwarded-for
  if (!TRUSTED_PROXY) return 'unknown-shared';
  const forwarded = normalizeIp(headers.get('x-forwarded-for'));
  if (forwarded) return forwarded;

  return 'unknown-shared';
}

export function createClientIdentifier(ip: string, secret: string): string {
  return createHmac('sha256', secret)
    .update(ip)
    .digest('hex')
    .slice(0, 32);
}
