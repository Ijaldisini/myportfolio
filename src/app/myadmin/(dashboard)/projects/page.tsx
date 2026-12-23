'use client';

import Image from 'next/image';
import { useState, useEffect } from 'react';

interface Category {
  id: string;
  name: string;
}

interface TechStack {
  id: string;
  name: string;
}

interface ProjectTechStack {
  techStackId?: string;
  id?: string;
}

interface Project {
  id: string;
  title: string;
  slug: string;
  description?: string;
  content?: string;
  thumbnail?: string;
  githubUrl?: string;
  liveUrl?: string;
  categoryId?: string;
  category?: Category;
  isFeatured?: boolean;
  order?: number;
  techStacks?: ProjectTechStack[];
}

function readArrayPayload<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === 'object' && 'data' in payload) {
    const data = (payload as { data?: unknown }).data;
    if (Array.isArray(data)) return data as T[];
  }
  return [];
}

const fieldClassName =
  'mt-2 block w-full rounded-lg border border-white/10 bg-[#111C30] px-4 py-3 text-sm text-slate-100 shadow-sm outline-none transition placeholder:text-slate-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20 disabled:cursor-not-allowed disabled:opacity-60';

const labelClassName = 'block text-sm font-medium text-slate-200';
const sectionTitleClassName =
  'text-xs font-semibold uppercase tracking-[0.16em] text-violet-300';

export default function ProjectsAdminPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [techStacks, setTechStacks] = useState<TechStack[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    description: '',
    content: '',
    thumbnail: '',
    githubUrl: '',
    liveUrl: '',
    categoryId: '',
    featured: false,
    order: 0,
    techStackIds: [] as string[],
  });

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const fetchProjects = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/projects');
      if (!res.ok) {
        throw new Error('Failed to load projects');
      }
      const data = await res.json();
      if (Array.isArray(data)) {
        setProjects(data);
      } else if (data && typeof data === 'object' && Array.isArray((data as { data?: unknown[] }).data)) {
        setProjects((data as { data: Project[] }).data);
      } else if (data && typeof data === 'object' && (data as { success?: boolean }).success === false) {
        setError((data as { message?: string }).message || 'Failed to load projects');
      } else {
        setProjects([]);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    async function loadData() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch('/api/projects');
        if (!res.ok) {
          throw new Error('Failed to load projects');
        }
        const data = await res.json();
        if (!mounted) return;
        if (Array.isArray(data)) {
          setProjects(data);
        } else if (data && typeof data === 'object' && Array.isArray((data as { data?: unknown[] }).data)) {
          setProjects((data as { data: Project[] }).data);
        } else {
          setProjects([]);
        }
      } catch (err: unknown) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Failed to load projects');
      } finally {
        if (mounted) setLoading(false);
      }

      try {
        const catRes = await fetch('/api/project-categories');
        if (!catRes.ok) throw new Error('Failed to load project categories');
        const catData: unknown = await catRes.json();
        if (mounted) setCategories(readArrayPayload<Category>(catData));

        const techRes = await fetch('/api/tech-stacks');
        if (!techRes.ok) throw new Error('Failed to load technology stacks');
        const techData: unknown = await techRes.json();
        if (mounted) setTechStacks(readArrayPayload<TechStack>(techData));
      } catch {
        // ignore
      }
    }
    loadData();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsModalOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isModalOpen]);

  const handleOpenCreate = () => {
    setIsEditing(false);
    setCurrentId(null);
    setFormData({
      title: '',
      slug: '',
      description: '',
      content: '',
      thumbnail: '',
      githubUrl: '',
      liveUrl: '',
      categoryId: categories[0]?.id || '',
      featured: false,
      order: projects.length + 1,
      techStackIds: [],
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (project: Project) => {
    setIsEditing(true);
    setCurrentId(project.id);
    setFormData({
      title: project.title || '',
      slug: project.slug || '',
      description: project.description || '',
      content: project.content || '',
      thumbnail: project.thumbnail || '',
      githubUrl: project.githubUrl || '',
      liveUrl: project.liveUrl || '',
      categoryId: project.categoryId || categories[0]?.id || '',
      featured: project.isFeatured || false,
      order: project.order || 0,
      techStackIds: project.techStacks?.map((ts: ProjectTechStack) => ts.techStackId || ts.id || '') || [],
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    try {
      const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchProjects();
      } else {
        alert(data.message || 'Failed to delete project');
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Error deleting project');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');

    try {
      const url = isEditing ? `/api/projects/${currentId}` : '/api/projects';
      const method = isEditing ? 'PUT' : 'POST';

      const payload = {
        ...formData,
        order: Number(formData.order),
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        fetchProjects();
      } else {
        setFormError(data.message || JSON.stringify(data.error || 'Failed to save project'));
      }
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Error submitting form');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Projects Management</h1>
        <button
          onClick={handleOpenCreate}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
        >
          Add New Project
        </button>
      </div>

      {loading && <div className="text-gray-600 py-4">Loading projects...</div>}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-red-700 font-medium">Failed to load projects: {error}</p>
              <p className="text-xs text-red-500 mt-1">This may be due to a database connectivity or server error.</p>
            </div>
            <button
              onClick={fetchProjects}
              className="bg-red-600 text-white px-3 py-1.5 rounded text-sm hover:bg-red-700 shadow"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {!loading && !error && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Featured</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {projects.map((p: Project) => (
                <tr key={p.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    <div className="flex items-center">
                      {p.thumbnail && (
                        <div className="relative h-10 w-10 mr-3 flex-shrink-0">
                          <Image src={p.thumbnail} alt="" fill className="rounded object-cover" />
                        </div>
                      )}
                      <div>
                        <div>{p.title}</div>
                        <div className="text-xs text-gray-400">{p.slug}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{p.category?.name || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{p.isFeatured ? 'Yes' : 'No'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{p.order}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onClick={() => handleOpenEdit(p)} className="text-indigo-600 hover:text-indigo-900 mr-3">Edit</button>
                    <button onClick={() => handleDelete(p.id)} className="text-red-600 hover:text-red-900">Delete</button>
                  </td>
                </tr>
              ))}
              {projects.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-sm text-gray-500">No projects found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Project Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) setIsModalOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className="flex max-h-[88vh] min-h-0 w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0F172A] text-slate-100 shadow-2xl shadow-black/40"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 bg-[#0F172A] px-5 py-5 sm:px-8">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Project workspace</p>
                <h2 id="project-modal-title" className="mt-1 text-xl font-semibold tracking-tight text-white sm:text-2xl">
                  {isEditing ? 'Edit Project' : 'Create New Project'}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  {isEditing ? 'Update the information displayed on your portfolio.' : 'Add a new project to your portfolio.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => !saving && setIsModalOpen(false)}
                disabled={saving}
                aria-label="Close project form"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path strokeLinecap="round" d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </header>

            <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
              <div className="min-h-0 flex-1 space-y-7 overflow-y-auto px-5 py-6 sm:px-8">
                {formError && (
                  <div role="alert" className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                    {formError}
                  </div>
                )}

                <section className="space-y-4">
                  <div className="border-b border-white/10 pb-3">
                    <h3 className={sectionTitleClassName}>01 / Basic information</h3>
                    <p className="mt-1 text-sm text-slate-400">Identify and organize your project.</p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="md:col-span-2">
                      <label htmlFor="project-title" className={labelClassName}>Project title <span className="text-violet-300">*</span></label>
                      <input
                        id="project-title"
                        type="text"
                        required
                        value={formData.title}
                        onChange={(event) => {
                          const title = event.target.value;
                          const slug = title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                          setFormData((current) => ({ ...current, title, slug: isEditing ? current.slug : slug }));
                        }}
                        placeholder="e.g. My Portfolio Website"
                        className={fieldClassName}
                      />
                    </div>
                    <div>
                      <label htmlFor="project-slug" className={labelClassName}>Slug <span className="text-violet-300">*</span></label>
                      <input
                        id="project-slug"
                        type="text"
                        required
                        value={formData.slug}
                        onChange={(event) => setFormData((current) => ({ ...current, slug: event.target.value }))}
                        placeholder="my-portfolio-website"
                        className={fieldClassName}
                      />
                    </div>
                    <div>
                      <label htmlFor="project-category" className={labelClassName}>Category</label>
                      <select
                        id="project-category"
                        value={formData.categoryId}
                        onChange={(event) => setFormData((current) => ({ ...current, categoryId: event.target.value }))}
                        className={fieldClassName}
                      >
                        <option value="" className="bg-slate-900">Select category</option>
                        {categories.map((category) => (
                          <option key={category.id} value={category.id} className="bg-slate-900">{category.name}</option>
                        ))}
                      </select>
                      {categories.length === 0 && <p className="mt-2 text-xs text-amber-300">No categories available. Check the project categories endpoint.</p>}
                    </div>
                    <div>
                      <label htmlFor="project-order" className={labelClassName}>Display order</label>
                      <input
                        id="project-order"
                        type="number"
                        value={formData.order}
                        onChange={(event) => setFormData((current) => ({ ...current, order: Number.parseInt(event.target.value, 10) || 0 }))}
                        className={fieldClassName}
                      />
                    </div>
                  </div>
                </section>

                <section className="space-y-4">
                  <div className="border-b border-white/10 pb-3">
                    <h3 className={sectionTitleClassName}>02 / Project description</h3>
                    <p className="mt-1 text-sm text-slate-400">Explain what the project does and what you built.</p>
                  </div>
                  <div>
                    <label htmlFor="project-description" className={labelClassName}>Short description</label>
                    <textarea
                      id="project-description"
                      rows={3}
                      value={formData.description}
                      onChange={(event) => setFormData((current) => ({ ...current, description: event.target.value }))}
                      placeholder="A concise summary that appears on project cards..."
                      className={fieldClassName}
                    />
                  </div>
                  <div>
                    <label htmlFor="project-content" className={labelClassName}>Full content / details</label>
                    <textarea
                      id="project-content"
                      rows={6}
                      value={formData.content}
                      onChange={(event) => setFormData((current) => ({ ...current, content: event.target.value }))}
                      placeholder="Describe the project, its features, implementation, and outcomes..."
                      className={fieldClassName}
                    />
                  </div>
                </section>

                <section className="space-y-4">
                  <div className="border-b border-white/10 pb-3">
                    <h3 className={sectionTitleClassName}>03 / Project media</h3>
                    <p className="mt-1 text-sm text-slate-400">Set the thumbnail image used to represent this project.</p>
                  </div>
                  <div>
                    <label htmlFor="project-thumbnail" className={labelClassName}>Thumbnail image URL</label>
                    <input
                      id="project-thumbnail"
                      type="url"
                      value={formData.thumbnail}
                      onChange={(event) => setFormData((current) => ({ ...current, thumbnail: event.target.value }))}
                      placeholder="https://..."
                      className={fieldClassName}
                    />
                    <p className="mt-2 text-xs text-slate-500">Use a publicly accessible image URL, such as an image hosted in your Supabase Storage bucket.</p>
                  </div>
                </section>

                <section className="space-y-4">
                  <div className="border-b border-white/10 pb-3">
                    <h3 className={sectionTitleClassName}>04 / Technology stack</h3>
                    <p className="mt-1 text-sm text-slate-400">Select the technologies used to build this project.</p>
                  </div>
                  {techStacks.length > 0 ? (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {techStacks.map((tech) => {
                        const selected = formData.techStackIds.includes(tech.id);
                        return (
                          <label
                            key={tech.id}
                            className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-3 text-sm transition ${selected ? 'border-violet-400/50 bg-violet-400/10 text-violet-100' : 'border-white/10 bg-[#111C30] text-slate-300 hover:border-white/20 hover:bg-white/5'}`}
                          >
                            <input
                              type="checkbox"
                              checked={selected}
                              onChange={(event) => {
                                setFormData((current) => ({
                                  ...current,
                                  techStackIds: event.target.checked
                                    ? [...current.techStackIds, tech.id]
                                    : current.techStackIds.filter((id) => id !== tech.id),
                                }));
                              }}
                              className="h-4 w-4 rounded border-white/20 bg-slate-900 text-violet-400 focus:ring-violet-400 focus:ring-offset-slate-900"
                            />
                            <span>{tech.name}</span>
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-white/15 bg-[#111C30]/70 px-4 py-5 text-sm text-slate-400">
                      No technology options are available. Check the tech stacks endpoint or add technologies first.
                    </div>
                  )}
                  {formData.techStackIds.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {techStacks.filter((tech) => formData.techStackIds.includes(tech.id)).map((tech) => (
                        <span key={tech.id} className="rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-xs font-medium text-violet-200">
                          {tech.name}
                        </span>
                      ))}
                    </div>
                  )}
                </section>

                <section className="space-y-4">
                  <div className="border-b border-white/10 pb-3">
                    <h3 className={sectionTitleClassName}>05 / External links & publishing</h3>
                    <p className="mt-1 text-sm text-slate-400">Add project links and choose its portfolio visibility.</p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label htmlFor="project-github" className={labelClassName}>GitHub URL</label>
                      <input
                        id="project-github"
                        type="url"
                        value={formData.githubUrl}
                        onChange={(event) => setFormData((current) => ({ ...current, githubUrl: event.target.value }))}
                        placeholder="https://github.com/username/repository"
                        className={fieldClassName}
                      />
                    </div>
                    <div>
                      <label htmlFor="project-live" className={labelClassName}>Live demo URL</label>
                      <input
                        id="project-live"
                        type="url"
                        value={formData.liveUrl}
                        onChange={(event) => setFormData((current) => ({ ...current, liveUrl: event.target.value }))}
                        placeholder="https://your-project.com"
                        className={fieldClassName}
                      />
                    </div>
                  </div>
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#111C30] px-4 py-3">
                    <input
                      type="checkbox"
                      id="project-featured"
                      checked={formData.featured}
                      onChange={(event) => setFormData((current) => ({ ...current, featured: event.target.checked }))}
                      className="h-4 w-4 rounded border-white/20 bg-slate-900 text-violet-400 focus:ring-violet-400 focus:ring-offset-slate-900"
                    />
                    <span>
                      <span className="block text-sm font-medium text-slate-100">Featured project</span>
                      <span className="mt-0.5 block text-xs text-slate-400">Highlight this project on the portfolio homepage.</span>
                    </span>
                  </label>
                </section>
              </div>

              <footer className="flex shrink-0 flex-col-reverse gap-3 border-t border-white/10 bg-[#0F172A] px-5 py-4 sm:flex-row sm:justify-end sm:px-8">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={saving}
                  className="rounded-lg border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-violet-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Project'}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
