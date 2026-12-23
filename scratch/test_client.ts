import { prisma } from '../src/lib/prisma/client';

async function run() {
  try {
    const count = await prisma.project.count();
    console.log('PRISMA_CLIENT_SUCCESS:', count);
  } catch (e: any) {
    console.log('PRISMA_CLIENT_ERROR_NAME:', e?.name);
    console.log('PRISMA_CLIENT_ERROR_MESSAGE:', e?.message);
  } finally {
    await prisma.$disconnect();
  }
}

run();
