import { Recess } from '@/components/glass/Recess';
import Image from 'next/image';
import { getAbout } from '../queries/getAbout';

export async function AboutSection() {
  const about = await getAbout();

  if (!about) return <section id="about" aria-label="About Me" />;

  return (
    <section id="about" className="scroll-mt-28">
      <div>
        <h2 data-reveal="up" className="mb-10 text-center sm:mb-14">About Me</h2>
        <div className="portfolio-about-layout">
          <div data-reveal="left" className="min-w-0">
            {about.fullName && <h3 className="text-[clamp(24px,2.8vw,40px)] font-bold text-(--portfolio-accent)">{about.fullName}</h3>}
            {about.headline && <p className="mt-1 text-[clamp(18px,1.7vw,25px)] font-medium text-(--portfolio-accent)">{about.headline}</p>}
            <p className="portfolio-about-bio mt-6">{about.bio}</p>
          </div>
          <Recess className="portfolio-about-portrait" reveal="right">
            <div className="grid place-items-center">
              {about.profileImageUrl ? (
                <Image src={about.profileImageUrl} alt={about.fullName || 'Profile portrait'} fill className="object-cover" sizes="(max-width: 560px) 90vw, 368px" />
              ) : <span className="text-sm text-(--portfolio-muted)">No portrait available</span>}
            </div>
            <span className="portfolio-availability">Available for opportunities</span>
          </Recess>
        </div>
      </div>
    </section>
  );
}
