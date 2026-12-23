import { PrismaClient } from '../lib/generated/prisma/index.js';
const prisma = new PrismaClient();

async function main() {
  const p = await prisma.project.findUnique({
    where: { slug: 'portfolio-cms' },
    include: { category: true, images: true, techStacks: true }
  });
  console.log(JSON.stringify(p, null, 2));
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
