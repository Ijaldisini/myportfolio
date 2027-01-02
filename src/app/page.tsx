import { ScrollReveal } from '@/components/glass/ScrollReveal';
import { PublicGlass } from '@/components/glass/PublicGlass';
export const dynamic = 'force-dynamic';

import { FloatingNavbar } from '@/components/navigation/FloatingNavbar';
import { HeroSection } from '@/features/hero/components/HeroSection';
import { AboutSection } from '@/features/about/components/AboutSection';
import { ExperienceSection } from '@/features/experience/components/ExperienceSection';
import { ProjectSection } from '@/features/project/components/ProjectSection';
import { CertificateSection } from '@/features/certificate/components/CertificateSection';
import { SkillSection } from '@/features/skill/components/SkillSection';
import { ContactSection } from '@/features/contact/components/ContactSection';
import { Footer } from '@/features/footer/components/Footer';
import { getHero } from '@/services/hero.service';
import { getContact } from '@/features/contact/queries/getContact';
import { siteOpenGraph } from './openGraph';

export const metadata = {
  description: siteOpenGraph.description,
  alternates: { canonical: '/' },
  openGraph: { ...siteOpenGraph, url: '/' },
};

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

  const contactInfo = await getContact();

  return (
    <PublicGlass home>
      <FloatingNavbar />
      <main>
        <ScrollReveal />
        <div id="home">
          <HeroSection initialData={heroData} />
        </div>
        <AboutSection />
        <ExperienceSection />
        <SkillSection />
        <ProjectSection />
        <CertificateSection />
        <ContactSection contactInfo={contactInfo} />
      </main>
      <Footer />
    </PublicGlass>
  );
}
