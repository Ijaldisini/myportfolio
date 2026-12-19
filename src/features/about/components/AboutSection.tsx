import { getAbout } from '../queries/getAbout';

export async function AboutSection() {
  const about = await getAbout();

  if (!about) {
    return null;
  }

  return (
    <section className="py-24">
      <h2>{about.fullName}</h2>

      <h3>{about.headline}</h3>

      <p>{about.bio}</p>
    </section>
  );
}
