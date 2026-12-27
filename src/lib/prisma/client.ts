import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@/lib/generated/prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function databaseUrl(value: string | undefined): string {
  try {
    if (value && /^postgres(?:ql)?:\/\//.test(value) && !/[\s\\#\u0000-\u001f]/u.test(value)) {
      const parsed = new URL(value);
      decodeURIComponent(value);
      if (parsed.hostname) return value;
    }
  } catch {
    // Parser errors may contain credentials; never propagate them.
  }
  throw new Error('Missing or invalid DATABASE_URL');
}

const adapter = new PrismaPg({
  connectionString: databaseUrl(process.env.DATABASE_URL),
});

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
