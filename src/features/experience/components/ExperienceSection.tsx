import { getExperience } from '../queries/getExperience';

export async function ExperienceSection() {
  const experiences = await getExperience();

  return (
    <section className="py-24">
      <h2 className="text-4xl font-bold">Experience</h2>

      <div className="mt-8 space-y-6">
        {experiences.map((experience) => (
          <div key={experience.id}>
            <h3 className="text-xl font-semibold">{experience.title}</h3>

            <p className="text-slate-400">{experience.company}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
