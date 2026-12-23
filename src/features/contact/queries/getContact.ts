import { getAbout } from '@/features/about/queries/getAbout';
import { getHero } from '@/features/hero/queries/getHero';

export async function getContact() {
  const [about, hero] = await Promise.all([
    getAbout().catch(() => null),
    getHero().catch(() => null),
  ]);

  const rawEmail = about?.email || '';
  const lowerEmail = rawEmail.toLowerCase();
  const isPlaceholder = 
    !rawEmail ||
    lowerEmail.includes('example.com') ||
    lowerEmail.includes('example.org') ||
    lowerEmail.includes('test.com') ||
    lowerEmail.includes('your-email');

  return {
    email: isPlaceholder ? '' : rawEmail,
    location: about?.location || '',
    githubUrl: hero?.githubUrl || '',
    linkedinUrl: hero?.linkedinUrl || '',
    instagramUrl: hero?.instagramUrl || '',
  };
}
