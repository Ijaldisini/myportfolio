const { PrismaClient } = require('../lib/generated/prisma');
const prisma = new PrismaClient();
async function run() {
  try {
    const count = await prisma.project.count();
    console.log('PRISMA_SUCCESS:', count);
  } catch (e) {
    console.log('PRISMA_ERROR_NAME:', e.name);
    console.log('PRISMA_ERROR_MESSAGE:', e.message);
  } finally {
    await prisma.$disconnect();
  }
}
run();
