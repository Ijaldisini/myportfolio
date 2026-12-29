'use client';

import { Screenshots, type Shot } from '@/components/forms/Screenshots';
import { UPLOAD_FILE_MAX_BYTES } from '@/lib/upload-limits';
import { isImageUploadData, readUploadResponse } from '@/lib/upload-response';
import Image from 'next/image';
import { useState, useEffect, useRef, useCallback } from 'react';

interface Category {
  id: string;
  name: string;
}

interface TechStack {
  id: string;
  name: string;
}

interface ProjectImage {
  id: string;
  imageUrl: string;
  caption?: string | null;
  displayOrder: number;
}

interface ProjectTechStack {
  techStackId: string;
  id?: string;
}

interface Project {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  thumbnailUrl: string;
  githubUrl?: string | null;
  demoUrl?: string | null;
  categoryId: string;
  category?: Category;
  architecture?: string;
  role?: string;
  status?: string;
  lessonsLearned?: string;
  startDate?: string | null;
  endDate?: string | null;
  isFeatured?: boolean;
  displayOrder?: number;
  techStacks?: ProjectTechStack[];
  images?: ProjectImage[];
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

const slugify = (value: string): string =>
  value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const toDateInputValue = (value?: string | null): string => {
  if (!value) return '';
  const match = value.match(/^\d{4}-\d{2}-\d{2}/);
  return match?.[0] ?? '';
};

const SUPPORTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const projectFieldLabels: Record<string, string> = {
  categoryId: 'Kategori',
  title: 'Judul project',
  slug: 'Slug',
  shortDescription: 'Deskripsi singkat',
  fullDescription: 'Deskripsi lengkap',
  thumbnailUrl: 'Thumbnail',
  githubUrl: 'GitHub URL',
  demoUrl: 'Demo URL',
  architecture: 'Arsitektur project',
  role: 'Peran',
  status: 'Status',
  lessonsLearned: 'Lessons learned',
  startDate: 'Tanggal mulai',
  displayOrder: 'Urutan tampilan',
};

const getProjectFieldError = (field: string, value: string): string | undefined => {
  const trimmedValue = value.trim();
  const minLengths: Record<string, number> = {
    title: 3,
    slug: 3,
    shortDescription: 10,
    fullDescription: 20,
    architecture: 3,
    role: 3,
    lessonsLearned: 10,
  };
  const minimum = minLengths[field];
  if (minimum && trimmedValue.length < minimum) {
    const messages: Record<string, string> = {
      shortDescription: 'Deskripsi singkat minimal 10 karakter.',
      fullDescription: 'Deskripsi lengkap minimal 20 karakter.',
      architecture: 'Arsitektur project minimal 3 karakter.',
      role: 'Peran minimal 3 karakter.',
      lessonsLearned: 'Pengalaman yang didapat minimal 10 karakter.',
    };
    return messages[field] ?? `${projectFieldLabels[field] ?? field} minimal ${minimum} karakter.`;
  }
  if (field === 'shortDescription' && trimmedValue.length > 255) {
    return 'Deskripsi singkat maksimal 255 karakter.';
  }
  if (field === 'categoryId' && !trimmedValue) return 'Pilih kategori project.';
  if (field === 'thumbnailUrl' && !trimmedValue) return 'Thumbnail project wajib dipilih.';
  if (field === 'startDate' && !trimmedValue) return 'Tanggal mulai wajib diisi.';
  if ((field === 'githubUrl' || field === 'demoUrl') && trimmedValue) {
    try {
      new URL(trimmedValue);
    } catch {
      return `${projectFieldLabels[field]} harus berupa URL yang valid.`;
    }
  }
  return undefined;
};

const isSafeThumbnailUrl = (value?: string | null): value is string => {
  if (!value?.trim()) return false;

  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname !== 'example.com' && url.hostname.endsWith('.supabase.co') && url.pathname.startsWith('/storage/v1/object/public/portfolio/');
  } catch {
    return false;
  }
};

export default function ProjectsAdminPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [techStacks, setTechStacks] = useState<TechStack[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    shortDescription: '',
    fullDescription: '',
    thumbnailUrl: '',
    githubUrl: '',
    demoUrl: '',
    categoryId: '',
    architecture: '',
    role: '',
    status: 'COMPLETED',
    lessonsLearned: '',
    startDate: '',
    endDate: '',
    isFeatured: false,
    displayOrder: 0,
    techStackIds: [] as string[],
  });

  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const thumbnailPreviewRef = useRef<string | null>(null);
  const [shots, setShots] = useState<Shot[]>([]);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const fieldRefs = useRef<Record<string, HTMLElement | null>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  const revokePreview = useCallback(() => {
    const currentPreview = thumbnailPreviewRef.current;
    if (currentPreview) URL.revokeObjectURL(currentPreview);
    thumbnailPreviewRef.current = null;
    setThumbnailPreview(null);
  }, []);

  const clearThumbnailSelection = useCallback(() => {
    setThumbnailFile(null);
    revokePreview();
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [revokePreview]);

  useEffect(() => {
    return () => {
      if (thumbnailPreviewRef.current) URL.revokeObjectURL(thumbnailPreviewRef.current);
    };
  }, []);

  const fetchProjects = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/projects');
      if (!res.ok) {
        throw new Error('Failed to load projects');
      }
      const data = await res.json();
      if (!mountedRef.current) return;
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

  const mountedRef = useRef(true);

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

  const closeProjectModal = useCallback(() => {
    if (saving) return;
    clearThumbnailSelection();
    setIsModalOpen(false);
  }, [clearThumbnailSelection, saving]);

  useEffect(() => {
    if (!isModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeProjectModal();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [closeProjectModal, isModalOpen]);

  const handleOpenCreate = () => {
    clearThumbnailSelection();
    setShots([]);
    setIsEditing(false);
    setCurrentId(null);
    setFormData({
      title: '',
      slug: '',
      shortDescription: '',
      fullDescription: '',
      thumbnailUrl: '',
      githubUrl: '',
      demoUrl: '',
      categoryId: categories[0]?.id || '',
      architecture: '',
      role: '',
      status: 'COMPLETED',
      lessonsLearned: '',
      startDate: '',
      endDate: '',
      isFeatured: false,
      displayOrder: projects.length + 1,
      techStackIds: [],
    });
    setFormError('');
    setFieldErrors({});
    setIsModalOpen(true);
  };

  const handleOpenEdit = (project: Project) => {
    clearThumbnailSelection();
    setShots((project.images ?? []).map(image => ({...image, key: image.id})));
    setIsEditing(true);
    setCurrentId(project.id);
    setFormData({
      title: project.title || '',
      slug: project.slug || '',
      shortDescription: project.shortDescription || '',
      fullDescription: project.fullDescription || '',
      thumbnailUrl: project.thumbnailUrl || '',
      githubUrl: project.githubUrl || '',
      demoUrl: project.demoUrl || '',
      categoryId: project.categoryId || categories[0]?.id || '',
      architecture: project.architecture || '',
      role: project.role || '',
      status: project.status || 'COMPLETED',
      lessonsLearned: project.lessonsLearned || '',
      startDate: toDateInputValue(project.startDate),
      endDate: toDateInputValue(project.endDate),
      isFeatured: project.isFeatured || false,
      displayOrder: project.displayOrder ?? 0,
      techStackIds: project.techStacks?.map((ts: ProjectTechStack) => ts.techStackId || ts.id || '') || [],
    });
    setFormError('');
    setFieldErrors({});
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

  const setFormField = (field: keyof typeof formData, value: string | number | boolean) => {
    setFormData((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const focusFirstFieldError = (errors: Record<string, string>) => {
    const firstField = Object.keys(errors)[0];
    if (!firstField) return;
    requestAnimationFrame(() => {
      fieldRefs.current[firstField]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      fieldRefs.current[firstField]?.focus();
    });
  };

  const validateForm = () => {
    const nextErrors: Record<string, string> = {};
    const fieldsToValidate: Array<keyof typeof formData> = [
      'categoryId', 'title', 'slug', 'shortDescription', 'fullDescription',
      'thumbnailUrl', 'githubUrl', 'demoUrl', 'architecture', 'role',
      'lessonsLearned', 'startDate',
    ];

    for (const field of fieldsToValidate) {
      if (field === 'thumbnailUrl' && thumbnailFile) continue;
      const value = formData[field];
      if (typeof value !== 'string') continue;
      const message = getProjectFieldError(field, value);
      if (message) nextErrors[field] = message;
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) focusFirstFieldError(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const applyApiFieldErrors = (issues: unknown) => {
    if (!Array.isArray(issues)) return false;
    const nextErrors: Record<string, string> = {};
    for (const issue of issues) {
      if (!issue || typeof issue !== 'object') continue;
      const path = 'path' in issue && Array.isArray(issue.path) ? issue.path : [];
      const field = path[0];
      if (typeof field !== 'string' || typeof nextErrors[field] === 'string') continue;
      const value = 'message' in issue && typeof issue.message === 'string' ? issue.message : 'Nilai field tidak valid.';
      const currentValue = formData[field as keyof typeof formData];
      const localMessage = typeof currentValue === 'string' ? getProjectFieldError(field, currentValue) : undefined;
      nextErrors[field] = localMessage ?? `${projectFieldLabels[field] ?? 'Field'}: ${value}`;
    }
    setFieldErrors(nextErrors);
    focusFirstFieldError(nextErrors);
    return Object.keys(nextErrors).length > 0;
  };

  const renderFieldError = (field: string) =>
    fieldErrors[field] ? <p id={`${field}-error`} role="alert" className="mt-1.5 text-xs text-red-300">{fieldErrors[field]}</p> : null;

  const handleThumbnailChange = (file: File | null) => {
    if (!file) return;
    if (!SUPPORTED_IMAGE_TYPES.includes(file.type)) {
      setFormError('Choose a JPG, PNG, or WEBP image.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (file.size > UPLOAD_FILE_MAX_BYTES) {
      setFormError('Image must be 4 MiB or smaller.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    revokePreview();
    const preview = URL.createObjectURL(file);
    thumbnailPreviewRef.current = preview;
    setThumbnailFile(file);
    setThumbnailPreview(preview);
    setFormError('');
  };

  const handleRemoveThumbnail = () => {
    clearThumbnailSelection();
    setFormData((current) => ({ ...current, thumbnailUrl: '' }));
    setFormError('Thumbnail removed. Choose a replacement before saving.');
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    handleThumbnailChange(file);
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || uploadingThumbnail) return;
    if (shots.some(s => !s.imageUrl)) { setFormError('Finish uploads or remove failed screenshots before saving.'); return; }
    if (!validateForm()) return;
    setSaving(true);
    setFormError('');

    try {
      const url = isEditing ? `/api/projects/${currentId}` : '/api/projects';
      const method = isEditing ? 'PUT' : 'POST';

      let thumbnailUrl = formData.thumbnailUrl;

      if (thumbnailFile) {
        setUploadingThumbnail(true);
        const uploadFormData = new FormData();
        uploadFormData.append('file', thumbnailFile);
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: uploadFormData,
        });

        const uploadData = await readUploadResponse(uploadRes, isImageUploadData, 'Failed to upload thumbnail.');
        thumbnailUrl = uploadData.data;
        setFormData(current => ({...current, thumbnailUrl}));
        clearThumbnailSelection();
      }

      if (!thumbnailUrl) {
        throw new Error('A thumbnail image is required. Choose an image before saving.');
      }

      const payload = {
        ...formData,
        images: shots.map(({id, imageUrl, caption}) => ({id, imageUrl, caption})),
        thumbnailUrl,
        githubUrl: formData.githubUrl.trim() || null,
        demoUrl: formData.demoUrl.trim() || null,
        startDate: toDateInputValue(formData.startDate),
        endDate: toDateInputValue(formData.endDate) || null,
        displayOrder: Number(formData.displayOrder),
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data: unknown = await res.json();
      if (data && typeof data === 'object' && 'success' in data && data.success === true) {
        clearThumbnailSelection();
        setIsModalOpen(false);
        fetchProjects();
      } else if (data && typeof data === 'object') {
        const response = data as { message?: string; issues?: unknown };
        if (!applyApiFieldErrors(response.issues)) {
          setFormError(response.message || 'Gagal menyimpan project. Periksa kembali data yang diisi.');
        } else {
          setFormError('Periksa field yang ditandai sebelum menyimpan kembali.');
        }
      } else {
        setFormError('Gagal menyimpan project. Periksa kembali data yang diisi.');
      }
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Error submitting form');
    } finally {
      setUploadingThumbnail(false);
      setSaving(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-100">Projects Management</h1>
        <button
          onClick={handleOpenCreate}
          disabled={saving}
          className="bg-violet-500 text-white px-5 py-2.5 rounded-lg text-sm font-semibold shadow-lg shadow-violet-950/30 transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Add New Project
        </button>
      </div>

      {loading && <div className="text-slate-400 py-4">Loading projects...</div>}
      {error && (
        <div className="rounded-xl border border-red-400/20 bg-red-500/10 p-4 mb-4">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-red-200 font-medium">Failed to load projects: {error}</p>
              <p className="text-xs text-red-400 mt-1">This may be due to a database connectivity or server error.</p>
            </div>
            <button
              onClick={fetchProjects}
              className="bg-violet-500 text-white px-3 py-1.5 rounded text-sm hover:bg-violet-400 shadow"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {!loading && !error && (
        <div className="rounded-xl border border-white/10 bg-[#0F172A] text-slate-100 shadow overflow-hidden">
          <table className="min-w-full divide-y divide-white/10">
            <thead className="bg-[#0F172A]">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Thumbnail</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Featured</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {projects.map((p: Project) => (
                <tr key={p.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="relative h-10 w-10 mr-3 flex-shrink-0 rounded-lg border border-white/10 overflow-hidden">
                      {isSafeThumbnailUrl(p.thumbnailUrl) ? (
                        <Image src={p.thumbnailUrl} alt={p.title} fill sizes="40px" className="object-cover" />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#2E2867]/40 via-[#1E1B4B]/60 to-[#0F172A] text-sm font-semibold text-violet-200" aria-label="Thumbnail unavailable">
                          {p.title.trim().charAt(0).toUpperCase() || '?'}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-100">
                    <div className="flex items-center">
                      <div>
                        <div>{p.title}</div>
                        <div className="mt-0.5 text-xs text-slate-400">{p.slug}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">{p.category?.name || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400 capitalize">{p.status || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400">{p.isFeatured ? 'Yes' : 'No'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onClick={() => handleOpenEdit(p)} className="text-violet-300 hover:text-violet-100 mr-3">Edit</button>
                    <button onClick={() => handleDelete(p.id)} className="text-red-400 hover:text-red-300">Delete</button>
                  </td>
                </tr>
              ))}
              {projects.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500">No projects found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Project Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeProjectModal();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className="flex max-h-[90vh] min-h-0 w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0F172A] text-slate-100 shadow-2xl shadow-black/40"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 bg-[#0F172A] px-5 py-6 sm:px-8">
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
                  onClick={closeProjectModal}
                disabled={saving}
                aria-label="Close project form"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path strokeLinecap="round" d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </header>

            <form noValidate onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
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
                        minLength={3}
                        maxLength={100}
                        ref={(element) => { fieldRefs.current.title = element; }}
                        aria-invalid={Boolean(fieldErrors.title)}
                        aria-describedby={fieldErrors.title ? 'title-error' : undefined}
                        value={formData.title}
                        onChange={(event) => {
                          const title = event.target.value;
                          const slug = slugify(title);
                          setFormData((current) => ({ ...current, title, slug: isEditing ? current.slug : slug }));
                          setFieldErrors((current) => { const next = { ...current }; delete next.title; return next; });
                        }}
                        placeholder="e.g. My Portfolio Website"
                        className={fieldClassName}
                      />
                      {renderFieldError('title')}
                    </div>
                    <div>
                      <label htmlFor="project-slug" className={labelClassName}>Slug <span className="text-violet-300">*</span></label>
                      <input
                        id="project-slug"
                        type="text"
                        required
                        minLength={3}
                        maxLength={100}
                        ref={(element) => { fieldRefs.current.slug = element; }}
                        aria-invalid={Boolean(fieldErrors.slug)}
                        aria-describedby={fieldErrors.slug ? 'slug-error' : undefined}
                        value={formData.slug}
                        onChange={(event) => setFormField('slug', event.target.value)}
                        placeholder="my-portfolio-website"
                        className={fieldClassName}
                      />
                      {renderFieldError('slug')}
                    </div>
                    <div>
                      <label htmlFor="project-category" className={labelClassName}>Category <span className="text-violet-300">*</span></label>
                      <select
                        id="project-category"
                        required
                        ref={(element) => { fieldRefs.current.categoryId = element; }}
                        aria-invalid={Boolean(fieldErrors.categoryId)}
                        aria-describedby={fieldErrors.categoryId ? 'categoryId-error' : undefined}
                        value={formData.categoryId}
                        onChange={(event) => setFormField('categoryId', event.target.value)}
                        className={fieldClassName}
                      >
                        <option value="" className="bg-slate-900">Select category</option>
                        {categories.map((category) => (
                          <option key={category.id} value={category.id} className="bg-slate-900">{category.name}</option>
                        ))}
                      </select>
                      {renderFieldError('categoryId')}
                      {categories.length === 0 && <p className="mt-2 text-xs text-amber-300">No categories available.</p>}
                    </div>
                    <div>
                      <label htmlFor="project-order" className={labelClassName}>Display order <span className="text-violet-300">*</span></label>
                      <input
                        id="project-order"
                        type="number"
                        required
                        step={1}
                        value={formData.displayOrder}
                        onChange={(event) => setFormField('displayOrder', Number.parseInt(event.target.value, 10) || 0)}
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
                    <label htmlFor="project-short-description" className={labelClassName}>Short description <span className="text-violet-300">*</span></label>
                    <textarea
                      id="project-short-description"
                      rows={3}
                      required
                      minLength={10}
                      maxLength={255}
                      ref={(element) => { fieldRefs.current.shortDescription = element; }}
                      aria-invalid={Boolean(fieldErrors.shortDescription)}
                      aria-describedby={fieldErrors.shortDescription ? 'shortDescription-error' : undefined}
                      value={formData.shortDescription}
                      onChange={(event) => setFormField('shortDescription', event.target.value)}
                      placeholder="A concise summary that appears on project cards..."
                      className={fieldClassName}
                    />
                    {renderFieldError('shortDescription')}
                  </div>
                  <div>
                    <label htmlFor="project-full-description" className={labelClassName}>Full content / details <span className="text-violet-300">*</span></label>
                    <textarea
                      id="project-full-description"
                      rows={6}
                      required
                      minLength={20}
                      ref={(element) => { fieldRefs.current.fullDescription = element; }}
                      aria-invalid={Boolean(fieldErrors.fullDescription)}
                      aria-describedby={fieldErrors.fullDescription ? 'fullDescription-error' : undefined}
                      value={formData.fullDescription}
                      onChange={(event) => setFormField('fullDescription', event.target.value)}
                      placeholder="Describe the project, its features, implementation, and outcomes..."
                      className={fieldClassName}
                    />
                    {renderFieldError('fullDescription')}
                  </div>
                </section>

                <section className="space-y-4">
                  <div className="border-b border-white/10 pb-3">
                    <h3 className={sectionTitleClassName}>03 / Thumbnail image</h3>
                    <p className="mt-1 text-sm text-slate-400">Upload the thumbnail used to represent this project.</p>
                  </div>

                  <div onDragOver={handleDragOver} onDrop={handleDrop} className="rounded-xl border-2 border-dashed border-white/20 bg-[#111C30]/50 p-6 transition hover:border-violet-400/50">
                    <label htmlFor="project-thumbnail-file" className="flex flex-col items-center gap-4 cursor-pointer">
                      <span className="flex flex-col items-center gap-2">
                        <svg viewBox="0 0 24 24" className="h-8 w-8 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                          <polyline points="17 8 12 3 7 8" />
                          <line x1="12" y1="3" x2="12" y2="15" />
                        </svg>
                        {thumbnailFile ? (
                          <span className="text-sm font-medium text-slate-100">{thumbnailFile.name}</span>
                        ) : (
                          <span className="text-sm font-medium text-slate-100">Drag & drop image or click to browse</span>
                        )}
                        <span className="text-xs text-slate-500">PNG, JPG, WEBP up to 4 MiB</span>
                      </span>
                      <input
                        id="project-thumbnail-file"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        ref={fileInputRef}
                        aria-required="true"
                        aria-invalid={Boolean(fieldErrors.thumbnailUrl)}
                        className="hidden"
                        onChange={(event) => handleThumbnailChange(event.target.files?.[0] ?? null)}
                      />
                    </label>
                    {thumbnailFile && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="mt-3 block text-xs text-violet-300 underline underline-offset-4 hover:text-violet-100"
                      >
                        Replace image
                      </button>
                    )}

                    {(thumbnailPreview || isSafeThumbnailUrl(formData.thumbnailUrl)) && (
                      <div className="relative mt-4 aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-[#111C30]">
                        {thumbnailPreview ? (
                          <Image
                            src={thumbnailPreview}
                            alt={thumbnailFile?.name || formData.title || 'Project thumbnail'}
                            fill
                            unoptimized
                            sizes="(max-width: 768px) 100vw, 720px"
                            className="object-cover"
                          />
                        ) : (
                          <Image
                            src={formData.thumbnailUrl}
                            alt={formData.title || 'Project thumbnail'}
                            fill
                            sizes="(max-width: 768px) 100vw, 720px"
                            className="object-cover"
                          />
                        )}
                        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-slate-950/75 px-3 py-2 text-xs text-slate-100">
                          <span className="truncate">{thumbnailFile?.name || 'Current thumbnail'}</span>
                          <div className="flex shrink-0 gap-2">
                            {thumbnailFile && formData.thumbnailUrl && (
                              <button
                                type="button"
                                onClick={clearThumbnailSelection}
                                className="rounded-md border border-white/15 bg-white/10 px-2 py-1 hover:bg-white/15"
                              >
                                Cancel replacement
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={handleRemoveThumbnail}
                              className="rounded-md border border-red-300/20 bg-red-500/10 px-2 py-1 text-red-200 hover:bg-red-500/20"
                              aria-label="Remove thumbnail"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                    {renderFieldError('thumbnailUrl')}
                    {uploadingThumbnail && (
                      <div role="status" className="mt-3 flex items-center gap-2 text-sm text-violet-200">
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-violet-300/30 border-t-violet-300" />
                        Uploading thumbnail...
                      </div>
                    )}
                  </div>
                </section>

                <Screenshots items={shots} change={setShots} saving={saving} />
                <section className="space-y-4">
                  <div className="border-b border-white/10 pb-3">
                    <h3 className={sectionTitleClassName}>04 / Technology stack</h3>
                    <p className="mt-1 text-sm text-slate-400">Select the technologies used to build this project.</p>
                  </div>
                  {techStacks.length > 0 ? (
                    <>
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
                      {formData.techStackIds.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {techStacks.filter((tech) => formData.techStackIds.includes(tech.id)).map((tech) => (
                            <span key={tech.id} className="rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-xs font-medium text-violet-200">
                              {tech.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="rounded-xl border border-dashed border-white/15 bg-[#111C30]/70 px-4 py-5 text-sm text-slate-400">
                      No technology options are available. Check the tech stacks endpoint or add technologies first.
                    </div>
                  )}
                </section>

                <section className="space-y-4">
                  <div className="border-b border-white/10 pb-3">
                    <h3 className={sectionTitleClassName}>05 / External links & metadata</h3>
                    <p className="mt-1 text-sm text-slate-400">Add project links and metadata.</p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label htmlFor="project-github" className={labelClassName}>GitHub URL</label>
                      <input
                        id="project-github"
                        type="url"
                        aria-invalid={Boolean(fieldErrors.githubUrl)}
                        aria-describedby={fieldErrors.githubUrl ? 'githubUrl-error' : undefined}
                        value={formData.githubUrl}
                        onChange={(event) => setFormField('githubUrl', event.target.value)}
                        placeholder="https://github.com/username/repository"
                        className={fieldClassName}
                      />
                      {renderFieldError('githubUrl')}
                    </div>
                    <div>
                      <label htmlFor="project-demo" className={labelClassName}>Live demo URL</label>
                      <input
                        id="project-demo"
                        type="url"
                        aria-invalid={Boolean(fieldErrors.demoUrl)}
                        aria-describedby={fieldErrors.demoUrl ? 'demoUrl-error' : undefined}
                        value={formData.demoUrl}
                        onChange={(event) => setFormField('demoUrl', event.target.value)}
                        placeholder="https://your-project.com"
                        className={fieldClassName}
                      />
                      {renderFieldError('demoUrl')}
                    </div>
                    <div>
                      <label htmlFor="project-architecture" className={labelClassName}>Architecture <span className="text-violet-300">*</span></label>
                      <input
                        id="project-architecture"
                        type="text"
                        required
                        minLength={3}
                        ref={(element) => { fieldRefs.current.architecture = element; }}
                        aria-invalid={Boolean(fieldErrors.architecture)}
                        aria-describedby={fieldErrors.architecture ? 'architecture-error' : undefined}
                        value={formData.architecture}
                        onChange={(event) => setFormField('architecture', event.target.value)}
                        placeholder="e.g. Monolith"
                        className={fieldClassName}
                      />
                      {renderFieldError('architecture')}
                    </div>
                    <div>
                      <label htmlFor="project-role" className={labelClassName}>Your role <span className="text-violet-300">*</span></label>
                      <input
                        id="project-role"
                        type="text"
                        required
                        minLength={3}
                        ref={(element) => { fieldRefs.current.role = element; }}
                        aria-invalid={Boolean(fieldErrors.role)}
                        aria-describedby={fieldErrors.role ? 'role-error' : undefined}
                        value={formData.role}
                        onChange={(event) => setFormField('role', event.target.value)}
                        placeholder="e.g. Fullstack Developer"
                        className={fieldClassName}
                      />
                      {renderFieldError('role')}
                    </div>
                    <div className="md:col-span-2">
                      <label htmlFor="project-lessons-learned" className={labelClassName}>Lessons learned <span className="text-violet-300">*</span></label>
                      <textarea
                        id="project-lessons-learned"
                        rows={3}
                        required
                        minLength={10}
                        ref={(element) => { fieldRefs.current.lessonsLearned = element; }}
                        aria-invalid={Boolean(fieldErrors.lessonsLearned)}
                        aria-describedby={fieldErrors.lessonsLearned ? 'lessonsLearned-error' : undefined}
                        value={formData.lessonsLearned}
                        onChange={(event) => setFormField('lessonsLearned', event.target.value)}
                        placeholder="What did you learn from this project?"
                        className={fieldClassName}
                      />
                      {renderFieldError('lessonsLearned')}
                    </div>
                  </div>
                </section>

                <section className="space-y-4">
                  <div className="border-b border-white/10 pb-3">
                    <h3 className={sectionTitleClassName}>06 / Scheduling & visibility</h3>
                    <p className="mt-1 text-sm text-slate-400">Project dates and publication status.</p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label htmlFor="project-status" className={labelClassName}>Status <span className="text-violet-300">*</span></label>
                        <select
                        id="project-status"
                        required
                        value={formData.status}
                        onChange={(event) => setFormField('status', event.target.value)}
                        className={fieldClassName}
                      >
                        <option value="COMPLETED">Completed</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="ON_HOLD">On Hold</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="project-start-date" className={labelClassName}>Start date <span className="text-violet-300">*</span></label>
                      <input
                        id="project-start-date"
                        type="date"
                        required
                        ref={(element) => { fieldRefs.current.startDate = element; }}
                        aria-invalid={Boolean(fieldErrors.startDate)}
                        aria-describedby={fieldErrors.startDate ? 'startDate-error' : undefined}
                        value={formData.startDate}
                        onChange={(event) => setFormField('startDate', event.target.value)}
                        className={fieldClassName}
                      />
                      {renderFieldError('startDate')}
                    </div>
                    <div>
                      <label htmlFor="project-end-date" className={labelClassName}>End date</label>
                      <input
                        id="project-end-date"
                        type="date"
                        value={formData.endDate}
                        onChange={(event) => setFormData((current) => ({ ...current, endDate: event.target.value }))}
                        className={fieldClassName}
                      />
                    </div>
                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#111C30] px-4 py-3">
                      <input
                        type="checkbox"
                        id="project-featured"
                        checked={formData.isFeatured}
                        onChange={(event) => setFormData((current) => ({ ...current, isFeatured: event.target.checked }))}
                        className="h-4 w-4 rounded border-white/20 bg-slate-900 text-violet-400 focus:ring-violet-400 focus:ring-offset-slate-900"
                      />
                      <span>
                        <span className="block text-sm font-medium text-slate-100">Featured project</span>
                        <span className="mt-0.5 block text-xs text-slate-400">Highlight this project on the portfolio homepage.</span>
                      </span>
                    </label>
                  </div>
                </section>
              </div>

              <footer className="flex shrink-0 flex-col-reverse gap-3 border-t border-white/10 bg-[#0F172A] px-5 py-4 sm:flex-row sm:justify-end sm:px-8">
                <button
                  type="button"
                onClick={closeProjectModal}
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
