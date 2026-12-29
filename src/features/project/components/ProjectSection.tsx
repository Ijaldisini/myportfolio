import { GlassAction } from '@/components/glass/PublicGlass';
import { getProject } from '../queries/getProject';
import { GlassCard } from '@/components/cards';
import { ProjectCard } from './ProjectCard';
import { FolderGit2, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

export async function ProjectSection() {
  const projects = await getProject();

  return (
    <section id="projects" className="py-24 relative scroll-mt-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F8FAFC] tracking-tight">
            Current <span className="text-[#DCCEFF]">Projects</span>
          </h2>
          <p className="mt-4 text-[#B8C3D3] text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            A curated collection of production-ready applications, architectural showcases, and innovative software solutions.
          </p>
        </div>

        {/* Projects Grid / Empty State */}
        {!projects || projects.length === 0 ? (
          <GlassCard className="text-center py-16 max-w-xl mx-auto">
            <FolderGit2 className="w-12 h-12 text-[#DCCEFF] mx-auto mb-4 opacity-60" />
            <h3 className="text-xl font-bold text-[#F8FAFC] mb-2">No Projects Found</h3>
            <p className="text-[#B8C3D3]">Projects are currently being updated. Please check back soon!</p>
          </GlassCard>
        ) : (
          <div className="space-y-12">
            <div className="portfolio-card-grid">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>

            {/* View All Projects Button */}
            <div className="flex justify-center pt-4">
              <GlassAction><Link
                href="/projects"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-[rgba(220,206,255,0.08)] border border-[rgba(220,206,255,0.2)] text-[#DCCEFF] font-semibold hover:bg-[rgba(220,206,255,0.15)] hover:border-[rgba(220,206,255,0.4)] transition-all duration-300 shadow-[0_4px_20px_rgba(110,89,165,0.1)] group"
              >
                <span>View All Projects</span>
                <ArrowUpRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link></GlassAction>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
