import { prisma } from '@/lib/prisma/client';

const LIMITS = {
  perIpHourly: 5,
  globalHourly: 20,
  globalDaily: 50,
} as const;

// Dedicated transaction-scoped advisory lock for contact quota reservation.
// Acquired before authoritative database time and counter reads, so all contact
// quota reservations are serialized and concurrent reservations cannot exceed
// approved limits. Released automatically when the transaction commits/rolls back.
const CONTACT_QUOTA_ADVISORY_LOCK_KEY = 987654321;

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

/**
 * Validates the HMAC secret at its usage boundary.
 * Throws if missing or too short.
 */
export function validateHmacSecret(secret: string | undefined): string {
  if (!secret || secret.trim().length < 32) {
    throw new Error('RATE_LIMIT_HMAC_SECRET is missing or too short (min 32 chars).');
  }
  return secret.trim();
}

/**
 * Computes fixed UTC window starts for the three limits.
 */
function computeWindows(now: Date) {
  const hourMs = 60 * 60 * 1000;
  const dayMs = 24 * hourMs;
  const hourlyWindow = new Date(Math.floor(now.getTime() / hourMs) * hourMs);
  const dailyWindow = new Date(Math.floor(now.getTime() / dayMs) * dayMs);
  return { hourlyWindow, dailyWindow };
}

/**
 * Attempts to reserve quota atomically for all three limits.
 *
 * Strategy:
 * 1. Acquire one transaction-scoped PostgreSQL advisory lock (consistent lock
 *    ordering, single lock, no lock ordering hazards).
 * 2. Read authoritative database time via `clock_timestamp()` as epoch milliseconds. Missing/malformed
 *    database time fails safely (throws -> caller returns HTTP 503 before
 *    Resend is ever called). Application clock is never used for windows.
 * 3. SELECT FOR UPDATE existing counter rows; missing rows count as 0. No rows
 *    are created during denial, so rejected requests cannot create quota rows.
 * 4. Check all three limits before any increment. Retry-After accounts for
 *    every applicable blocked window (the latest expiry).
 * 5. All increments commit atomically via upsert in the same transaction.
 * 6. Bounded statement/lock timeouts prevent unbounded transactions.
 *
 * Throws on database errors (caller handles as 503).
 */
export async function reserveQuota(clientKey: string): Promise<RateLimitResult> {
  return prisma.$transaction(
    async (tx) => {
      await tx.$executeRaw`SET LOCAL lock_timeout = '2s'`;
      await tx.$executeRaw`SET LOCAL statement_timeout = '2s'`;
      // executeRaw discards the result; queryRaw would decode PostgreSQL void.
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(${CONTACT_QUOTA_ADVISORY_LOCK_KEY}::bigint)`;

      // Authoritative database time, not application server time.
      // Avoid PrismaPg timestamptz decoding, which can discard the session offset.
      const nowResult = await tx.$queryRaw<{ now: number }[]>`
        SELECT (extract(epoch FROM clock_timestamp()) * 1000)::double precision AS now
      `;
      const rawNow = nowResult?.[0]?.now;
      if (rawNow == null) {
        throw new Error('Database time unavailable.');
      }
      const now = new Date(rawNow);
      if (typeof rawNow !== 'number' || !Number.isFinite(now.getTime())) {
        throw new Error('Database time malformed.');
      }

      const { hourlyWindow, dailyWindow } = computeWindows(now);

      const ipHourlyKey = `contact:ip:${clientKey}:h`;
      const globalHourlyKey = 'contact:global:h';
      const globalDailyKey = 'contact:global:d';

      const ipExpiry = new Date(hourlyWindow.getTime() + 2 * 60 * 60 * 1000);
      const globalHourlyExpiry = new Date(hourlyWindow.getTime() + 2 * 60 * 60 * 1000);
      const globalDailyExpiry = new Date(dailyWindow.getTime() + 2 * 24 * 60 * 60 * 1000);

      // Lock rows (if they exist) and read current counts; missing => 0.
      const ipRow = await tx.$queryRaw<{ count: number }[]>`
        SELECT count FROM rate_limit_counters
        WHERE key = ${ipHourlyKey} AND window_start = ${hourlyWindow.toISOString()}::timestamptz
        FOR UPDATE
      `;
      const globalHourlyRow = await tx.$queryRaw<{ count: number }[]>`
        SELECT count FROM rate_limit_counters
        WHERE key = ${globalHourlyKey} AND window_start = ${hourlyWindow.toISOString()}::timestamptz
        FOR UPDATE
      `;
      const globalDailyRow = await tx.$queryRaw<{ count: number }[]>`
        SELECT count FROM rate_limit_counters
        WHERE key = ${globalDailyKey} AND window_start = ${dailyWindow.toISOString()}::timestamptz
        FOR UPDATE
      `;

      const ipCount = ipRow[0]?.count ?? 0;
      const globalHourlyCount = globalHourlyRow[0]?.count ?? 0;
      const globalDailyCount = globalDailyRow[0]?.count ?? 0;

      // Check all limits before any increment.
      const retryCandidates: number[] = [];
      if (ipCount >= LIMITS.perIpHourly) {
        retryCandidates.push(Math.ceil((hourlyWindow.getTime() + 60 * 60 * 1000 - now.getTime()) / 1000));
      }
      if (globalHourlyCount >= LIMITS.globalHourly) {
        retryCandidates.push(Math.ceil((hourlyWindow.getTime() + 60 * 60 * 1000 - now.getTime()) / 1000));
      }
      if (globalDailyCount >= LIMITS.globalDaily) {
        retryCandidates.push(Math.ceil((dailyWindow.getTime() + 24 * 60 * 60 * 1000 - now.getTime()) / 1000));
      }

      if (retryCandidates.length > 0) {
        // Denial creates no rows and performs no increments.
        return { allowed: false, retryAfterSeconds: Math.max(1, ...retryCandidates) };
      }

      // All pass — increment all counters atomically within the transaction.
      await tx.$executeRaw`
        INSERT INTO rate_limit_counters (key, window_start, count, expires_at)
        VALUES (${ipHourlyKey}, ${hourlyWindow.toISOString()}::timestamptz, 1, ${ipExpiry.toISOString()}::timestamptz)
        ON CONFLICT (key, window_start) DO UPDATE SET count = rate_limit_counters.count + 1
      `;
      await tx.$executeRaw`
        INSERT INTO rate_limit_counters (key, window_start, count, expires_at)
        VALUES (${globalHourlyKey}, ${hourlyWindow.toISOString()}::timestamptz, 1, ${globalHourlyExpiry.toISOString()}::timestamptz)
        ON CONFLICT (key, window_start) DO UPDATE SET count = rate_limit_counters.count + 1
      `;
      await tx.$executeRaw`
        INSERT INTO rate_limit_counters (key, window_start, count, expires_at)
        VALUES (${globalDailyKey}, ${dailyWindow.toISOString()}::timestamptz, 1, ${globalDailyExpiry.toISOString()}::timestamptz)
        ON CONFLICT (key, window_start) DO UPDATE SET count = rate_limit_counters.count + 1
      `;

      // The shared lock makes this at most one batch per successfully opened UTC hour.
      // Cleanup failure aborts the reservation before any email can be sent.
      if (globalHourlyCount === 0) {
        await tx.$executeRaw`
          WITH expired AS (
            SELECT key, window_start FROM public.rate_limit_counters
            WHERE expires_at <= statement_timestamp()
            ORDER BY expires_at, key, window_start
            LIMIT 100
            FOR UPDATE SKIP LOCKED
          )
          DELETE FROM public.rate_limit_counters AS counters
          USING expired
          WHERE (counters.key, counters.window_start) = (expired.key, expired.window_start)
        `;
      }

      return { allowed: true, retryAfterSeconds: 0 };
    },
    { isolationLevel: 'ReadCommitted', maxWait: 2000, timeout: 5000 }
  );
}
