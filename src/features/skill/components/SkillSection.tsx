import { getSkill } from '../queries/getSkill';

export async function SkillSection() {
  const skills = await getSkill();

  return (
    <section className="py-24">
      <h2 className="text-4xl font-bold">Skills</h2>

      <div className="mt-8 flex flex-wrap gap-3">
        {skills.map((skill) => (
          <div
            key={skill.id}
            className="rounded-full border border-white/10 px-4 py-2"
          >
            {skill.name}
          </div>
        ))}
      </div>
    </section>
  );
}
