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
import { getAbout } from '@/features/about/queries/getAbout';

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
  const aboutData = await getAbout();

  return (
    <div className="relative min-h-screen bg-[#091A2F] text-[#F8FAFC]">
      <FloatingNavbar />
      <div id="home">
        <HeroSection initialData={heroData} />
      </div>
      <div id="about">
        <AboutSection />
      </div>
      <div id="experience">
        <ExperienceSection />
      </div>
      <div id="skills">
        <SkillSection />
      </div>
      <div id="projects">
        <ProjectSection />
      </div>
      <div id="certificates">
        <CertificateSection />
      </div>
      <div id="contact">
        <ContactSection contactInfo={contactInfo} />
      </div>
      <Footer />
    </div>
  );
}
