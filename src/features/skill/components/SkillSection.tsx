import { Recess } from '@/components/glass/Recess';
import { getSkill } from '../queries/getSkill';
import { SkillIcon } from './SkillIcon';
import { SkillMarquee } from './SkillMarquee';

export async function SkillSection() {
  const skills = await getSkill();
  const categories = new Map<string, typeof skills>();
  for (const skill of skills) {
    const name = skill.category?.name || 'Technologies';
    const group = categories.get(name);
    if (group) group.push(skill);
    else categories.set(name, [skill]);
  }

  const tile = (skill: (typeof skills)[number]) => (
    <li key={skill.id} className="portfolio-skill-tile">
      <SkillIcon iconName={skill.iconName} skillName={skill.name} />
      <span>{skill.name}</span>
    </li>
  );

  return (
    <section id="skills">
      <div>
        <h2 data-reveal="up" className="mb-6 text-center sm:mb-10">Skills &amp; Tech</h2>
        {skills.length === 0 ? (
          <p className="portfolio-card mx-auto max-w-xl p-8 text-center">No skills recorded at the moment.</p>
        ) : (
          <>
            <div data-reveal-grid className="portfolio-card-grid">
              {Array.from(categories, ([name, group]) => (
                <Recess key={name}><article className="portfolio-card portfolio-skill-card">
                  <h3 className="mb-3">{name}</h3>
                  <ul>{group.map(tile)}</ul>
                </article></Recess>
              ))}
            </div>
            <h3 className="mb-3 mt-7 text-center skill-subtitle sm:mt-10">All Skills &amp; Tech</h3>
            <SkillMarquee>{skills.map(tile)}</SkillMarquee>
          </>
        )}
      </div>
    </section>
  );
}
