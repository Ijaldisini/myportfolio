import { HeroSection } from '@/features/hero/components/HeroSection';
import { AboutSection } from '@/features/about/components/AboutSection';
import { ExperienceSection } from '@/features/experience/components/ExperienceSection';
import { ProjectSection } from '@/features/project/components/ProjectSection';
import { CertificateSection } from '@/features/certificate/components/CertificateSection';
import { SkillSection } from '@/features/skill/components/SkillSection';
import { ContactSection } from '@/features/contact/components/ContactSection';
import { getHero } from '@/services/hero.service';

export default async function HomePage() {
  let heroData = null;
  try {
    const rawHero = await getHero();
    if (rawHero) {
      heroData = {
        id: rawHero.id,
        title: rawHero.title,
        subtitle: rawHero.subtitle || null,
        description: rawHero.description,
        githubUrl: rawHero.githubUrl,
        linkedinUrl: rawHero.linkedinUrl,
        instagramUrl: rawHero.instagramUrl,
        primaryCta: rawHero.primaryCta,
        secondaryCta: rawHero.secondaryCta,
        heroImageUrl: rawHero.heroImageUrl,
      };
    }
  } catch (error) {
    console.error('Error fetching hero data on server:', error);
  }

  return (
    <>
      <HeroSection initialData={heroData} />
      <AboutSection />
      <ExperienceSection />
      <ProjectSection />
      <CertificateSection />
      <SkillSection />
      <ContactSection />
    </>
  );
}
