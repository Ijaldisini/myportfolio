import { getProject } from '../queries/getProject';

export async function ProjectSection() {
  const projects = await getProject();

  return (
    <section className="py-24">
      <h2 className="text-4xl font-bold">Projects</h2>

      <div className="mt-8 grid gap-6">
        {projects.map((project) => (
          <article
            key={project.id}
            className="rounded-xl border border-white/10 p-6"
          >
            <h3 className="text-2xl font-semibold">{project.title}</h3>

            <p className="mt-3 text-slate-400">{project.shortDescription}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
