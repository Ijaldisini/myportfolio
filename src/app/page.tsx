import { HeroSection } from '@/features/hero/components/HeroSection';
import { AboutSection } from '@/features/about/components/AboutSection';
import { ExperienceSection } from '@/features/experience/components/ExperienceSection';
import { ProjectSection } from '@/features/project/components/ProjectSection';
import { CertificateSection } from '@/features/certificate/components/CertificateSection';
import { SkillSection } from '@/features/skill/components/SkillSection';
import { ContactSection } from '@/features/contact/components/ContactSection';

export default function HomePage() {
  return (
    <>
      <HeroSection />

      <AboutSection />

      <ExperienceSection />

      <ProjectSection />

      <CertificateSection />

      <SkillSection />

      <ContactSection />
    </>
  );
}
