import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Metadata } from 'next';
import { connection } from 'next/server';
import { ArrowLeft, ExternalLink, GitBranch, Calendar, Tag, Layers } from 'lucide-react';
import { FloatingNavbar } from '@/components/navigation/FloatingNavbar';
import { getProjectBySlug } from '@/features/project/queries/getProjectBySlug';
import { ProjectGalleryImages } from '@/features/project/components/ProjectGalleryImages';

interface ProjectDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: ProjectDetailPageProps): Promise<Metadata> {
  await connection();
  const resolvedParams = await params;
  const project = await getProjectBySlug(resolvedParams.slug);

  if (!project) {
    return {
      title: 'Project Not Found | Portfolio',
      description: 'The requested project could not be found.',
    };
  }

  const desc = project.shortDescription || 'Project details and case study.';

  return {
    title: `${project.title} | Project Details`,
    description: desc,
    openGraph: {
      title: project.title,
      description: desc,
      images: project.thumbnailUrl ? [project.thumbnailUrl] : [],
    },
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  await connection();
  const resolvedParams = await params;
  const project = await getProjectBySlug(resolvedParams.slug);

  if (!project) {
    notFound();
  }

  // Combine thumbnailUrl and gallery images if thumbnail is valid and not already in images
  const allImages = [
    ...(project.thumbnailUrl ? [{ id: 'thumb', imageUrl: project.thumbnailUrl, displayOrder: 0 }] : []),
    ...(project.images || []),
  ];

  return (
    <div className="min-h-screen bg-[#090D16] text-[#F8FAFC] selection:bg-[#DCCEFF]/30 selection:text-white relative overflow-hidden">
      {/* Subtle background glow & grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.05)_1px,transparent_1px)] bg-[size:100px_100px] pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-b from-[#2E2867]/20 via-[#1E1B4B]/10 to-transparent blur-[120px] pointer-events-none" />

      {/* Floating Navigation */}
      <FloatingNavbar />

      <main className="relative z-10 pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Back Button */}
        <div className="mb-8">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[rgba(220,206,255,0.06)] border border-[rgba(220,206,255,0.15)] text-[#DCCEFF] text-sm font-medium hover:bg-[rgba(220,206,255,0.12)] hover:border-[rgba(220,206,255,0.3)] transition-all group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            <span>Back to Projects</span>
          </Link>
        </div>

        {/* Project Header Info */}
        <div className="space-y-4 mb-10">
          <div className="flex flex-wrap items-center gap-3">
            {project.category && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[rgba(220,206,255,0.1)] border border-[rgba(220,206,255,0.2)] text-[#DCCEFF]">
                <Tag className="w-3.5 h-3.5" />
                {project.category.name}
              </span>
            )}
            {project.status && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[rgba(110,89,165,0.15)] border border-[rgba(110,89,165,0.3)] text-[#DCCEFF] capitalize">
                {project.status}
              </span>
            )}
            {project.startDate && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-[rgba(148,163,184,0.08)] border border-[rgba(148,163,184,0.15)] text-[#B8C3D3]">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(project.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                {project.endDate ? ` - ${new Date(project.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}` : ' - Present'}
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white">
            {project.title}
          </h1>

          <p className="text-lg sm:text-xl text-[#B8C3D3] max-w-3xl leading-relaxed">
            {project.shortDescription}
          </p>

          {/* Action Links (GitHub & Live Demo) */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#6E59A5] to-[#8C75CD] text-white font-semibold text-sm shadow-[0_10px_30px_rgba(110,89,165,0.3)] hover:opacity-95 transition-all hover:scale-[1.02]"
              >
                <span>Live Preview</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[rgba(220,206,255,0.06)] border border-[rgba(220,206,255,0.2)] text-[#DCCEFF] font-semibold text-sm hover:bg-[rgba(220,206,255,0.12)] transition-all"
              >
                <GitBranch className="w-4 h-4" />
                <span>Source Code</span>
              </a>
            )}
          </div>
        </div>

        {/* Hero & Gallery Showcase */}
        <div className="mb-16">
          <ProjectGalleryImages
            images={allImages}
            projectTitle={project.title}
          />
        </div>

        {/* Main Content & Sidebar Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left Column: Description & Details */}
          <div className="lg:col-span-2 space-y-10">
            <div className="p-8 rounded-2xl bg-[rgba(15,23,42,0.6)] border border-[rgba(220,206,255,0.1)] backdrop-blur-xl space-y-6">
              <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
                <Layers className="w-6 h-6 text-[#DCCEFF]" />
                Project Overview
              </h2>
              <div className="prose prose-invert max-w-none text-[#B8C3D3] leading-relaxed whitespace-pre-line text-base">
                {project.fullDescription || project.shortDescription}
              </div>
            </div>

            {project.architecture && (
              <div className="p-8 rounded-2xl bg-[rgba(15,23,42,0.6)] border border-[rgba(220,206,255,0.1)] backdrop-blur-xl space-y-4">
                <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
                  <GitBranch className="w-6 h-6 text-[#DCCEFF]" />
                  System Architecture
                </h2>
                <div className="prose prose-invert max-w-none text-[#B8C3D3] leading-relaxed whitespace-pre-line text-base">
                  {project.architecture}
                </div>
              </div>
            )}

            {project.lessonsLearned && (
              <div className="p-8 rounded-2xl bg-[rgba(15,23,42,0.6)] border border-[rgba(220,206,255,0.1)] backdrop-blur-xl space-y-4">
                <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
                  <Tag className="w-6 h-6 text-[#DCCEFF]" />
                  Lessons Learned & Key Takeaways
                </h2>
                <div className="prose prose-invert max-w-none text-[#B8C3D3] leading-relaxed whitespace-pre-line text-base">
                  {project.lessonsLearned}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Tech Stack & Metadata Sidebar */}
          <div className="space-y-8">
            {/* Tech Stacks */}
            <div className="p-6 rounded-2xl bg-[rgba(15,23,42,0.6)] border border-[rgba(220,206,255,0.1)] backdrop-blur-xl space-y-4">
              <h3 className="text-lg font-bold text-white tracking-tight">Technologies Used</h3>
              {project.techStacks && project.techStacks.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {project.techStacks.map((ts, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 rounded-lg bg-[rgba(220,206,255,0.06)] border border-[rgba(220,206,255,0.15)] text-[#DCCEFF] text-xs font-semibold"
                    >
                      {ts.techStack?.name || 'Technology'}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#B8C3D3]">No tech stacks specified.</p>
              )}
            </div>

            {/* Quick Info */}
            <div className="p-6 rounded-2xl bg-[rgba(15,23,42,0.6)] border border-[rgba(220,206,255,0.1)] backdrop-blur-xl space-y-4">
              <h3 className="text-lg font-bold text-white tracking-tight">Project Info</h3>
              <div className="space-y-3 text-sm">
                {project.role && (
                  <div className="flex justify-between py-2 border-b border-[rgba(220,206,255,0.06)]">
                    <span className="text-[#B8C3D3]">Role</span>
                    <span className="font-semibold text-white">{project.role}</span>
                  </div>
                )}
                <div className="flex justify-between py-2 border-b border-[rgba(220,206,255,0.06)]">
                  <span className="text-[#B8C3D3]">Category</span>
                  <span className="font-semibold text-white">{project.category?.name || 'General'}</span>
                </div>
                {project.status && (
                  <div className="flex justify-between py-2 border-b border-[rgba(220,206,255,0.06)]">
                    <span className="text-[#B8C3D3]">Status</span>
                    <span className="font-semibold text-white capitalize">{project.status}</span>
                  </div>
                )}
                <div className="flex justify-between py-2 border-b border-[rgba(220,206,255,0.06)]">
                  <span className="text-[#B8C3D3]">Slug</span>
                  <span className="font-mono text-[#DCCEFF]">{project.slug}</span>
                </div>
                {project.startDate && (
                  <div className="flex justify-between py-2 border-b border-[rgba(220,206,255,0.06)]">
                    <span className="text-[#B8C3D3]">Timeline</span>
                    <span className="font-medium text-white">
                      {new Date(project.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                      {project.endDate ? ` - ${new Date(project.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}` : ' - Present'}
                    </span>
                  </div>
                )}
                {project.createdAt && (
                  <div className="flex justify-between py-2">
                    <span className="text-[#B8C3D3]">Created</span>
                    <span className="font-medium text-white">
                      {new Date(project.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
