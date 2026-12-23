import 'dotenv/config';
import { prisma } from '../src/lib/prisma/client';

async function run() {
  try {
    console.log('PRISMA_INIT_SUCCESS');
    
    const projectCount = await prisma.project.count();
    console.log('MODEL_COUNT: project =', projectCount);

    try {
      const heroCount = await prisma.hero.count();
      console.log('MODEL_COUNT: hero =', heroCount);
    } catch (e: any) {
      console.log('MODEL_ERROR: hero =', e?.name);
    }

    try {
      const aboutCount = await prisma.about.count();
      console.log('MODEL_COUNT: about =', aboutCount);
    } catch (e: any) {
      console.log('MODEL_ERROR: about =', e?.name);
    }

    try {
      const skillCount = await prisma.skill.count();
      console.log('MODEL_COUNT: skill =', skillCount);
    } catch (e: any) {
      console.log('MODEL_ERROR: skill =', e?.name);
    }

    try {
      const experienceCount = await prisma.experience.count();
      console.log('MODEL_COUNT: experience =', experienceCount);
    } catch (e: any) {
      console.log('MODEL_ERROR: experience =', e?.name);
    }

    try {
      const certificateCount = await prisma.certificate.count();
      console.log('MODEL_COUNT: certificate =', certificateCount);
    } catch (e: any) {
      console.log('MODEL_ERROR: certificate =', e?.name);
    }

    console.log('PRISMA_QUERY_SUCCESS');
  } catch (e: any) {
    console.log('PRISMA_ERROR_NAME:', e?.name);
    console.log('PRISMA_ERROR_MESSAGE:', e?.message);
    console.log('PRISMA_ERROR_CODE:', e?.code);
  } finally {
    await prisma.$disconnect();
  }
}

run();
