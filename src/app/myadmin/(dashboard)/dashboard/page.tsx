'use client';

import Link from 'next/link';
import { Folder, Briefcase, Award, Code, type LucideIcon } from 'lucide-react';
import { useDashboard } from '@/hooks/useDashboard';

export default function DashboardPage() {
  const { data, loading, error, refetch } = useDashboard();

  if (loading) {
    return (
      <div role="status" className="rounded-2xl border border-white/10 bg-[#0F172A] p-8 text-sm text-slate-400">
        Loading dashboard summary...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div
        role="alert"
        className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-400/20 bg-red-500/10 p-6 text-sm text-red-200"
      >
        <div>
          <p className="font-semibold text-red-100">Failed to load dashboard data</p>
          <p className="mt-1 text-red-200/80">{error || 'Unable to retrieve dashboard statistics.'}</p>
        </div>
        <button
          type="button"
          onClick={() => void refetch()}
          className="rounded-lg border border-white/10 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/15"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-400">Portfolio overview</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard icon={Folder} title="Projects" value={data.stats.totalProjects} href="/myadmin/projects" />
        <DashboardCard icon={Briefcase} title="Experience" value={data.stats.totalExperiences} href="/myadmin/experience" />
        <DashboardCard icon={Award} title="Certificates" value={data.stats.totalCertificates} href="/myadmin/certificates" />
        <DashboardCard icon={Code} title="Skills" value={data.stats.totalSkills} href="/myadmin/skills" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="cms-panel p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-white">Recent Projects</h2>
            <Link href="/myadmin/projects" className="text-xs font-semibold text-violet-300 hover:text-violet-200">
              Manage all
            </Link>
          </div>

          <div className="space-y-3">
            {data.recentProjects.length === 0 ? (
              <p className="text-sm text-slate-400">No projects yet.</p>
            ) : (
              data.recentProjects.map((project) => (
                <div key={project.id} className="border-t border-white/10 py-3">
                  <p className="text-sm font-medium text-slate-100">{project.title}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="cms-panel p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-white">Recent Experiences</h2>
            <Link href="/myadmin/experience" className="text-xs font-semibold text-violet-300 hover:text-violet-200">
              Manage all
            </Link>
          </div>

          <div className="space-y-3">
            {data.recentExperiences.length === 0 ? (
              <p className="text-sm text-slate-400">No experiences yet.</p>
            ) : (
              data.recentExperiences.map((experience) => (
                <div key={experience.id} className="border-t border-white/10 py-3">
                  <p className="text-sm font-medium text-slate-100">{experience.title}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{experience.company}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

type DashboardCardProps = {
  icon: LucideIcon;
  title: string;
  value: number;
  href: string;
};

function DashboardCard({ icon: Icon, title, value, href }: DashboardCardProps) {
  return (
    <Link
      href={href}
      className="block cms-panel p-5 transition hover:border-violet-400/40 hover:bg-[#111C30]"
    >
      <p className="flex items-center justify-between text-sm font-medium text-slate-400">{title}<Icon size={20} aria-hidden className="text-[var(--portfolio-accent)]" /></p>
      <h2 className="mt-2 text-4xl font-bold text-white">{value}</h2>
    </Link>
  );
}
