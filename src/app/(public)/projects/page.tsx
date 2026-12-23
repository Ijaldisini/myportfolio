import { getAllProjects, getProjectCategories } from '@/features/project/queries/getAllProjects';
import { ProjectGallery } from '@/features/project/components/ProjectGallery';
import { FloatingNavbar } from '@/components/navigation/FloatingNavbar';
import { Metadata } from 'next';
import { connection } from 'next/server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Project Gallery | MyPortfolio',
  description: 'Explore a comprehensive collection of production-ready applications, architectural showcases, and innovative software solutions.',
};

export default async function ProjectsPage() {
  await connection();
  const [projects, categories] = await Promise.all([
    getAllProjects(),
    getProjectCategories(),
  ]);

  return (
    <main className="min-h-screen pt-32 pb-24 relative overflow-hidden bg-[#0B0F17]">
      <FloatingNavbar />
      {/* Subtle Square Grid Background */}
      <div 
        className="absolute inset-0 pointer-events-none z-0" 
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(148, 163, 184, 0.08) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(148, 163, 184, 0.08) 1px, transparent 1px)
          `,
          backgroundSize: '120px 120px',
        }}
      />

      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#6E59A5]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-3/4 right-10 w-[400px] h-[400px] bg-[#DCCEFF]/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Page Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[#F8FAFC] tracking-tight">
            Project <span className="text-[#DCCEFF]">Gallery</span>
          </h1>
          <p className="mt-4 text-[#B8C3D3] text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed">
            Explore my complete portfolio of web applications, system architectures, and technical projects. Filter by category to discover specific works.
          </p>
        </div>

        {/* Project Gallery Interactive Component */}
        <ProjectGallery initialProjects={projects} categories={categories} />
      </div>
    </main>
  );
}
