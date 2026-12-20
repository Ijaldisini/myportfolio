import { getSkill } from '../queries/getSkill';
import { GlassCard } from '@/components/cards';
import { Code2, Cpu } from 'lucide-react';
import { SkillIcon } from './SkillIcon';

export async function SkillSection() {
  const skills = await getSkill();

  // Group skills by category name
  const categoriesMap: Record<string, typeof skills> = {};
  skills.forEach((skill) => {
    const catName = skill.category?.name || 'Technologies';
    if (!categoriesMap[catName]) {
      categoriesMap[catName] = [];
    }
    categoriesMap[catName].push(skill);
  });

  return (
    <section id="skills" className="py-24 relative scroll-mt-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#F8FAFC] tracking-tight">
            Skills & <span className="text-[#DCCEFF]">Technologies</span>
          </h2>
          <p className="mt-4 text-[#B8C3D3] text-base sm:text-lg max-w-2xl mx-auto">
            A comprehensive breakdown of the languages, frameworks, and tools I use to build robust applications.
          </p>
        </div>

        {(!skills || skills.length === 0) ? (
          <GlassCard className="text-center py-12 max-w-xl mx-auto">
            <p className="text-[#B8C3D3]">No skills recorded at the moment.</p>
          </GlassCard>
        ) : (
          <div className="space-y-12">
            {/* Category Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {Object.entries(categoriesMap).map(([categoryName, catSkills]) => (
                <GlassCard key={categoryName} className="p-6 sm:p-8 flex flex-col justify-between hover:border-[rgba(220,206,255,0.3)] transition-all duration-300">
                  <div>
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[rgba(203,213,225,0.1)]">
                      <div className="p-2.5 rounded-xl bg-[rgba(220,206,255,0.1)] text-[#DCCEFF] border border-[rgba(220,206,255,0.2)]">
                        <Code2 className="w-5 h-5" />
                      </div>
                      <h3 className="text-xl font-bold text-[#F8FAFC] tracking-wide">{categoryName}</h3>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {catSkills.map((skill) => (
                        <div
                          key={skill.id}
                          className="flex flex-col items-center justify-center p-3.5 rounded-xl bg-[rgba(255,255,255,0.03)] border border-[rgba(203,213,225,0.1)] hover:bg-[rgba(220,206,255,0.08)] hover:border-[rgba(220,206,255,0.25)] transition-all duration-200 group text-center gap-2"
                        >
                          <SkillIcon iconName={skill.iconName} skillName={skill.name} size={28} />
                          <span className="text-xs sm:text-sm font-medium text-[#E2E8F0] group-hover:text-[#DCCEFF] transition-colors truncate w-full" title={skill.name}>
                            {skill.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </GlassCard>
              ))}
            </div>

            {/* All Skills & Tech Row */}
            <div className="mt-12">
              <GlassCard className="p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[rgba(203,213,225,0.1)]">
                  <div className="p-2.5 rounded-xl bg-[rgba(220,206,255,0.1)] text-[#DCCEFF] border border-[rgba(220,206,255,0.2)]">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-bold text-[#F8FAFC] tracking-wide">All Skills & Technologies</h3>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {skills.map((skill) => (
                    <span
                      key={`all-${skill.id}`}
                      className="px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium bg-[rgba(255,255,255,0.04)] border border-[rgba(203,213,225,0.15)] text-[#E2E8F0] hover:text-[#DCCEFF] hover:border-[rgba(220,206,255,0.3)] transition-all duration-200 flex items-center gap-2"
                    >
                      <SkillIcon iconName={skill.iconName} skillName={skill.name} size={16} />
                      {skill.name}
                    </span>
                  ))}
                </div>
              </GlassCard>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
