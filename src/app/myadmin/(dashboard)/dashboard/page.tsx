'use client';

import { useDashboard } from '@/hooks/useDashboard';

export default function DashboardPage() {
  const { data, loading } = useDashboard();

  if (loading || !data) {
    return <p>Loading...</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-slate-400">Welcome back, Admin.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <DashboardCard title="Projects" value={data.stats.totalProjects} />

        <DashboardCard
          title="Experience"
          value={data.stats.totalExperiences}
        />

        <DashboardCard
          title="Certificates"
          value={data.stats.totalCertificates}
        />

        <DashboardCard
          title="Tech Stacks"
          value={data.stats.totalSkills}
        />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-slate-900 p-6">
          <h2 className="mb-4 text-lg font-semibold">Recent Projects</h2>

          <div className="space-y-3">
            {data.recentProjects.length === 0 ? (
              <p className="text-slate-400">No projects yet.</p>
            ) : (
              data.recentProjects.map((project) => (
                <div key={project.id}>
                  <p className="font-medium">{project.title}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900 p-6">
          <h2 className="mb-4 text-lg font-semibold">Recent Experiences</h2>

          <div className="space-y-3">
            {data.recentExperiences.length === 0 ? (
              <p className="text-slate-400">No experiences yet.</p>
            ) : (
              data.recentExperiences.map((experience) => (
                <div key={experience.id}>
                  <p className="font-medium">{experience.title}</p>

                  <p className="text-sm text-slate-400">{experience.company}</p>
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
  title: string;
  value: number;
};

function DashboardCard({ title, value }: DashboardCardProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900 p-6">
      <p className="text-sm text-slate-400">{title}</p>

      <h2 className="mt-2 text-4xl font-bold">{value}</h2>
    </div>
  );
}
