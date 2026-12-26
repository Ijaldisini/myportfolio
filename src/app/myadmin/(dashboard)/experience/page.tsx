'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Briefcase, Calendar, MapPin, Pencil, Plus, Trash2, X } from 'lucide-react';

import type { ExperienceItem } from '@/types/experience';

interface ExperienceFormValues {
  title: string;
  company: string;
  employmentType: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
}

const emptyFormValues: ExperienceFormValues = {
  title: '',
  company: '',
  employmentType: '',
  location: '',
  startDate: '',
  endDate: '',
  isCurrent: false,
  description: '',
};

const fieldClassName =
  'mt-2 block w-full rounded-lg border border-white/10 bg-[#111C30] px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20 disabled:cursor-not-allowed disabled:opacity-60';
const labelClassName = 'block text-sm font-medium text-slate-200';
const sectionTitleClassName = 'text-xs font-semibold uppercase tracking-[0.16em] text-violet-300';

const toDateInputValue = (value?: string | null): string => {
  if (!value) return '';
  const match = value.match(/^\d{4}-\d{2}-\d{2}/);
  return match?.[0] ?? '';
};

const isValidIsoDate = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

const formatDisplayDate = (value?: string | null): string => {
  const dateValue = toDateInputValue(value);
  if (!dateValue) return '';
  const [year, month, day] = dateValue.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
};

const formatDateRange = (experience: ExperienceItem): string => {
  const start = formatDisplayDate(experience.startDate);
  if (!start) return '—';
  if (experience.isCurrent) return `${start} — Present`;
  const end = formatDisplayDate(experience.endDate);
  return end ? `${start} — ${end}` : start;
};

const experienceFieldLabels: Record<string, string> = {
  title: 'Position / job title',
  company: 'Company',
  employmentType: 'Employment type',
  location: 'Location',
  startDate: 'Start date',
  endDate: 'End date',
  description: 'Description',
};

const validateExperienceValues = (values: ExperienceFormValues): Record<string, string> => {
  const errors: Record<string, string> = {};
  const trimmedTitle = values.title.trim();
  const trimmedCompany = values.company.trim();
  const trimmedEmploymentType = values.employmentType.trim();
  const trimmedLocation = values.location.trim();
  const trimmedStartDate = values.startDate.trim();
  const trimmedEndDate = values.endDate.trim();
  const trimmedDescription = values.description.trim();

  if (trimmedTitle.length < 3) {
    errors.title = 'Position / job title must be at least 3 characters.';
  } else if (trimmedTitle.length > 120) {
    errors.title = 'Position / job title must be at most 120 characters.';
  }

  if (trimmedCompany.length < 2) {
    errors.company = 'Company must be at least 2 characters.';
  } else if (trimmedCompany.length > 120) {
    errors.company = 'Company must be at most 120 characters.';
  }

  if (trimmedEmploymentType.length > 80) {
    errors.employmentType = 'Employment type must be at most 80 characters.';
  }

  if (trimmedLocation.length > 120) {
    errors.location = 'Location must be at most 120 characters.';
  }

  if (!trimmedStartDate) {
    errors.startDate = 'Start date is required.';
  } else if (!isValidIsoDate(trimmedStartDate)) {
    errors.startDate = 'Enter a valid start date.';
  }

  if (!values.isCurrent && trimmedEndDate) {
    if (!isValidIsoDate(trimmedEndDate)) {
      errors.endDate = 'Enter a valid end date.';
    } else if (trimmedStartDate && isValidIsoDate(trimmedStartDate) && trimmedEndDate < trimmedStartDate) {
      errors.endDate = 'End date cannot be earlier than start date.';
    }
  }

  if (trimmedDescription.length < 10) {
    errors.description = 'Description must be at least 10 characters.';
  } else if (trimmedDescription.length > 5000) {
    errors.description = 'Description must be at most 5000 characters.';
  }

  return errors;
};

export default function ExperienceAdminPage() {
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExperience, setEditingExperience] = useState<ExperienceItem | null>(null);
  const [formValues, setFormValues] = useState<ExperienceFormValues>(emptyFormValues);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deletingExperience, setDeletingExperience] = useState<ExperienceItem | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const fieldRefs = useRef<Record<string, HTMLElement | null>>({});
  const cancelDeleteButtonRef = useRef<HTMLButtonElement>(null);

  const loadExperiences = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const response = await fetch('/api/experience', { cache: 'no-store' });
      const data: unknown = await response.json();
      if (!response.ok) {
        const message =
          data && typeof data === 'object' && 'message' in data && typeof data.message === 'string'
            ? data.message
            : 'Failed to load experiences.';
        throw new Error(message);
      }
      const rows = Array.isArray(data)
        ? data
        : data && typeof data === 'object' && 'data' in data && Array.isArray(data.data)
          ? data.data
          : null;
      if (!rows) {
        throw new Error('Invalid experience response format.');
      }
      setExperiences(rows as ExperienceItem[]);
    } catch (error: unknown) {
      setLoadError(error instanceof Error ? error.message : 'Failed to load experiences.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadExperiences(), 0);
    return () => window.clearTimeout(timer);
  }, [loadExperiences]);

  const closeModal = useCallback(() => {
    if (saving) return;
    setIsModalOpen(false);
    setEditingExperience(null);
    setFormError('');
    setFieldErrors({});
  }, [saving]);

  const closeDeleteDialog = useCallback(() => {
    if (deleting) return;
    setDeletingExperience(null);
    setDeleteError('');
  }, [deleting]);

  useEffect(() => {
    if (!isModalOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    fieldRefs.current.title?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [closeModal, isModalOpen]);

  useEffect(() => {
    if (!deletingExperience) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeDeleteDialog();
    };
    window.addEventListener('keydown', onKeyDown);
    cancelDeleteButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [closeDeleteDialog, deletingExperience]);

  const openCreateModal = () => {
    setEditingExperience(null);
    setFormValues(emptyFormValues);
    setFieldErrors({});
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (experience: ExperienceItem) => {
    setEditingExperience(experience);
    setFormValues({
      title: experience.title ?? '',
      company: experience.company ?? '',
      employmentType: experience.employmentType ?? '',
      location: experience.location ?? '',
      startDate: toDateInputValue(experience.startDate),
      endDate: experience.isCurrent ? '' : toDateInputValue(experience.endDate),
      isCurrent: Boolean(experience.isCurrent),
      description: experience.description ?? '',
    });
    setFieldErrors({});
    setFormError('');
    setIsModalOpen(true);
  };

  const openDeleteDialog = (experience: ExperienceItem) => {
    setDeleteError('');
    setDeletingExperience(experience);
  };

  const focusFirstFieldError = (errors: Record<string, string>) => {
    const firstField = Object.keys(errors)[0];
    if (!firstField) return;
    requestAnimationFrame(() => {
      fieldRefs.current[firstField]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      fieldRefs.current[firstField]?.focus();
    });
  };

  const setTextField = (
    field: 'title' | 'company' | 'employmentType' | 'location' | 'startDate' | 'endDate' | 'description',
    value: string,
  ) => {
    setFormValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const toggleIsCurrent = (checked: boolean) => {
    setFormValues((current) => ({
      ...current,
      isCurrent: checked,
      endDate: checked ? '' : current.endDate,
    }));
    if (checked) {
      setFieldErrors((current) => {
        if (!current.endDate) return current;
        const next = { ...current };
        delete next.endDate;
        return next;
      });
    }
  };

  const applyApiFieldErrors = (issues: unknown): boolean => {
    if (!Array.isArray(issues)) return false;
    const nextErrors: Record<string, string> = {};
    for (const issue of issues) {
      if (!issue || typeof issue !== 'object' || !('path' in issue) || !Array.isArray(issue.path)) continue;
      const field = issue.path[0];
      if (typeof field !== 'string' || nextErrors[field]) continue;
      const message = 'message' in issue && typeof issue.message === 'string' ? issue.message : 'Invalid value.';
      nextErrors[field] = message || `${experienceFieldLabels[field] ?? 'Field'} is invalid.`;
    }
    if (Object.keys(nextErrors).length === 0) return false;
    setFieldErrors(nextErrors);
    focusFirstFieldError(nextErrors);
    return true;
  };

  const renderFieldError = (field: string) =>
    fieldErrors[field] ? (
      <p id={`${field}-error`} role="alert" className="mt-1.5 text-xs text-red-300">
        {fieldErrors[field]}
      </p>
    ) : null;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    setFormError('');

    const clientErrors = validateExperienceValues(formValues);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setFormError('Please review the highlighted fields before saving.');
      focusFirstFieldError(clientErrors);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: formValues.title.trim(),
        company: formValues.company.trim(),
        employmentType: formValues.employmentType.trim() || null,
        location: formValues.location.trim() || null,
        startDate: formValues.startDate.trim(),
        endDate: formValues.isCurrent ? null : formValues.endDate.trim() || null,
        isCurrent: formValues.isCurrent,
        description: formValues.description.trim(),
      };

      const url = editingExperience ? `/api/experience/${editingExperience.id}` : '/api/experience';
      const method = editingExperience ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result: unknown = await response.json();
      if (!response.ok || !result || typeof result !== 'object' || !('success' in result) || result.success !== true) {
        const responseData = result && typeof result === 'object' ? (result as { message?: string; issues?: unknown }) : null;
        if (responseData && applyApiFieldErrors(responseData.issues)) {
          setFormError('Please fix the highlighted fields and try again.');
          return;
        }
        throw new Error(responseData?.message || 'Failed to save experience.');
      }

      setIsModalOpen(false);
      setEditingExperience(null);
      setFieldErrors({});
      setFormError('');
      setSuccessMessage(editingExperience ? 'Experience updated successfully.' : 'Experience created successfully.');
      await loadExperiences();
    } catch (error: unknown) {
      setFormError(error instanceof Error ? error.message : 'Failed to save experience.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingExperience || deleting) return;
    setDeleting(true);
    setDeleteError('');
    setSuccessMessage('');

    try {
      const response = await fetch(`/api/experience/${deletingExperience.id}`, {
        method: 'DELETE',
      });
      const result: unknown = await response.json();
      if (!response.ok || !result || typeof result !== 'object' || !('success' in result) || result.success !== true) {
        const message =
          result && typeof result === 'object' && 'message' in result && typeof result.message === 'string'
            ? result.message
            : 'Failed to delete experience.';
        throw new Error(message);
      }

      setDeletingExperience(null);
      setSuccessMessage('Experience deleted successfully.');
      await loadExperiences();
    } catch (error: unknown) {
      setDeleteError(error instanceof Error ? error.message : 'Failed to delete experience.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 text-slate-100 sm:p-6 lg:p-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Content management</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">Experience Management</h1>
          <p className="mt-2 text-sm text-slate-400">
            Manage work history, internships, organizations, and timelines displayed on your public portfolio.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-400"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add New Experience
        </button>
      </header>

      {successMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
        >
          <span>{successMessage}</span>
          <button
            type="button"
            onClick={() => setSuccessMessage('')}
            aria-label="Dismiss status message"
            className="rounded-md p-1 text-emerald-200/80 transition hover:bg-emerald-500/20 hover:text-emerald-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {loadError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => void loadExperiences()}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold hover:bg-white/10"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div role="status" className="rounded-2xl border border-white/10 bg-[#0F172A] p-8 text-sm text-slate-400">
          Loading experiences...
        </div>
      ) : experiences.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#0F172A]/80 px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-violet-300/20 bg-violet-300/10 text-violet-200">
            <Briefcase className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-white">No experience records yet</h2>
          <p className="mt-1 text-sm text-slate-400">
            Add your first role, internship, or organization experience to publish it on the homepage timeline.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-5 inline-flex items-center gap-2 rounded-lg border border-violet-300/20 bg-violet-300/10 px-4 py-2 text-sm font-semibold text-violet-100 transition hover:bg-violet-300/15"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add New Experience
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-4 md:hidden">
            {experiences.map((exp) => (
              <article
                key={exp.id}
                className="rounded-2xl border border-white/10 bg-[#0F172A] p-5 shadow-xl shadow-black/10"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-white">{exp.title}</h2>
                      {exp.isCurrent && (
                        <span className="inline-flex items-center rounded-full border border-violet-400/30 bg-violet-400/15 px-2.5 py-0.5 text-xs font-medium text-violet-200">
                          Current
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-medium text-violet-200">
                      {exp.company}
                      {exp.employmentType && (
                        <span className="font-normal text-slate-400"> • {exp.employmentType}</span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
                    {formatDateRange(exp)}
                  </span>
                  {exp.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-violet-300" aria-hidden="true" />
                      {exp.location}
                    </span>
                  )}
                </div>

                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-300 whitespace-pre-line">
                  {exp.description}
                </p>

                <div className="mt-4 flex justify-end gap-2 border-t border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={() => openEditModal(exp)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-violet-200 transition hover:bg-white/10"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => openDeleteDialog(exp)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/15 bg-red-500/5 px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="hidden overflow-hidden rounded-2xl border border-white/10 bg-[#0F172A] shadow-xl shadow-black/10 md:block">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-white/10">
                <thead className="bg-white/[0.03]">
                  <tr>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Role & Description
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Company
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Dates
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Status
                    </th>
                    <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {experiences.map((exp) => (
                    <tr key={exp.id} className="align-top transition hover:bg-white/[0.025]">
                      <td className="max-w-md px-5 py-4">
                        <p className="text-sm font-semibold text-white">{exp.title}</p>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
                          {exp.description}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-violet-200">{exp.company}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                          {exp.employmentType && <span>{exp.employmentType}</span>}
                          {exp.employmentType && exp.location && <span aria-hidden="true">•</span>}
                          {exp.location && <span>{exp.location}</span>}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-300">
                        {formatDateRange(exp)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        {exp.isCurrent ? (
                          <span className="inline-flex items-center rounded-full border border-violet-400/30 bg-violet-400/15 px-2.5 py-1 text-xs font-medium text-violet-200">
                            Current
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-400">
                            Completed
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(exp)}
                            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-violet-200 transition hover:bg-white/10"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => openDeleteDialog(exp)}
                            className="rounded-lg border border-red-400/15 bg-red-500/5 px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-500/10"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="experience-modal-title"
            className="flex max-h-[88vh] min-h-0 w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0F172A] shadow-2xl shadow-black/40"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header className="sticky top-0 z-10 flex shrink-0 items-start justify-between gap-4 border-b border-white/10 bg-[#0F172A] px-5 py-5 sm:px-7">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Experience workspace</p>
                <h2 id="experience-modal-title" className="mt-1 text-xl font-semibold text-white">
                  {editingExperience ? 'Edit Experience' : 'Add New Experience'}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  {editingExperience
                    ? 'Update role details, employment period, and summary.'
                    : 'Add a work, internship, freelance, or organization experience.'}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close experience form"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            <form noValidate onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
              <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-7">
                {formError && (
                  <div role="alert" className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                    {formError}
                  </div>
                )}

                <section className="space-y-4">
                  <div className="border-b border-white/10 pb-3">
                    <h3 className={sectionTitleClassName}>01 / Role & Organization</h3>
                    <p className="mt-1 text-sm text-slate-400">Primary title, organization, and employment metadata.</p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="experience-title" className={labelClassName}>
                        Position / Job Title <span className="text-violet-300">*</span>
                      </label>
                      <input
                        ref={(element) => {
                          fieldRefs.current.title = element;
                        }}
                        id="experience-title"
                        type="text"
                        required
                        minLength={3}
                        maxLength={120}
                        disabled={saving}
                        aria-invalid={Boolean(fieldErrors.title)}
                        aria-describedby={fieldErrors.title ? 'title-error' : undefined}
                        value={formValues.title}
                        onChange={(event) => setTextField('title', event.target.value)}
                        placeholder="e.g. Full-Stack Software Engineer"
                        className={fieldClassName}
                      />
                      {renderFieldError('title')}
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="experience-company" className={labelClassName}>
                        Company / Organization <span className="text-violet-300">*</span>
                      </label>
                      <input
                        ref={(element) => {
                          fieldRefs.current.company = element;
                        }}
                        id="experience-company"
                        type="text"
                        required
                        minLength={2}
                        maxLength={120}
                        disabled={saving}
                        aria-invalid={Boolean(fieldErrors.company)}
                        aria-describedby={fieldErrors.company ? 'company-error' : undefined}
                        value={formValues.company}
                        onChange={(event) => setTextField('company', event.target.value)}
                        placeholder="e.g. Acme Tech Indonesia"
                        className={fieldClassName}
                      />
                      {renderFieldError('company')}
                    </div>

                    <div>
                      <label htmlFor="experience-employment-type" className={labelClassName}>
                        Employment Type
                      </label>
                      <input
                        ref={(element) => {
                          fieldRefs.current.employmentType = element;
                        }}
                        id="experience-employment-type"
                        type="text"
                        maxLength={80}
                        list="employment-type-suggestions"
                        disabled={saving}
                        aria-invalid={Boolean(fieldErrors.employmentType)}
                        aria-describedby={fieldErrors.employmentType ? 'employmentType-error' : undefined}
                        value={formValues.employmentType}
                        onChange={(event) => setTextField('employmentType', event.target.value)}
                        placeholder="e.g. Full-time, Internship, Freelance"
                        className={fieldClassName}
                      />
                      <datalist id="employment-type-suggestions">
                        <option value="Full-time" />
                        <option value="Part-time" />
                        <option value="Internship" />
                        <option value="Freelance" />
                        <option value="Contract" />
                        <option value="Organization" />
                      </datalist>
                      {renderFieldError('employmentType')}
                    </div>

                    <div>
                      <label htmlFor="experience-location" className={labelClassName}>
                        Location
                      </label>
                      <input
                        ref={(element) => {
                          fieldRefs.current.location = element;
                        }}
                        id="experience-location"
                        type="text"
                        maxLength={120}
                        disabled={saving}
                        aria-invalid={Boolean(fieldErrors.location)}
                        aria-describedby={fieldErrors.location ? 'location-error' : undefined}
                        value={formValues.location}
                        onChange={(event) => setTextField('location', event.target.value)}
                        placeholder="e.g. Bandung, Indonesia / Remote"
                        className={fieldClassName}
                      />
                      {renderFieldError('location')}
                    </div>
                  </div>
                </section>

                <section className="space-y-4">
                  <div className="border-b border-white/10 pb-3">
                    <h3 className={sectionTitleClassName}>02 / Employment Timeline</h3>
                    <p className="mt-1 text-sm text-slate-400">Specify when this experience started and ended.</p>
                  </div>

                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#111C30] px-4 py-3 transition hover:border-violet-400/30">
                    <input
                      id="experience-is-current"
                      type="checkbox"
                      disabled={saving}
                      checked={formValues.isCurrent}
                      onChange={(event) => toggleIsCurrent(event.target.checked)}
                      className="h-4 w-4 rounded border-white/20 bg-slate-900 text-violet-400 focus:ring-violet-400 focus:ring-offset-slate-900"
                    />
                    <span>
                      <span className="block text-sm font-medium text-slate-100">Current role</span>
                      <span className="mt-0.5 block text-xs text-slate-400">
                        Displays “Present” as the end date on your portfolio timeline.
                      </span>
                    </span>
                  </label>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="experience-start-date" className={labelClassName}>
                        Start Date <span className="text-violet-300">*</span>
                      </label>
                      <input
                        ref={(element) => {
                          fieldRefs.current.startDate = element;
                        }}
                        id="experience-start-date"
                        type="date"
                        required
                        disabled={saving}
                        aria-invalid={Boolean(fieldErrors.startDate)}
                        aria-describedby={fieldErrors.startDate ? 'startDate-error' : undefined}
                        value={formValues.startDate}
                        onChange={(event) => setTextField('startDate', event.target.value)}
                        className={fieldClassName}
                      />
                      {renderFieldError('startDate')}
                    </div>

                    <div>
                      <label htmlFor="experience-end-date" className={labelClassName}>
                        End Date
                      </label>
                      <input
                        ref={(element) => {
                          fieldRefs.current.endDate = element;
                        }}
                        id="experience-end-date"
                        type="date"
                        disabled={saving || formValues.isCurrent}
                        aria-invalid={Boolean(fieldErrors.endDate)}
                        aria-describedby={fieldErrors.endDate ? 'endDate-error' : undefined}
                        value={formValues.isCurrent ? '' : formValues.endDate}
                        onChange={(event) => setTextField('endDate', event.target.value)}
                        className={fieldClassName}
                      />
                      <p className="mt-1.5 text-xs text-slate-500">
                        {formValues.isCurrent
                          ? 'Disabled while marked as current role.'
                          : 'Leave empty if end date is not applicable.'}
                      </p>
                      {renderFieldError('endDate')}
                    </div>
                  </div>
                </section>

                <section className="space-y-4">
                  <div className="border-b border-white/10 pb-3">
                    <h3 className={sectionTitleClassName}>03 / Role Description</h3>
                    <p className="mt-1 text-sm text-slate-400">Highlight responsibilities, projects, and key outcomes.</p>
                  </div>

                  <div>
                    <label htmlFor="experience-description" className={labelClassName}>
                      Description <span className="text-violet-300">*</span>
                    </label>
                    <textarea
                      ref={(element) => {
                        fieldRefs.current.description = element;
                      }}
                      id="experience-description"
                      rows={5}
                      required
                      minLength={10}
                      maxLength={5000}
                      disabled={saving}
                      aria-invalid={Boolean(fieldErrors.description)}
                      aria-describedby={fieldErrors.description ? 'description-error' : undefined}
                      value={formValues.description}
                      onChange={(event) => setTextField('description', event.target.value)}
                      placeholder="Describe your responsibilities, technologies used, and impact..."
                      className={fieldClassName}
                    />
                    {renderFieldError('description')}
                  </div>
                </section>
              </div>

              <footer className="sticky bottom-0 flex shrink-0 flex-col-reverse gap-3 border-t border-white/10 bg-[#0F172A] px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
                <button
                  type="button"
                  onClick={closeModal}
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
                  {saving ? 'Saving...' : editingExperience ? 'Save Changes' : 'Create Experience'}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {deletingExperience && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDeleteDialog();
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-experience-title"
            aria-describedby="delete-experience-description"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#0F172A] p-6 shadow-2xl shadow-black/50"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-red-300">Confirm deletion</p>
                <h2 id="delete-experience-title" className="mt-1 text-lg font-semibold text-white">
                  Delete Experience?
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDeleteDialog}
                disabled={deleting}
                aria-label="Close delete confirmation"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p id="delete-experience-description" className="mt-3 text-sm leading-relaxed text-slate-300">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-white">{deletingExperience.title}</span> at{' '}
              <span className="font-semibold text-violet-200">{deletingExperience.company}</span>? This action cannot be
              undone and will remove it from your public portfolio.
            </p>

            {deleteError && (
              <div role="alert" className="mt-4 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {deleteError}
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                ref={cancelDeleteButtonRef}
                type="button"
                onClick={closeDeleteDialog}
                disabled={deleting}
                className="rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                disabled={deleting}
                className="rounded-lg bg-red-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-red-950/30 transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete Experience'}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
