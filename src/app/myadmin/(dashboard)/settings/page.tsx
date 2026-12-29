'use client';

import { UPLOAD_FILE_MAX_BYTES } from '@/lib/upload-limits';
import { isCvUploadData, readUploadResponse } from '@/lib/upload-response';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, FileText, Layout, Loader2, Mail, Settings, Share2, Upload, AlertTriangle } from 'lucide-react';

interface CvRecord {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  uploadedAt: string;
}

interface SiteSettingsValues {
  brandName: string;
  tagline: string;
  description: string;
  email: string;
  instagramUrl: string;
  linkedinUrl: string;
  githubUrl: string;
}

const emptySiteSettingsValues: SiteSettingsValues = {
  brandName: '',
  tagline: '',
  description: '',
  email: '',
  instagramUrl: '',
  linkedinUrl: '',
  githubUrl: '',
};

const fieldClassName =
  'mt-2 block w-full rounded-lg border border-white/10 bg-[#111C30] px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20 disabled:cursor-not-allowed disabled:opacity-60';
const labelClassName = 'block text-sm font-medium text-slate-200';

export default function SettingsAdminPage() {
  const [cvs, setCvs] = useState<CvRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editTarget, setEditTarget] = useState<CvRecord | null>(null);
  const [editFileName, setEditFileName] = useState('');
  const [editFile, setEditFile] = useState<File | null>(null);
  const [editSaving, setEditSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CvRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const uploadInputRef = useRef<HTMLInputElement>(null);

  const [siteSettingsLoading, setSiteSettingsLoading] = useState(true);
  const [settingsValues, setSettingsValues] = useState<SiteSettingsValues>(emptySiteSettingsValues);
  const [settingsSaving, setSettingsSaving] = useState(false);

  const loadSiteSettings = useCallback(async () => {
    setSiteSettingsLoading(true);
    setError('');
    try {
      const res = await fetch('/api/settings', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('Failed to load site settings.');
      }
      const data = await res.json();
      setSettingsValues({
        brandName: data.brandName ?? '',
        tagline: data.tagline ?? '',
        description: data.description ?? '',
        email: data.email ?? '',
        instagramUrl: data.instagramUrl ?? '',
        linkedinUrl: data.linkedinUrl ?? '',
        githubUrl: data.githubUrl ?? '',
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load site settings.');
    } finally {
      setSiteSettingsLoading(false);
    }
  }, []);

  const handleSettingsChange =
    (key: keyof SiteSettingsValues) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setSettingsValues((prev) => ({ ...prev, [key]: e.target.value }));
    };

  const handleSettingsSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSaving(true);
    setError('');
    setNotice('');
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settingsValues),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Update failed');
      setNotice('Site settings updated successfully.');
      await loadSiteSettings();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update site settings.');
    } finally {
      setSettingsSaving(false);
    }
  };

  const loadState = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/cv?scope=admin', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('Failed to load CV data.');
      }
      const data = await res.json();
      setCvs(data.data || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load CV data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadState();
      void loadSiteSettings();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadState, loadSiteSettings]);

  useEffect(() => {
    if (!deleteTarget) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDeleteTarget(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [deleteTarget]);

  const formatFileSize = (bytes: number) => {
    if (!Number.isFinite(bytes) || bytes <= 0) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fileInput = uploadInputRef.current;
    const file = fileInput?.files?.[0];
    if (!file) {
      setError('Select a PDF file to upload.');
      return;
    }
    if (file.size > UPLOAD_FILE_MAX_BYTES) {
      setError('PDF must be 4 MiB or smaller.');
      setNotice('');
      return;
    }
    setUploading(true);
    setError('');
    setNotice('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/cv', {
        method: 'POST',
        body: formData,
      });
      await readUploadResponse(res, isCvUploadData, 'Failed to upload CV.');
      setNotice('CV uploaded successfully.');
      if (fileInput) fileInput.value = '';
      await loadState();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to upload CV.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    setNotice('');
    try {
      const res = await fetch(`/api/cv/${deleteTarget.id}`, { method: 'DELETE' });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || 'Delete failed');
      setNotice('CV deleted successfully.');
      setDeleteTarget(null);
      await loadState();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete CV.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleEditSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    if (editFile && editFile.size > UPLOAD_FILE_MAX_BYTES) {
      setError('PDF must be 4 MiB or smaller.');
      setNotice('');
      return;
    }
    setEditSaving(true);
    setError('');
    setNotice('');
    try {
      const formData = new FormData();
      formData.append('fileName', editFileName);
      if (editFile) formData.append('file', editFile);
      const res = await fetch(`/api/cv/${editTarget.id}`, {
        method: 'PUT',
        body: formData,
      });
      const result = await readUploadResponse(res, isCvUploadData, 'Failed to update CV.');
      setNotice(result.warning ? `CV updated successfully. ${result.warning}` : 'CV updated successfully.');
      setEditTarget(null);
      setEditFileName('');
      setEditFile(null);
      await loadState();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update CV.');
    } finally {
      setEditSaving(false);
    }
  };

  return (
    <main className="mx-auto max-w-5xl space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Configuration</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">Settings</h1>
        <p className="mt-2 text-sm text-slate-400">
          Manage site branding, contact channels, social links, and multiple CV PDF files.
        </p>
      </header>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError('')}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold hover:bg-white/10"
          >
            Dismiss
          </button>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold hover:bg-white/10"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="space-y-6">
        <section className="space-y-4 rounded-2xl border border-white/10 bg-[#0F172A] p-6 shadow-xl shadow-black/10">
          <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
            <Layout className="h-4 w-4 text-violet-300" aria-hidden="true" />
            <h2 className="text-base font-semibold text-white">Site Settings — Brand Identity</h2>
          </div>

          {siteSettingsLoading ? (
            <p className="text-sm text-slate-400">Loading site settings...</p>
          ) : (
            <form onSubmit={handleSettingsSave} className="space-y-3">
              <div>
                <label className={labelClassName} htmlFor="brand-name">
                  Brand name
                </label>
                <input
                  id="brand-name"
                  value={settingsValues.brandName}
                  onChange={handleSettingsChange('brandName')}
                  required
                  className={fieldClassName}
                />
              </div>
              <div>
                <label className={labelClassName} htmlFor="tagline">
                  Tagline
                </label>
                <input
                  id="tagline"
                  value={settingsValues.tagline}
                  onChange={handleSettingsChange('tagline')}
                  required
                  className={fieldClassName}
                />
              </div>
              <div>
                <label className={labelClassName} htmlFor="description">
                  Footer description
                </label>
                <textarea
                  id="description"
                  rows={3}
                  value={settingsValues.description}
                  onChange={handleSettingsChange('description')}
                  className={fieldClassName}
                />
              </div>
              <div className="flex gap-3 pt-1">
                <button
                  type="submit"
                  disabled={settingsSaving}
                  className="flex-1 rounded-lg border border-primary bg-primary px-3 py-2 text-sm font-medium text-primary-foreground shadow-lg transition-all hover:opacity-95 disabled:opacity-50"
                >
                  {settingsSaving ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </form>
          )}
        </section>

        <section className="space-y-4 rounded-2xl border border-white/10 bg-[#0F172A] p-6 shadow-xl shadow-black/10">
          <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
            <Mail className="h-4 w-4 text-violet-300" aria-hidden="true" />
            <h2 className="text-base font-semibold text-white">Site Settings — Contact Information</h2>
          </div>

          {siteSettingsLoading ? (
            <p className="text-sm text-slate-400">Loading site settings...</p>
          ) : (
            <form onSubmit={handleSettingsSave} className="space-y-3">
              <div>
                <label className={labelClassName} htmlFor="email">
                  Contact email
                </label>
                <input
                  id="email"
                  type="email"
                  value={settingsValues.email}
                  onChange={handleSettingsChange('email')}
                  className={fieldClassName}
                />
              </div>
              <div className="flex gap-3 pt-1">
                <button
                  type="submit"
                  disabled={settingsSaving}
                  className="flex-1 rounded-lg border border-primary bg-primary px-3 py-2 text-sm font-medium text-primary-foreground shadow-lg transition-all hover:opacity-95 disabled:opacity-50"
                >
                  {settingsSaving ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </form>
          )}
        </section>

        <section className="space-y-4 rounded-2xl border border-white/10 bg-[#0F172A] p-6 shadow-xl shadow-black/10">
          <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
            <Share2 className="h-4 w-4 text-violet-300" aria-hidden="true" />
            <h2 className="text-base font-semibold text-white">Site Settings — Social Media</h2>
          </div>

          {siteSettingsLoading ? (
            <p className="text-sm text-slate-400">Loading site settings...</p>
          ) : (
            <form onSubmit={handleSettingsSave} className="space-y-3">
              <div>
                <label className={labelClassName} htmlFor="instagram-url">
                  Instagram URL
                </label>
                <input
                  id="instagram-url"
                  type="url"
                  value={settingsValues.instagramUrl}
                  onChange={handleSettingsChange('instagramUrl')}
                  className={fieldClassName}
                />
              </div>
              <div>
                <label className={labelClassName} htmlFor="linkedin-url">
                  LinkedIn URL
                </label>
                <input
                  id="linkedin-url"
                  type="url"
                  value={settingsValues.linkedinUrl}
                  onChange={handleSettingsChange('linkedinUrl')}
                  className={fieldClassName}
                />
              </div>
              <div>
                <label className={labelClassName} htmlFor="github-url">
                  GitHub URL
                </label>
                <input
                  id="github-url"
                  type="url"
                  value={settingsValues.githubUrl}
                  onChange={handleSettingsChange('githubUrl')}
                  className={fieldClassName}
                />
              </div>
              <div className="flex gap-3 pt-1">
                <button
                  type="submit"
                  disabled={settingsSaving}
                  className="flex-1 rounded-lg border border-primary bg-primary px-3 py-2 text-sm font-medium text-primary-foreground shadow-lg transition-all hover:opacity-95 disabled:opacity-50"
                >
                  {settingsSaving ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="space-y-4 rounded-2xl border border-white/10 bg-[#0F172A] p-6 shadow-xl shadow-black/10">
          <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
            <FileText className="h-4 w-4 text-violet-300" aria-hidden="true" />
            <h2 className="text-base font-semibold text-white">Curriculum Vitae (CV)</h2>
          </div>

          {loading ? (
            <p className="text-sm text-slate-400">Loading CV list...</p>
          ) : cvs.length === 0 ? (
            <p className="text-sm text-slate-400">No CV records stored yet.</p>
          ) : (
            <ul className="space-y-3">
              {cvs.map((c) => (
                <li key={c.id} className="rounded-xl border border-white/5 bg-[#111C30]/70 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <h3 className="font-medium text-white">{c.fileName}</h3>
                      <p className="text-xs text-slate-400">
                        {formatFileSize(c.fileSize)} • Uploaded:{' '}
                        {c.uploadedAt
                          ? new Date(c.uploadedAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              timeZone: 'UTC',
                            })
                          : '—'}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      {c.fileUrl && (
                        <a
                          href={c.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-white/10"
                        >
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          Open
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditTarget(c);
                        setEditFileName(c.fileName);
                        setEditFile(null);
                      }}
                      className="rounded border border-white/10 bg-white/5 px-2 py-1 text-xs text-slate-300 hover:bg-white/10"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(c)}
                      className="rounded border border-red-500/40 bg-red-500/10 px-2 py-1 text-xs text-red-300 hover:bg-red-500/20"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={handleUpload} className="mt-4 space-y-3 border-t border-white/10 pt-4">
            <div>
              <label className="mb-1 block text-sm text-slate-300" htmlFor="cv-upload">
                Upload CV (PDF only, max 4 MiB)
              </label>
              <input
                id="cv-upload"
                ref={uploadInputRef}
                type="file"
                accept="application/pdf"
                disabled={uploading}
                className="w-full rounded border border-white/10 bg-white/5 px-3 py-2 text-sm text-white file:mr-3 file:rounded file:border-0 file:bg-white/10 file:px-3 file:py-1 file:text-xs file:text-white"
              />
            </div>
            <button
              type="submit"
              disabled={uploading}
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-violet-200 hover:bg-white/10 disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Upload CV
                </>
              )}
            </button>
          </form>
        </section>

        {editTarget ? (
          <section className="space-y-4 rounded-2xl border border-white/10 bg-[#0F172A] p-6 shadow-xl shadow-black/10">
            <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
              <Settings className="h-4 w-4 text-violet-300" aria-hidden="true" />
              <h2 className="text-base font-semibold text-white">Edit CV</h2>
            </div>

            <form onSubmit={handleEditSave} className="space-y-3">
              <div>
                <label className="mb-1 block text-sm text-slate-300" htmlFor="edit-name">
                  Display name
                </label>
                <input
                  id="edit-name"
                  value={editFileName}
                  onChange={(e) => setEditFileName(e.target.value)}
                  required
                  className="w-full rounded border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-violet-300 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-slate-300" htmlFor="edit-file">
                  Replace PDF (optional, max 4 MiB)
                </label>
                <input
                  id="edit-file"
                  type="file"
                  accept="application/pdf"
                  disabled={editSaving}
                  onChange={(e) => setEditFile(e.target.files?.[0] ?? null)}
                  className="w-full rounded border border-white/10 bg-white/5 px-3 py-2 text-sm text-white file:mr-3 file:rounded file:border-0 file:bg-white/10 file:px-3 file:py-1 file:text-xs file:text-white"
                />
              </div>
              <div className="flex gap-3 pt-1">
                <button
                  type="submit"
                  disabled={editSaving}
                  className="flex-1 rounded-lg border border-primary bg-primary px-3 py-2 text-sm font-medium text-primary-foreground shadow-lg transition-all hover:opacity-95 disabled:opacity-50"
                >
                  {editSaving ? 'Saving...' : 'Save changes'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditTarget(null);
                    setEditFileName('');
                    setEditFile(null);
                  }}
                  className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        ) : (
          <section className="space-y-4 rounded-2xl bg-[#0F172A] p-6 shadow-xl shadow-black/10">
            <div className="flex items-center gap-2.5 border-b border-white/10 pb-3">
              <Settings className="h-4 w-4 text-violet-300" aria-hidden="true" />
              <h2 className="text-base font-semibold text-white">Managed Configuration Scope</h2>
            </div>

            <div className="space-y-3 text-sm text-slate-300">
              <p className="leading-relaxed text-slate-400">
                Global profile, social URLs, and contact info are managed in their dedicated CMS sections.
              </p>
                <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href="/myadmin/hero"
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-violet-200 hover:bg-white/10"
                >
                  Hero & Social Links
                </Link>
                <Link
                  href="/myadmin/about"
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-violet-200 hover:bg-white/10"
                >
                  About & Email
                </Link>
                <Link
                  href="/myadmin/contact"
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-violet-200 hover:bg-white/10"
                >
                  Contact Overview
                </Link>
              </div>
            </div>
          </section>
        )}
      </div>

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-cv-title"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-[#0F172A] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="rounded-full border border-red-500/30 bg-red-500/10 p-2.5">
                <AlertTriangle className="h-5 w-5 text-red-300" aria-hidden="true" />
              </div>
              <h2 id="delete-cv-title" className="text-base font-semibold text-white">
                Delete this CV?
              </h2>
            </div>
              <p className="mt-3 break-words text-sm text-slate-400">
                {deleteTarget.fileName} will be permanently removed from storage. This action cannot be undone.
              </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => void handleDeleteConfirm()}
                disabled={deleting}
                className="flex-1 rounded-lg border border-red-500/40 bg-red-500/20 px-3 py-2 text-sm font-semibold text-red-200 hover:bg-red-500/30 disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm font-semibold text-slate-300 hover:bg-white/10 disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
