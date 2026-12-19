import { getHero } from '../queries/getHero';

import { Button, Container, Section } from '@/components/ui';

export async function HeroSection() {
  const hero = await getHero();

  if (!hero) return null;

  return (
    <Section>
      <Container>
        <div className="grid items-center gap-16 lg:grid-cols-2">
          <div>
            <h1 className="mt-4 text-6xl font-black leading-tight">
              {hero.title}
            </h1>

            <p className="mt-6 text-2xl text-slate-300">{hero.subtitle}</p>

            <p className="mt-8 max-w-xl text-slate-400">{hero.description}</p>

            <div className="mt-10 flex gap-4">
              <Button variant="primary">Contact Me</Button>

              <Button variant="secondary">Download CV</Button>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="flex h-96 w-96 items-center justify-center rounded-full border border-white/10">
              Profile Image
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
