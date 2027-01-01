'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FolderTree,
  Layers,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';

import { SkillIcon } from '@/features/skill/components/SkillIcon';
import {
  categories as iconCategories,
  filterIcons,
  resolveOption,
} from '@/features/skill/utils/skill-icons';
import type { SkillItem } from '@/types/skill';
import type { SkillCategoryItem } from '@/types/skill-category';

interface SkillFormValues {
  categoryId: string;
  name: string;
  iconName: string;
}

const emptySkillForm: SkillFormValues = {
  categoryId: '',
  name: '',
  iconName: '',
};

const fieldClassName =
  'mt-2 block w-full rounded-lg border border-white/10 bg-[#111C30] px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20 disabled:cursor-not-allowed disabled:opacity-60';
const labelClassName = 'block text-sm font-medium text-slate-200';
const sectionTitleClassName =
  'text-xs font-semibold uppercase tracking-[0.16em] text-violet-300';

const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const skillFieldLabels: Record<string, string> = {
  categoryId: 'Category',
  name: 'Skill name',
  iconName: 'Icon identifier',
};

const validateSkillValues = (
  values: SkillFormValues,
): Record<string, string> => {
  const errors: Record<string, string> = {};
  const trimmedName = values.name.trim();
  const trimmedIcon = values.iconName.trim();

  if (!values.categoryId || !uuidRegex.test(values.categoryId)) {
    errors.categoryId = 'Please select a valid skill category.';
  }

  if (trimmedName.length < 2) {
    errors.name = 'Skill name must be at least 2 characters.';
  } else if (trimmedName.length > 100) {
    errors.name = 'Skill name must be at most 100 characters.';
  }

  if (trimmedIcon.length < 2) {
    errors.iconName = 'Icon identifier must be at least 2 characters.';
  } else if (trimmedIcon.length > 100) {
    errors.iconName = 'Icon identifier must be at most 100 characters.';
  }

  return errors;
};

const readArrayPayload = <T,>(payload: unknown): T[] | null => {
  if (Array.isArray(payload)) return payload as T[];
  if (
    payload &&
    typeof payload === 'object' &&
    'data' in payload &&
    Array.isArray(payload.data)
  ) {
    return payload.data as T[];
  }
  return null;
};

export default function SkillsAdminPage() {
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [categories, setCategories] = useState<SkillCategoryItem[]>([]);
  const [selectedCategoryFilter, setSelectedCategoryFilter] =
    useState<string>('ALL');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [isSkillModalOpen, setIsSkillModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<SkillItem | null>(null);
  const [formValues, setFormValues] = useState<SkillFormValues>(emptySkillForm);
  const [iconCategory, setIconCategory] = useState('');
  const [iconQuery, setIconQuery] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [savingSkill, setSavingSkill] = useState(false);

  const [deletingSkill, setDeletingSkill] = useState<SkillItem | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const [deletingSkillLoading, setDeletingSkillLoading] = useState(false);

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(
    null,
  );
  const [editingCategoryName, setEditingCategoryName] = useState('');
  const [savingCategoryEdit, setSavingCategoryEdit] = useState(false);
  const [deletingCategoryId, setDeletingCategoryId] = useState<string | null>(
    null,
  );
  const [confirmDeleteCategoryId, setConfirmDeleteCategoryId] = useState<
    string | null
  >(null);

  const fieldRefs = useRef<Record<string, HTMLElement | null>>({});
  const cancelDeleteButtonRef = useRef<HTMLButtonElement>(null);

  const loadSkillsData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [skillsRes, categoriesRes] = await Promise.all([
        fetch('/api/skills', { cache: 'no-store' }),
        fetch('/api/skill-categories', { cache: 'no-store' }),
      ]);

      const skillsPayload: unknown = await skillsRes.json();
      if (!skillsRes.ok) {
        const msg =
          skillsPayload &&
          typeof skillsPayload === 'object' &&
          'message' in skillsPayload &&
          typeof skillsPayload.message === 'string'
            ? skillsPayload.message
            : 'Failed to load skills.';
        throw new Error(msg);
      }

      const categoriesPayload: unknown = await categoriesRes.json();
      if (!categoriesRes.ok) {
        const msg =
          categoriesPayload &&
          typeof categoriesPayload === 'object' &&
          'message' in categoriesPayload &&
          typeof categoriesPayload.message === 'string'
            ? categoriesPayload.message
            : 'Failed to load skill categories.';
        throw new Error(msg);
      }

      const skillRows = readArrayPayload<SkillItem>(skillsPayload);
      const categoryRows =
        readArrayPayload<SkillCategoryItem>(categoriesPayload);
      if (!skillRows || !categoryRows) {
        throw new Error('Invalid skills response format.');
      }

      setSkills(skillRows);
      setCategories(categoryRows);
    } catch (error: unknown) {
      setLoadError(
        error instanceof Error ? error.message : 'Failed to load skills.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadSkillsData(), 0);
    return () => window.clearTimeout(timer);
  }, [loadSkillsData]);

  const closeSkillModal = useCallback(() => {
    if (savingSkill) return;
    setIsSkillModalOpen(false);
    setEditingSkill(null);
    setFormError('');
    setFieldErrors({});
    setIconQuery('');
    setIconCategory('');
  }, [savingSkill]);

  const closeDeleteSkillDialog = useCallback(() => {
    if (deletingSkillLoading) return;
    setDeletingSkill(null);
    setDeleteError('');
  }, [deletingSkillLoading]);

  const closeCategoryModal = useCallback(() => {
    if (creatingCategory || savingCategoryEdit || deletingCategoryId) return;
    setIsCategoryModalOpen(false);
    setNewCategoryName('');
    setCategoryError('');
    setEditingCategoryId(null);
    setEditingCategoryName('');
    setConfirmDeleteCategoryId(null);
  }, [creatingCategory, deletingCategoryId, savingCategoryEdit]);

  useEffect(() => {
    if (!isSkillModalOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeSkillModal();
    };
    window.addEventListener('keydown', onKeyDown);
    fieldRefs.current.name?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [closeSkillModal, isSkillModalOpen]);

  useEffect(() => {
    if (!deletingSkill) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeDeleteSkillDialog();
    };
    window.addEventListener('keydown', onKeyDown);
    cancelDeleteButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [closeDeleteSkillDialog, deletingSkill]);

  useEffect(() => {
    if (!isCategoryModalOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeCategoryModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [closeCategoryModal, isCategoryModalOpen]);

  const filteredSkills = useMemo(() => {
    if (selectedCategoryFilter === 'ALL') return skills;
    return skills.filter(
      (skill) => skill.categoryId === selectedCategoryFilter,
    );
  }, [selectedCategoryFilter, skills]);

  const filteredIconOptions = useMemo(
    () => filterIcons(iconQuery, iconCategory),
    [iconQuery, iconCategory],
  );

  const openCreateSkillModal = (preferredCategoryId?: string) => {
    const initialCategoryId =
      preferredCategoryId &&
      categories.some((c) => c.id === preferredCategoryId)
        ? preferredCategoryId
        : selectedCategoryFilter !== 'ALL' &&
            categories.some((c) => c.id === selectedCategoryFilter)
          ? selectedCategoryFilter
          : (categories[0]?.id ?? '');

    setEditingSkill(null);
    setFormValues({
      categoryId: initialCategoryId,
      name: '',
      iconName: '',
    });
    setIconQuery('');
    setIconCategory('');
    setFieldErrors({});
    setFormError('');
    setIsSkillModalOpen(true);
  };

  const openEditSkillModal = (skill: SkillItem) => {
    setEditingSkill(skill);
    setFormValues({
      categoryId: skill.categoryId,
      name: skill.name,
      iconName: skill.iconName,
    });
    setIconQuery('');
    setIconCategory('');
    setFieldErrors({});
    setFormError('');
    setIsSkillModalOpen(true);
  };

  const setSkillField = (field: keyof SkillFormValues, value: string) => {
    setFormValues((current) => ({ ...current, [field]: value }));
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
      fieldRefs.current[firstField]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      fieldRefs.current[firstField]?.focus();
    });
  };

  const applyApiFieldErrors = (issues: unknown): boolean => {
    if (!Array.isArray(issues)) return false;
    const nextErrors: Record<string, string> = {};
    for (const issue of issues) {
      if (
        !issue ||
        typeof issue !== 'object' ||
        !('path' in issue) ||
        !Array.isArray(issue.path)
      )
        continue;
      const field = issue.path[0];
      if (typeof field !== 'string' || nextErrors[field]) continue;
      const message =
        'message' in issue && typeof issue.message === 'string'
          ? issue.message
          : 'Invalid value.';
      nextErrors[field] =
        message || `${skillFieldLabels[field] ?? 'Field'} is invalid.`;
    }
    if (Object.keys(nextErrors).length === 0) return false;
    setFieldErrors(nextErrors);
    focusFirstFieldError(nextErrors);
    return true;
  };

  const renderFieldError = (field: string) =>
    fieldErrors[field] ? (
      <p
        id={`${field}-error`}
        role="alert"
        className="mt-1.5 text-xs text-red-300"
      >
        {fieldErrors[field]}
      </p>
    ) : null;

  const handleSaveSkill = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (savingSkill) return;
    setFormError('');

    const clientErrors = validateSkillValues(formValues);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setFormError('Please review the highlighted fields before saving.');
      focusFirstFieldError(clientErrors);
      return;
    }

    setSavingSkill(true);
    try {
      const payload = {
        categoryId: formValues.categoryId,
        name: formValues.name.trim(),
        iconName: formValues.iconName.trim(),
      };

      const url = editingSkill
        ? `/api/skills/${editingSkill.id}`
        : '/api/skills';
      const method = editingSkill ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result: unknown = await response.json();
      if (
        !response.ok ||
        !result ||
        typeof result !== 'object' ||
        !('success' in result) ||
        result.success !== true
      ) {
        const responseData =
          result && typeof result === 'object'
            ? (result as { message?: string; issues?: unknown })
            : null;
        if (responseData && applyApiFieldErrors(responseData.issues)) {
          setFormError(
            responseData.message ||
              'Please fix the highlighted fields and try again.',
          );
          return;
        }
        throw new Error(responseData?.message || 'Failed to save skill.');
      }

      setIsSkillModalOpen(false);
      setEditingSkill(null);
      setFieldErrors({});
      setFormError('');
      setIconQuery('');
      setIconCategory('');
      setSuccessMessage(
        editingSkill
          ? 'Skill updated successfully.'
          : 'Skill created successfully.',
      );
      await loadSkillsData();
    } catch (error: unknown) {
      setFormError(
        error instanceof Error ? error.message : 'Failed to save skill.',
      );
    } finally {
      setSavingSkill(false);
    }
  };

  const handleConfirmDeleteSkill = async () => {
    if (!deletingSkill || deletingSkillLoading) return;
    setDeletingSkillLoading(true);
    setDeleteError('');
    setSuccessMessage('');

    try {
      const response = await fetch(`/api/skills/${deletingSkill.id}`, {
        method: 'DELETE',
      });
      const result: unknown = await response.json();
      if (
        !response.ok ||
        !result ||
        typeof result !== 'object' ||
        !('success' in result) ||
        result.success !== true
      ) {
        const message =
          result &&
          typeof result === 'object' &&
          'message' in result &&
          typeof result.message === 'string'
            ? result.message
            : 'Failed to delete skill.';
        throw new Error(message);
      }

      setDeletingSkill(null);
      setSuccessMessage('Skill deleted successfully.');
      await loadSkillsData();
    } catch (error: unknown) {
      setDeleteError(
        error instanceof Error ? error.message : 'Failed to delete skill.',
      );
    } finally {
      setDeletingSkillLoading(false);
    }
  };

  const handleCreateCategory = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (creatingCategory) return;
    const trimmed = newCategoryName.trim();
    if (trimmed.length < 2) {
      setCategoryError('Category name must be at least 2 characters.');
      return;
    }
    if (trimmed.length > 100) {
      setCategoryError('Category name must be at most 100 characters.');
      return;
    }

    setCreatingCategory(true);
    setCategoryError('');
    try {
      const response = await fetch('/api/skill-categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed }),
      });
      const result: unknown = await response.json();
      if (
        !response.ok ||
        !result ||
        typeof result !== 'object' ||
        !('success' in result) ||
        result.success !== true
      ) {
        const message =
          result &&
          typeof result === 'object' &&
          'message' in result &&
          typeof result.message === 'string'
            ? result.message
            : 'Failed to create category.';
        throw new Error(message);
      }

      const createdData =
        'data' in result &&
        result.data &&
        typeof result.data === 'object' &&
        'id' in result.data
          ? (result.data as SkillCategoryItem)
          : null;

      setNewCategoryName('');
      setSuccessMessage('Skill category created successfully.');
      await loadSkillsData();
      if (createdData && isSkillModalOpen && !formValues.categoryId) {
        setSkillField('categoryId', createdData.id);
      }
    } catch (error: unknown) {
      setCategoryError(
        error instanceof Error ? error.message : 'Failed to create category.',
      );
    } finally {
      setCreatingCategory(false);
    }
  };

  const handleSaveCategoryEdit = async (categoryId: string) => {
    if (savingCategoryEdit) return;
    const trimmed = editingCategoryName.trim();
    if (trimmed.length < 2) {
      setCategoryError('Category name must be at least 2 characters.');
      return;
    }
    if (trimmed.length > 100) {
      setCategoryError('Category name must be at most 100 characters.');
      return;
    }

    setSavingCategoryEdit(true);
    setCategoryError('');
    try {
      const response = await fetch(`/api/skill-categories/${categoryId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed }),
      });
      const result: unknown = await response.json();
      if (
        !response.ok ||
        !result ||
        typeof result !== 'object' ||
        !('success' in result) ||
        result.success !== true
      ) {
        const message =
          result &&
          typeof result === 'object' &&
          'message' in result &&
          typeof result.message === 'string'
            ? result.message
            : 'Failed to update category.';
        throw new Error(message);
      }

      setEditingCategoryId(null);
      setEditingCategoryName('');
      setSuccessMessage('Skill category updated successfully.');
      await loadSkillsData();
    } catch (error: unknown) {
      setCategoryError(
        error instanceof Error ? error.message : 'Failed to update category.',
      );
    } finally {
      setSavingCategoryEdit(false);
    }
  };

  const handleDeleteCategory = async (categoryId: string) => {
    if (deletingCategoryId) return;
    setDeletingCategoryId(categoryId);
    setCategoryError('');
    try {
      const response = await fetch(`/api/skill-categories/${categoryId}`, {
        method: 'DELETE',
      });
      const result: unknown = await response.json();
      if (
        !response.ok ||
        !result ||
        typeof result !== 'object' ||
        !('success' in result) ||
        result.success !== true
      ) {
        const message =
          result &&
          typeof result === 'object' &&
          'message' in result &&
          typeof result.message === 'string'
            ? result.message
            : 'Failed to delete category.';
        throw new Error(message);
      }

      setConfirmDeleteCategoryId(null);
      if (selectedCategoryFilter === categoryId) {
        setSelectedCategoryFilter('ALL');
      }
      setSuccessMessage('Skill category deleted successfully.');
      await loadSkillsData();
    } catch (error: unknown) {
      setCategoryError(
        error instanceof Error ? error.message : 'Failed to delete category.',
      );
    } finally {
      setDeletingCategoryId(null);
    }
  };

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 text-slate-100 sm:p-6 lg:p-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">
            Content management
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Skills Management
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Manage technical skills, category groupings, and brand icons
            displayed on your portfolio.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setCategoryError('');
              setIsCategoryModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-violet-200 transition hover:bg-white/10"
          >
            <FolderTree className="h-4 w-4" aria-hidden="true" />
            Manage Categories
          </button>
          <button
            type="button"
            onClick={() => openCreateSkillModal()}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-400"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add New Skill
          </button>
        </div>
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
            onClick={() => void loadSkillsData()}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold hover:bg-white/10"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !loadError && categories.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter skills by category"
        >
          <button
            type="button"
            onClick={() => setSelectedCategoryFilter('ALL')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              selectedCategoryFilter === 'ALL'
                ? 'bg-[#DCCEFF] text-[#091A2F]'
                : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            All ({skills.length})
          </button>
          {categories.map((category) => {
            const count = skills.filter(
              (skill) => skill.categoryId === category.id,
            ).length;
            const active = selectedCategoryFilter === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setSelectedCategoryFilter(category.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#DCCEFF] text-[#091A2F]'
                    : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {category.name} ({count})
              </button>
            );
          })}
        </div>
      )}

      {loading ? (
        <div
          role="status"
          className="rounded-2xl border border-white/10 bg-[#0F172A] p-8 text-sm text-slate-400"
        >
          Loading skills...
        </div>
      ) : filteredSkills.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#0F172A]/80 px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-violet-300/20 bg-violet-300/10 text-violet-200">
            <Layers className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-white">
            {skills.length === 0
              ? 'No skills yet'
              : 'No skills in this category'}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            {categories.length === 0
              ? 'Create a skill category first, then add skills under that category.'
              : skills.length === 0
                ? 'Add your first technical skill to display it on the public homepage.'
                : 'Add a skill to this category or switch to All categories.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {categories.length === 0 ? (
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-violet-300/20 bg-violet-300/10 px-4 py-2 text-sm font-semibold text-violet-100 transition hover:bg-violet-300/15"
              >
                <FolderTree className="h-4 w-4" aria-hidden="true" />
                Create Category
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  openCreateSkillModal(
                    selectedCategoryFilter !== 'ALL'
                      ? selectedCategoryFilter
                      : undefined,
                  )
                }
                className="inline-flex items-center gap-2 rounded-lg border border-violet-300/20 bg-violet-300/10 px-4 py-2 text-sm font-semibold text-violet-100 transition hover:bg-violet-300/15"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add New Skill
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {filteredSkills.map((skill) => (
              <article
                key={skill.id}
                className="rounded-2xl border border-white/10 bg-[#0F172A] p-4 shadow-xl shadow-black/10"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#111C30]">
                      <SkillIcon
                        iconName={skill.iconName}
                        skillName={skill.name}
                        size={24}
                      />
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate text-base font-semibold text-white">
                        {skill.name}
                      </h2>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center rounded-full border border-violet-400/25 bg-violet-400/10 px-2.5 py-0.5 text-xs font-medium text-violet-200">
                          {skill.category?.name || 'Uncategorized'}
                        </span>
                        <code className="rounded bg-white/5 px-1.5 py-0.5 text-xs text-slate-400">
                          {skill.iconName}
                        </code>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex justify-end gap-2 border-t border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={() => openEditSkillModal(skill)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-violet-200 transition hover:bg-white/10"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError('');
                      setDeletingSkill(skill);
                    }}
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
                      Skill
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Category
                    </th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Icon Key
                    </th>
                    <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredSkills.map((skill) => (
                    <tr
                      key={skill.id}
                      className="transition hover:bg-white/[0.025]"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#111C30]">
                            <SkillIcon
                              iconName={skill.iconName}
                              skillName={skill.name}
                              size={22}
                            />
                          </div>
                          <span className="text-sm font-semibold text-white">
                            {skill.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center rounded-full border border-violet-400/25 bg-violet-400/10 px-3 py-1 text-xs font-medium text-violet-200">
                          {skill.category?.name || 'Uncategorized'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <code className="rounded-md border border-white/10 bg-[#111C30] px-2.5 py-1 text-xs text-slate-300">
                          {skill.iconName}
                        </code>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => openEditSkillModal(skill)}
                            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-violet-200 transition hover:bg-white/10"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError('');
                              setDeletingSkill(skill);
                            }}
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

      {isSkillModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeSkillModal();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="skill-modal-title"
            className="flex max-h-[88vh] min-h-0 w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0F172A] shadow-2xl shadow-black/40"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header className="sticky top-0 z-10 flex shrink-0 items-start justify-between gap-4 border-b border-white/10 bg-[#0F172A] px-5 py-5 sm:px-7">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">
                  Skills workspace
                </p>
                <h2
                  id="skill-modal-title"
                  className="mt-1 text-xl font-semibold text-white"
                >
                  {editingSkill ? 'Edit Skill' : 'Add New Skill'}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  {editingSkill
                    ? 'Update skill name, category assignment, and icon identifier.'
                    : 'Add a technology or tool to display on the homepage Skills section.'}
                </p>
              </div>
              <button
                type="button"
                onClick={closeSkillModal}
                disabled={savingSkill}
                aria-label="Close skill form"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            <form
              noValidate
              onSubmit={handleSaveSkill}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-7">
                {formError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200"
                  >
                    {formError}
                  </div>
                )}

                <section className="space-y-4">
                  <div className="border-b border-white/10 pb-3">
                    <h3 className={sectionTitleClassName}>
                      01 / Skill Details
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      Assign a category and display name.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="skill-category"
                          className={labelClassName}
                        >
                          Category <span className="text-violet-300">*</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setCategoryError('');
                            setIsCategoryModalOpen(true);
                          }}
                          className="text-xs font-medium text-violet-300 transition hover:text-violet-200"
                        >
                          + Manage categories
                        </button>
                      </div>
                      <select
                        ref={(element) => {
                          fieldRefs.current.categoryId = element;
                        }}
                        id="skill-category"
                        required
                        disabled={savingSkill}
                        aria-invalid={Boolean(fieldErrors.categoryId)}
                        aria-describedby={
                          fieldErrors.categoryId
                            ? 'categoryId-error'
                            : undefined
                        }
                        value={formValues.categoryId}
                        onChange={(event) =>
                          setSkillField('categoryId', event.target.value)
                        }
                        className={fieldClassName}
                      >
                        <option value="" className="bg-slate-900">
                          Select category
                        </option>
                        {categories.map((category) => (
                          <option
                            key={category.id}
                            value={category.id}
                            className="bg-slate-900"
                          >
                            {category.name}
                          </option>
                        ))}
                      </select>
                      {renderFieldError('categoryId')}
                      {categories.length === 0 && (
                        <p className="mt-1.5 text-xs text-amber-300">
                          No categories available yet. Create a category first.
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="skill-name" className={labelClassName}>
                        Skill Name <span className="text-violet-300">*</span>
                      </label>
                      <input
                        ref={(element) => {
                          fieldRefs.current.name = element;
                        }}
                        id="skill-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={100}
                        disabled={savingSkill}
                        aria-invalid={Boolean(fieldErrors.name)}
                        aria-describedby={
                          fieldErrors.name ? 'name-error' : undefined
                        }
                        value={formValues.name}
                        onChange={(event) =>
                          setSkillField('name', event.target.value)
                        }
                        placeholder="e.g. TypeScript"
                        className={fieldClassName}
                      />
                      {renderFieldError('name')}
                    </div>
                  </div>
                </section>

                <section className="space-y-4">
                  <div className="border-b border-white/10 pb-3">
                    <h3 className={sectionTitleClassName}>
                      02 / Icon Representation
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      Choose a built-in brand icon or enter a Simple Icons key /
                      `/icons/...` path.
                    </p>
                  </div>

                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#111C30]">
                      <SkillIcon
                        iconName={formValues.iconName}
                        skillName={formValues.name || 'Icon preview'}
                        size={30}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <label
                        htmlFor="skill-icon-name"
                        className={labelClassName}
                      >
                        Icon Identifier{' '}
                        <span className="text-violet-300">*</span>
                      </label>
                      <input
                        ref={(element) => {
                          fieldRefs.current.iconName = element;
                        }}
                        id="skill-icon-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={100}
                        disabled={savingSkill}
                        aria-invalid={Boolean(fieldErrors.iconName)}
                        aria-describedby={
                          fieldErrors.iconName ? 'iconName-error' : undefined
                        }
                        value={formValues.iconName}
                        onChange={(event) =>
                          setSkillField('iconName', event.target.value)
                        }
                        placeholder="e.g. typescript, nextdotjs, react"
                        className={fieldClassName}
                      />
                      {renderFieldError('iconName')}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#111C30]/70 p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Quick icon picker
                      </span>
                      <select
                        aria-label="Icon category"
                        value={iconCategory}
                        onChange={(e) => setIconCategory(e.target.value)}
                        className="min-w-0 rounded-lg bg-[#0F172A] p-2 text-xs text-slate-100"
                      >
                        <option value="">All categories</option>
                        {Object.keys(iconCategories).map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                      <div className="relative w-full sm:w-56">
                        <Search
                          className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
                          aria-hidden="true"
                        />
                        <input
                          type="search"
                          value={iconQuery}
                          onChange={(event) => setIconQuery(event.target.value)}
                          placeholder="Filter icons..."
                          aria-label="Filter icons"
                          className="w-full rounded-lg border border-white/10 bg-[#0F172A] py-1.5 pl-8 pr-3 text-xs text-slate-100 outline-none placeholder:text-slate-500 focus:border-violet-400"
                        />
                      </div>
                    </div>

                    <div className="mt-3 grid max-h-48 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-4">
                      {filteredIconOptions.map((option) => {
                        const isSelected =
                          resolveOption(formValues.iconName)?.key ===
                          option.key;
                        return (
                          <button
                            key={option.key}
                            aria-pressed={isSelected}
                            type="button"
                            disabled={savingSkill}
                            onClick={() => {
                              setSkillField('iconName', option.key);
                              if (!formValues.name.trim()) {
                                setSkillField('name', option.label);
                              }
                            }}
                            className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs transition focus-visible:ring-2 focus-visible:ring-violet-300 ${
                              isSelected
                                ? 'border-violet-400/60 bg-violet-400/15 text-violet-100'
                                : 'border-white/10 bg-[#0F172A] text-slate-300 hover:border-white/20 hover:bg-white/5'
                            }`}
                          >
                            <SkillIcon
                              iconName={option.key}
                              skillName={option.label}
                              size={16}
                            />
                            <span className="break-words min-w-0">
                              {option.label}
                              {option.concept && (
                                <small className="block">Concept</small>
                              )}
                            </span>
                          </button>
                        );
                      })}
                      {filteredIconOptions.length === 0 && (
                        <p className="col-span-full py-4 text-center text-xs text-slate-500">
                          No built-in icons match “{iconQuery}”. You can still
                          type a custom identifier above.
                        </p>
                      )}
                    </div>
                  </div>
                </section>
              </div>

              <footer className="sticky bottom-0 flex shrink-0 flex-col-reverse gap-3 border-t border-white/10 bg-[#0F172A] px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
                <button
                  type="button"
                  onClick={closeSkillModal}
                  disabled={savingSkill}
                  className="rounded-lg border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingSkill}
                  className="rounded-lg bg-violet-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingSkill
                    ? 'Saving...'
                    : editingSkill
                      ? 'Save Changes'
                      : 'Create Skill'}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {deletingSkill && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDeleteSkillDialog();
          }}
        >
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-skill-title"
            aria-describedby="delete-skill-description"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#0F172A] p-6 shadow-2xl shadow-black/50"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-red-300">
                  Confirm deletion
                </p>
                <h2
                  id="delete-skill-title"
                  className="mt-1 text-lg font-semibold text-white"
                >
                  Delete Skill?
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDeleteSkillDialog}
                disabled={deletingSkillLoading}
                aria-label="Close delete confirmation"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p
              id="delete-skill-description"
              className="mt-3 text-sm leading-relaxed text-slate-300"
            >
              Are you sure you want to delete{' '}
              <span className="font-semibold text-white">
                {deletingSkill.name}
              </span>
              {deletingSkill.category?.name ? (
                <>
                  {' '}
                  from{' '}
                  <span className="font-semibold text-violet-200">
                    {deletingSkill.category.name}
                  </span>
                </>
              ) : null}
              ? It will be removed from your public homepage Skills section.
            </p>

            {deleteError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200"
              >
                {deleteError}
              </div>
            )}

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                ref={cancelDeleteButtonRef}
                type="button"
                onClick={closeDeleteSkillDialog}
                disabled={deletingSkillLoading}
                className="rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDeleteSkill()}
                disabled={deletingSkillLoading}
                className="rounded-lg bg-red-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-red-950/30 transition hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingSkillLoading ? 'Deleting...' : 'Delete Skill'}
              </button>
            </div>
          </section>
        </div>
      )}

      {isCategoryModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeCategoryModal();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-modal-title"
            className="flex max-h-[85vh] min-h-0 w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0F172A] shadow-2xl shadow-black/50"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <header className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 px-5 py-5 sm:px-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">
                  Skill categories
                </p>
                <h2
                  id="category-modal-title"
                  className="mt-1 text-xl font-semibold text-white"
                >
                  Manage Categories
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Add, rename, or remove empty skill categories.
                </p>
              </div>
              <button
                type="button"
                onClick={closeCategoryModal}
                disabled={
                  creatingCategory ||
                  savingCategoryEdit ||
                  Boolean(deletingCategoryId)
                }
                aria-label="Close category manager"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
              <form
                noValidate
                onSubmit={handleCreateCategory}
                className="space-y-3"
              >
                <label htmlFor="new-skill-category" className={labelClassName}>
                  Add New Category
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    id="new-skill-category"
                    type="text"
                    minLength={2}
                    maxLength={100}
                    disabled={creatingCategory}
                    value={newCategoryName}
                    onChange={(event) => {
                      setNewCategoryName(event.target.value);
                      if (categoryError) setCategoryError('');
                    }}
                    placeholder="e.g. Backend, Database, DevOps"
                    className="block flex-1 rounded-lg border border-white/10 bg-[#111C30] px-4 py-2.5 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20 disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={creatingCategory}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-violet-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-400 disabled:opacity-60"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {creatingCategory ? 'Adding...' : 'Add'}
                  </button>
                </div>
              </form>

              {categoryError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200"
                >
                  {categoryError}
                </div>
              )}

              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Existing Categories ({categories.length})
                </h3>
                {categories.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/15 bg-[#111C30]/50 p-6 text-center text-sm text-slate-400">
                    No skill categories yet. Add one above to get started.
                  </div>
                ) : (
                  <ul className="divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10 bg-[#111C30]/60">
                    {categories.map((category) => {
                      const assignedCount = skills.filter(
                        (s) => s.categoryId === category.id,
                      ).length;
                      const isEditing = editingCategoryId === category.id;
                      const isConfirmingDelete =
                        confirmDeleteCategoryId === category.id;

                      return (
                        <li key={category.id} className="p-3.5">
                          {isEditing ? (
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                              <input
                                type="text"
                                value={editingCategoryName}
                                onChange={(event) =>
                                  setEditingCategoryName(event.target.value)
                                }
                                disabled={savingCategoryEdit}
                                aria-label="Edit category name"
                                className="flex-1 rounded-lg border border-white/10 bg-[#0F172A] px-3 py-2 text-sm text-slate-100 outline-none focus:border-violet-400"
                              />
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    void handleSaveCategoryEdit(category.id)
                                  }
                                  disabled={savingCategoryEdit}
                                  className="rounded-lg bg-violet-500 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-400 disabled:opacity-60"
                                >
                                  {savingCategoryEdit ? 'Saving...' : 'Save'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingCategoryId(null);
                                    setEditingCategoryName('');
                                    setCategoryError('');
                                  }}
                                  disabled={savingCategoryEdit}
                                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div>
                                <p className="text-sm font-medium text-white">
                                  {category.name}
                                </p>
                                <p className="text-xs text-slate-400">
                                  {assignedCount}{' '}
                                  {assignedCount === 1 ? 'skill' : 'skills'}
                                </p>
                              </div>

                              {isConfirmingDelete ? (
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleDeleteCategory(category.id)
                                    }
                                    disabled={
                                      deletingCategoryId === category.id
                                    }
                                    className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-400 disabled:opacity-60"
                                  >
                                    {deletingCategoryId === category.id
                                      ? 'Deleting...'
                                      : 'Confirm'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setConfirmDeleteCategoryId(null)
                                    }
                                    disabled={
                                      deletingCategoryId === category.id
                                    }
                                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setCategoryError('');
                                      setConfirmDeleteCategoryId(null);
                                      setEditingCategoryId(category.id);
                                      setEditingCategoryName(category.name);
                                    }}
                                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-white/10"
                                  >
                                    Rename
                                  </button>
                                  <button
                                    type="button"
                                    disabled={assignedCount > 0}
                                    title={
                                      assignedCount > 0
                                        ? 'Reassign or delete assigned skills before deleting this category.'
                                        : 'Delete category'
                                    }
                                    onClick={() => {
                                      setCategoryError('');
                                      setConfirmDeleteCategoryId(category.id);
                                    }}
                                    className="rounded-lg border border-red-400/15 bg-red-500/5 px-3 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
                                  >
                                    Delete
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>

            <footer className="flex shrink-0 justify-end border-t border-white/10 px-5 py-4 sm:px-6">
              <button
                type="button"
                onClick={closeCategoryModal}
                className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/10"
              >
                Done
              </button>
            </footer>
          </section>
        </div>
      )}
    </main>
  );
}
