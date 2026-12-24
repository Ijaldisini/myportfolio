'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';

interface Certificate {
  id: string;
  title: string;
  slug: string;
  issuer: string;
  issueDate: string;
  certificateImageUrl: string;
}

const fieldClassName =
  'mt-2 block w-full rounded-lg border border-white/10 bg-[#111C30] px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20 disabled:cursor-not-allowed disabled:opacity-60';
const labelClassName = 'block text-sm font-medium text-slate-200';
const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp'];
const maxImageSize = 5 * 1024 * 1024;

const toDateInputValue = (value: string): string => {
  const match = value.match(/^\d{4}-\d{2}-\d{2}/);
  return match?.[0] ?? '';
};

const formatIssueDate = (value: string): string => {
  const dateValue = toDateInputValue(value);
  if (!dateValue) return '—';
  const [year, month, day] = dateValue.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(year, month - 1, day)));
};

const slugify = (value: string): string =>
  value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const isSafeCertificateImageUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:'
      && url.hostname.endsWith('.supabase.co')
      && /^\/storage\/v1\/object\/public\/(portfolio|certificates)\/.+/.test(url.pathname);
  } catch {
    return false;
  }
};

const certificateFieldLabels: Record<string, string> = {
  title: 'Certificate title',
  slug: 'Slug',
  issuer: 'Issuer',
  issueDate: 'Issue date',
  certificateImageUrl: 'Certificate image',
};

const getCertificateFieldError = (field: string, value: string, hasSelectedImage = false): string | undefined => {
  const trimmed = value.trim();
  if (field === 'title' || field === 'slug' || field === 'issuer') {
    if (trimmed.length < 3) return `${certificateFieldLabels[field]} minimal 3 karakter.`;
    if (trimmed.length > 100) return `${certificateFieldLabels[field]} maksimal 100 karakter.`;
  }
  if (field === 'issueDate') {
    if (!trimmed) return 'Tanggal terbit wajib diisi.';
    const date = new Date(`${trimmed}T00:00:00.000Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== trimmed) {
      return 'Masukkan tanggal terbit yang valid.';
    }
  }
  if (field === 'certificateImageUrl') {
    if (hasSelectedImage) return undefined;
    if (!trimmed) return 'Gambar sertifikat wajib dipilih.';
    if (!isSafeCertificateImageUrl(trimmed)) return 'URL gambar sertifikat tidak valid.';
  }
  return undefined;
};

export default function CertificatesAdminPage() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCertificate, setEditingCertificate] = useState<Certificate | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [issuer, setIssuer] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const imagePreviewRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const modalBodyRef = useRef<HTMLDivElement>(null);
  const fieldRefs = useRef<Record<string, HTMLElement | null>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const clearLocalPreview = useCallback(() => {
    if (imagePreviewRef.current) URL.revokeObjectURL(imagePreviewRef.current);
    imagePreviewRef.current = null;
    setImagePreview(null);
    setImageFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  useEffect(() => () => {
    if (imagePreviewRef.current) URL.revokeObjectURL(imagePreviewRef.current);
  }, []);

  const loadCertificates = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const response = await fetch('/api/certificates', { cache: 'no-store' });
      const data: unknown = await response.json();
      if (!response.ok) {
        const message = data && typeof data === 'object' && 'message' in data && typeof data.message === 'string'
          ? data.message
          : 'Gagal memuat sertifikat.';
        throw new Error(message);
      }
      const rows = Array.isArray(data)
        ? data
        : data && typeof data === 'object' && 'data' in data && Array.isArray(data.data)
          ? data.data
          : null;
      if (!rows) throw new Error('Format response sertifikat tidak valid.');
      setCertificates(rows as Certificate[]);
    } catch (error: unknown) {
      setLoadError(error instanceof Error ? error.message : 'Gagal memuat sertifikat.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadCertificates(), 0);
    return () => window.clearTimeout(timer);
  }, [loadCertificates]);

  const closeModal = useCallback(() => {
    if (saving || uploading) return;
    clearLocalPreview();
    setIsModalOpen(false);
    setEditingCertificate(null);
    setFormError('');
  }, [clearLocalPreview, saving, uploading]);

  useEffect(() => {
    if (!isModalOpen) return;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', closeOnEscape);
    fieldRefs.current.title?.focus();
    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [closeModal, isModalOpen]);

  const openCreate = () => {
    clearLocalPreview();
    setEditingCertificate(null);
    setFieldErrors({});
    setTitle('');
    setSlug('');
    setIssuer('');
    setIssueDate('');
    setImageUrl('');
    setFormError('');
    setIsModalOpen(true);
  };

  const openEdit = (certificate: Certificate) => {
    clearLocalPreview();
    setEditingCertificate(certificate);
    setFieldErrors({});
    setTitle(certificate.title);
    setSlug(certificate.slug);
    setIssuer(certificate.issuer);
    setIssueDate(toDateInputValue(certificate.issueDate));
    setImageUrl(certificate.certificateImageUrl);
    setFormError('');
    setIsModalOpen(true);
  };

  const setFormField = (field: 'title' | 'slug' | 'issuer' | 'issueDate', value: string) => {
    if (field === 'title') setTitle(value);
    if (field === 'slug') setSlug(value);
    if (field === 'issuer') setIssuer(value);
    if (field === 'issueDate') setIssueDate(value);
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

  const renderFieldError = (field: string) => fieldErrors[field]
    ? <p id={`${field}-error`} role="alert" className="mt-1.5 text-xs text-red-300">{fieldErrors[field]}</p>
    : null;

  const validateForm = () => {
    const values: Record<string, string> = {
      title,
      slug,
      issuer,
      issueDate,
      certificateImageUrl: imageUrl,
    };
    const nextErrors: Record<string, string> = {};
    for (const field of Object.keys(certificateFieldLabels)) {
      const message = getCertificateFieldError(field, values[field] ?? '', field === 'certificateImageUrl' && Boolean(imageFile));
      if (message) nextErrors[field] = message;
    }
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setFormError('Periksa field yang ditandai sebelum menyimpan.');
      focusFirstFieldError(nextErrors);
      return false;
    }
    return true;
  };

  const applyApiFieldErrors = (issues: unknown) => {
    if (!Array.isArray(issues)) return false;
    const nextErrors: Record<string, string> = {};
    for (const issue of issues) {
      if (!issue || typeof issue !== 'object' || !('path' in issue) || !Array.isArray(issue.path)) continue;
      const field = issue.path[0];
      if (typeof field !== 'string' || nextErrors[field]) continue;
      const message = 'message' in issue && typeof issue.message === 'string' ? issue.message : 'Nilai tidak valid.';
      const currentValues: Record<string, string> = {
        title,
        slug,
        issuer,
        issueDate,
        certificateImageUrl: imageUrl,
      };
      nextErrors[field] = getCertificateFieldError(field, currentValues[field] ?? '', field === 'certificateImageUrl' && Boolean(imageFile)) ?? `${certificateFieldLabels[field] ?? 'Field'}: ${message}`;
    }
    setFieldErrors(nextErrors);
    focusFirstFieldError(nextErrors);
    return Object.keys(nextErrors).length > 0;
  };

  const selectImage = (file?: File) => {
    if (!file) return;
    if (!allowedImageTypes.includes(file.type)) {
      setFormError('Pilih gambar JPG, PNG, atau WEBP.');
      setFieldErrors((current) => ({ ...current, certificateImageUrl: 'Pilih gambar JPG, PNG, atau WEBP.' }));
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (file.size > maxImageSize) {
      setFormError('Ukuran gambar maksimal 5 MB.');
      setFieldErrors((current) => ({ ...current, certificateImageUrl: 'Ukuran gambar maksimal 5 MB.' }));
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    clearLocalPreview();
    const preview = URL.createObjectURL(file);
    imagePreviewRef.current = preview;
    setImageFile(file);
    setImagePreview(preview);
    setFieldErrors((current) => {
      if (!current.certificateImageUrl) return current;
      const next = { ...current };
      delete next.certificateImageUrl;
      return next;
    });
    setFormError('');
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    selectImage(event.dataTransfer.files[0]);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving || uploading) return;
    setFormError('');
    if (!validateForm()) return;

    setSaving(true);
    try {
      let certificateImageUrl = imageUrl;
      if (imageFile) {
        setUploading(true);
        const uploadData = new FormData();
        uploadData.append('file', imageFile);
        uploadData.append('purpose', 'certificate-image');
        const uploadResponse = await fetch('/api/upload', { method: 'POST', body: uploadData });
        const uploadResult = await uploadResponse.json();
        if (!uploadResponse.ok || !uploadResult.success || typeof uploadResult.data !== 'string') {
          throw new Error(uploadResult.message || 'Gagal upload gambar sertifikat.');
        }
        certificateImageUrl = uploadResult.data;
      }

      const payload = {
        title: title.trim(),
        slug: slug.trim(),
        issuer: issuer.trim(),
        issueDate,
        certificateImageUrl,
      };
      const url = editingCertificate ? `/api/certificates/${editingCertificate.id}` : '/api/certificates';
      const response = await fetch(url, {
        method: editingCertificate ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result: unknown = await response.json();
      if (!response.ok || !result || typeof result !== 'object' || !('success' in result) || result.success !== true) {
        const responseData = result && typeof result === 'object' ? result as { message?: string; issues?: unknown } : null;
        if (responseData && applyApiFieldErrors(responseData.issues)) {
          setFormError('Periksa field yang ditandai sebelum menyimpan.');
          return;
        }
        throw new Error(responseData?.message || 'Gagal menyimpan sertifikat.');
      }

      clearLocalPreview();
      setIsModalOpen(false);
      setEditingCertificate(null);
      setSuccessMessage(editingCertificate ? 'Sertifikat berhasil diperbarui.' : 'Sertifikat berhasil dibuat.');
      await loadCertificates();
    } catch (error: unknown) {
      setFormError(error instanceof Error ? error.message : 'Gagal menyimpan sertifikat.');
    } finally {
      setUploading(false);
      setSaving(false);
    }
  };

  const deleteCertificate = async (certificate: Certificate) => {
    if (!window.confirm(`Hapus sertifikat “${certificate.title}”? File gambar tidak ikut dihapus.`)) return;
    setSuccessMessage('');
    try {
      const response = await fetch(`/api/certificates/${certificate.id}`, { method: 'DELETE' });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Gagal menghapus sertifikat.');
      setSuccessMessage('Sertifikat berhasil dihapus. File gambar tetap aman di Storage.');
      await loadCertificates();
    } catch (error: unknown) {
      setLoadError(error instanceof Error ? error.message : 'Gagal menghapus sertifikat.');
    }
  };

  const displayedPreview = imagePreview || imageUrl;

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 text-slate-100 sm:p-6 lg:p-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Content management</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">Certificates Management</h1>
          <p className="mt-2 text-sm text-slate-400">Kelola sertifikat yang tampil pada portfolio publik.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-violet-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-400"
        >
          Add Certificate
        </button>
      </header>

      {successMessage && <div role="status" className="rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{successMessage}</div>}
      {loadError && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          <span>{loadError}</span>
          <button type="button" onClick={() => void loadCertificates()} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold hover:bg-white/10">Retry</button>
        </div>
      )}

      {loading ? (
        <div role="status" className="rounded-2xl border border-white/10 bg-[#0F172A] p-8 text-sm text-slate-400">Loading certificates...</div>
      ) : certificates.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#0F172A]/80 px-6 py-14 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-violet-300/20 bg-violet-300/10 text-lg text-violet-200">C</div>
          <h2 className="mt-4 text-lg font-semibold text-white">Belum ada sertifikat</h2>
          <p className="mt-1 text-sm text-slate-400">Tambahkan sertifikat pertama untuk ditampilkan pada portfolio.</p>
          <button type="button" onClick={openCreate} className="mt-5 rounded-lg border border-violet-300/20 bg-violet-300/10 px-4 py-2 text-sm font-semibold text-violet-100 hover:bg-violet-300/15">Add Certificate</button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0F172A] shadow-xl shadow-black/10">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/10">
              <thead className="bg-white/[0.03]">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">Certificate</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">Issuer</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">Issued</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-400">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {certificates.map((certificate) => (
                  <tr key={certificate.id} className="transition hover:bg-white/[0.025]">
                    <td className="px-4 py-4">
                      <div className="flex min-w-64 items-center gap-3">
                        <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-gradient-to-br from-violet-900/40 to-slate-900">
                          {isSafeCertificateImageUrl(certificate.certificateImageUrl) ? (
                            <Image src={certificate.certificateImageUrl} alt={certificate.title} fill sizes="80px" className="object-cover" />
                          ) : <span className="absolute inset-0 grid place-items-center text-xs text-violet-200">Cert</span>}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">{certificate.title}</p>
                          <p className="mt-1 truncate text-xs text-slate-500">{certificate.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-slate-300">{certificate.issuer}</td>
                    <td className="px-4 py-4 text-sm text-slate-400">{formatIssueDate(certificate.issueDate)}</td>
                    <td className="px-4 py-4 text-right">
                      <div className="inline-flex gap-2">
                        <button type="button" onClick={() => openEdit(certificate)} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-violet-200 hover:bg-white/10">Edit</button>
                        <button type="button" onClick={() => void deleteCertificate(certificate)} className="rounded-lg border border-red-400/15 bg-red-500/5 px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/10">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-sm sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget) closeModal(); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="certificate-modal-title" className="flex max-h-[88vh] min-h-0 w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0F172A] shadow-2xl shadow-black/40">
            <header className="sticky top-0 z-10 flex shrink-0 items-start justify-between gap-4 border-b border-white/10 bg-[#0F172A] px-5 py-5 sm:px-7">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Certificate workspace</p>
                <h2 id="certificate-modal-title" className="mt-1 text-xl font-semibold text-white">{editingCertificate ? 'Edit Certificate' : 'Create Certificate'}</h2>
                <p className="mt-1 text-sm text-slate-400">Atur informasi dan artwork certificate.</p>
              </div>
              <button type="button" onClick={closeModal} disabled={saving} aria-label="Close certificate form" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 disabled:opacity-50">×</button>
            </header>

            <form noValidate onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
              <div ref={modalBodyRef} className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-7">
                {formError && <div role="alert" className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">{formError}</div>}

                <section className="space-y-4">
                  <div className="border-b border-white/10 pb-3">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">01 / Basic information</h3>
                    <p className="mt-1 text-sm text-slate-400">Data utama sertifikat dan identitas penerbit.</p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label htmlFor="certificate-title" className={labelClassName}>Certificate title <span className="text-violet-300">*</span></label>
                      <input ref={(element) => { fieldRefs.current.title = element; }} id="certificate-title" required minLength={3} maxLength={100} aria-invalid={Boolean(fieldErrors.title)} aria-describedby={fieldErrors.title ? 'title-error' : undefined} value={title} onChange={(event) => { const value = event.target.value; setTitle(value); if (!editingCertificate) setSlug(slugify(value)); setFieldErrors((current) => { const next = { ...current }; delete next.title; return next; }); }} placeholder="e.g. Cloud Developer Certification" className={fieldClassName} />
                      {renderFieldError('title')}
                    </div>
                    <div>
                      <label htmlFor="certificate-slug" className={labelClassName}>Slug <span className="text-violet-300">*</span></label>
                      <input ref={(element) => { fieldRefs.current.slug = element; }} id="certificate-slug" required minLength={3} maxLength={100} aria-invalid={Boolean(fieldErrors.slug)} aria-describedby={fieldErrors.slug ? 'slug-error' : undefined} value={slug} onChange={(event) => setFormField('slug', event.target.value)} placeholder="cloud-developer-certification" className={fieldClassName} />
                      {renderFieldError('slug')}
                    </div>
                    <div>
                      <label htmlFor="certificate-issuer" className={labelClassName}>Issuer <span className="text-violet-300">*</span></label>
                      <input ref={(element) => { fieldRefs.current.issuer = element; }} id="certificate-issuer" required minLength={3} maxLength={100} aria-invalid={Boolean(fieldErrors.issuer)} aria-describedby={fieldErrors.issuer ? 'issuer-error' : undefined} value={issuer} onChange={(event) => setFormField('issuer', event.target.value)} placeholder="Organization name" className={fieldClassName} />
                      {renderFieldError('issuer')}
                    </div>
                    <div>
                      <label htmlFor="certificate-issue-date" className={labelClassName}>Issue date <span className="text-violet-300">*</span></label>
                      <input ref={(element) => { fieldRefs.current.issueDate = element; }} id="certificate-issue-date" type="date" required aria-invalid={Boolean(fieldErrors.issueDate)} aria-describedby={fieldErrors.issueDate ? 'issueDate-error' : undefined} value={issueDate} onChange={(event) => setFormField('issueDate', event.target.value)} className={fieldClassName} />
                      {renderFieldError('issueDate')}
                    </div>
                  </div>
                </section>

                <section className="space-y-4">
                  <div className="border-b border-white/10 pb-3">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">02 / Certificate image</h3>
                    <p className="mt-1 text-sm text-slate-400">JPG, PNG, or WEBP. Maksimum 5 MB.</p>
                  </div>
                  <div onDragOver={(event) => event.preventDefault()} onDrop={handleDrop} className="rounded-xl border-2 border-dashed border-white/20 bg-[#111C30]/50 p-4 transition hover:border-violet-400/50 sm:p-5">
                    <label htmlFor="certificate-image-file" className="flex cursor-pointer flex-col items-center gap-2 rounded-lg px-3 py-4 text-center">
                      <span className="text-sm font-medium text-slate-100">Drag & drop artwork or browse files</span>
                      <span className="text-xs text-slate-500">JPG, PNG, WEBP • up to 5 MB</span>
                    </label>
                    <input ref={(element) => { fileInputRef.current = element; fieldRefs.current.certificateImageUrl = element; }} id="certificate-image-file" type="file" accept="image/jpeg,image/png,image/webp" aria-required="true" aria-invalid={Boolean(fieldErrors.certificateImageUrl)} aria-describedby={fieldErrors.certificateImageUrl ? 'certificateImageUrl-error' : undefined} className="sr-only" onChange={(event) => selectImage(event.target.files?.[0])} />
                    {displayedPreview && (
                      <div className="relative mt-3 aspect-video overflow-hidden rounded-xl border border-white/10 bg-slate-950">
                        {imagePreview ? (
                          <Image src={imagePreview} alt={imageFile?.name || title || 'Certificate preview'} fill unoptimized sizes="(max-width: 768px) 100vw, 640px" className="object-contain" />
                        ) : (
                          <Image src={imageUrl} alt={title || 'Certificate image'} fill sizes="(max-width: 768px) 100vw, 640px" className="object-contain" />
                        )}
                        <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 bg-slate-950/80 px-3 py-2 text-xs text-slate-100">
                          <span className="max-w-full truncate">{imageFile?.name || 'Current certificate image'}</span>
                          <span className="flex shrink-0 gap-2">
                            <button type="button" onClick={() => fileInputRef.current?.click()} disabled={saving} className="rounded-md border border-white/15 bg-white/10 px-2 py-1 hover:bg-white/15">Replace</button>
                            <button type="button" onClick={() => { clearLocalPreview(); setImageUrl(''); }} disabled={saving} className="rounded-md border border-red-300/20 bg-red-500/10 px-2 py-1 text-red-200 hover:bg-red-500/20">Remove</button>
                          </span>
                        </div>
                      </div>
                    )}
                    {uploading && <div role="status" className="mt-3 flex items-center gap-2 text-sm text-violet-200"><span className="h-4 w-4 animate-spin rounded-full border-2 border-violet-300/30 border-t-violet-300" />Uploading certificate image...</div>}
                    {renderFieldError('certificateImageUrl')}
                  </div>
                  <p className="text-xs text-slate-500">PDF upload deferred; database schema has no PDF URL field.</p>
                </section>
              </div>
              <footer className="sticky bottom-0 flex shrink-0 flex-col-reverse gap-3 border-t border-white/10 bg-[#0F172A] px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
                <button type="button" onClick={closeModal} disabled={saving} className="rounded-lg border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10 disabled:opacity-50">Cancel</button>
                <button type="submit" disabled={saving || uploading} className="rounded-lg bg-violet-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-60">{saving ? 'Saving...' : editingCertificate ? 'Save Changes' : 'Create Certificate'}</button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
