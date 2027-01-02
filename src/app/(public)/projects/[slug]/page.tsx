import { Recess } from '@/components/glass/Recess';
import { GlassAction } from '@/components/glass/PublicGlass';
import { notFound } from 'next/navigation';
import { siteOpenGraph } from '../../../openGraph';
import Link from 'next/link';
import { Metadata } from 'next';
import { connection } from 'next/server';
import { ArrowLeft, Globe, Code, Calendar, Tag, User } from 'lucide-react';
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
      title: 'Project Not Found',
      robots: { index: false },
      description: 'The requested project could not be found.',
    };
  }

  const desc = project.shortDescription || 'Project details and case study.';

  const path = `/projects/${encodeURIComponent(project.slug)}`;
  return {
    title: project.title,
    description: desc,
    alternates: { canonical: path },
    openGraph: {
      siteName: siteOpenGraph.siteName,
      url: path,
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

  const date = (value: Date) => value.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  const info = [
    ['Timeline', project.startDate && date(project.startDate) + ' – ' + (project.endDate ? date(project.endDate) : 'Present'), Calendar],
    ['Category', project.category?.name, Tag], ['Role', project.role, User],
  ] as const;
  const technologies = [...new Set(project.techStacks.map(t => t.techStack?.name).filter(Boolean))];
  const heading = 'text-xl sm:text-2xl font-semibold leading-tight';
  const badge = 'inline-flex items-center gap-2 rounded-xl border border-(--portfolio-edge) bg-(--portfolio-glass) text-(--portfolio-accent) px-3 py-1 text-[13px]';
  return (
    <div className="portfolio-detail portfolio-grid min-h-screen bg-(--portfolio-navy) text-white">
      <FloatingNavbar />
      <main className="mx-auto max-w-[1080px] px-5 pt-36 pb-24 wrap-anywhere">
        <Link href="/projects" className="portfolio-action rounded-[25px] text-sm">
          <ArrowLeft /> Back to Projects
        </Link>
        <h1 className={'mt-8 text-2xl sm:text-3xl font-semibold leading-tight'}>{project.title}</h1>
        <p className="mt-5 text-[15px] sm:text-base leading-relaxed">{project.shortDescription}</p>
        <div className="mt-6 flex flex-wrap gap-5">
          {([[project.demoUrl, Globe, 'Live Demo'], [project.githubUrl, Code, 'View Code']] as const).map(([url, Icon, label]) => {
            if (!url || !/^https?:\/\//i.test(url) || !URL.canParse(url)) return null;
            return <GlassAction key={label}><a href={url} target="_blank" rel="noopener noreferrer" className={`portfolio-action ${label === 'Live Demo' ? 'portfolio-primary' : ''}`}><Icon size={20} />{label}</a></GlassAction>;
          })}
        </div>
        <ProjectGalleryImages thumbnail={project.thumbnailUrl} images={project.images} projectTitle={project.title}>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <div className="space-y-10">
              {([['About This Project', project.fullDescription || project.shortDescription], ['System Architecture', project.architecture], ['Lessons Learned & Key Takeaways', project.lessonsLearned]] as const).map(([title, text]) => text && (
                <section key={title}><h2 className={heading}>{title}</h2><p className="mt-4 whitespace-pre-line text-[15px] sm:text-base leading-relaxed">{text}</p></section>
              ))}
            </div>
            <aside className="space-y-6">
              <Recess><section className="portfolio-card p-6">
                <h2 className="mb-4 text-base sm:text-lg font-semibold">Tech Stack</h2>
                <div className="flex flex-wrap gap-3">{technologies.length ? technologies.map(name => <span key={name} className={badge}>{name}</span>) : 'No tech stacks specified.'}</div>
              </section></Recess>
              {info.some(([, value]) => value) && <Recess><section className="portfolio-card p-6">
                <h2 className="mb-4 text-base sm:text-lg font-semibold">Project Information</h2>
                <dl className="space-y-3">{info.map(([label, value, Icon]) => value && <div key={label}><dt className="sr-only">{label}</dt><dd className={badge}><Icon size={16} className="shrink-0" />{value}</dd></div>)}</dl>
              </section></Recess>}
            </aside>
          </div>
        </ProjectGalleryImages>
      </main>
    </div>
  );
}
