import { getAllProjects, getProjectCategories } from '@/features/project/queries/getAllProjects';
import { ProjectGallery } from '@/features/project/components/ProjectGallery';
import { FloatingNavbar } from '@/components/navigation/FloatingNavbar';
import { Metadata } from 'next';
import { connection } from 'next/server';
import { siteOpenGraph } from '../../openGraph';

export const dynamic = 'force-dynamic';

const description = 'Explore a comprehensive collection of production-ready applications, architectural showcases, and innovative software solutions.';

export const metadata: Metadata = {
  title: 'Project Gallery',
  alternates: { canonical: '/projects' },
  openGraph: { ...siteOpenGraph, title: 'Project Gallery', description, url: '/projects' },
  description,
};

export default async function ProjectsPage() {
  await connection();
  const [projects, categories] = await Promise.all([
    getAllProjects(),
    getProjectCategories(),
  ]);

  return (
    <main className="portfolio-listing min-h-screen">
      <FloatingNavbar />
      <div className="text-center">
        <h1>Project Gallery</h1>
        <p className="mt-3 font-medium text-(--portfolio-muted)">A collection of projects I’ve worked on</p>
      </div>
      <ProjectGallery initialProjects={projects} categories={categories} />
    </main>
  );
}
