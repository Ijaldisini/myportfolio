import { prisma } from '@/lib/prisma/client';

export async function seedAbout() {
  const about = await prisma.about.findFirst();

  if (about) return;

  await prisma.about.create({
    data: {
      fullName: 'Raditya Fahrizal Diandra',
      headline: 'Full Stack Developer',
      bio: 'Mahasiswa Informatika Universitas Jember yang fokus pada pengembangan aplikasi web modern.',
      profileImageUrl: '',
      email: 'raditya@example.com',
      location: 'Jember, Indonesia',
    },
  });
}
