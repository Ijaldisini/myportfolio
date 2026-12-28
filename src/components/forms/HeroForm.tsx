'use client';

import { UPLOAD_FILE_MAX_BYTES } from '@/lib/upload-limits';
import { isImageUploadData, readUploadResponse } from '@/lib/upload-response';
import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { heroSchema } from '@/validations/hero.validation';

type HeroFormData = z.infer<typeof heroSchema>;

const fieldClassName =
  'mt-2 block w-full rounded-lg border border-white/10 bg-[#111C30] px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20 disabled:cursor-not-allowed disabled:opacity-60';
const labelClassName = 'block text-sm font-medium text-slate-200';

export default function HeroForm() {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { isSubmitting, errors },
  } = useForm<HeroFormData>({
    resolver: zodResolver(heroSchema),
    defaultValues: {
      title: '',
      subtitle: '',
      description: '',
      githubUrl: '',
      linkedinUrl: '',
      instagramUrl: '',
      primaryCta: '',
      secondaryCta: '',
      heroImageUrl: '',
    },
  });

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchHero = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetch('/api/hero', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('Failed to load Hero content.');
      }
      const data = await res.json();
      if (data) {
        reset({
          title: data.title ?? '',
          subtitle: data.subtitle ?? '',
          description: data.description ?? '',
          githubUrl: data.githubUrl ?? '',
          linkedinUrl: data.linkedinUrl ?? '',
          instagramUrl: data.instagramUrl ?? '',
          primaryCta: data.primaryCta ?? '',
          secondaryCta: data.secondaryCta ?? '',
          heroImageUrl: data.heroImageUrl ?? '',
        });
      }
    } catch (error: unknown) {
      setLoadError(error instanceof Error ? error.message : 'Failed to load Hero content.');
    } finally {
      setLoading(false);
    }
  }, [reset]);

  useEffect(() => {
    void fetchHero();
  }, [fetchHero]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function onSubmit(data: HeroFormData) {
    setStatusMessage(null);
    let heroImageUrl = data.heroImageUrl;

    try {
      if (selectedImage) {
        if (selectedImage.size > UPLOAD_FILE_MAX_BYTES) {
          setStatusMessage({ type: 'error', text: 'Image must be 4 MiB or smaller.' });
          return;
        }
        setUploading(true);
        const formData = new FormData();
        formData.append('file', selectedImage);

        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        const uploadResult = await readUploadResponse(uploadRes, isImageUploadData, 'Failed to upload hero image.');
        setUploading(false);
        heroImageUrl = uploadResult.data;
      }

      const res = await fetch('/api/hero', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...data,
          heroImageUrl,
        }),
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        setStatusMessage({
          type: 'error',
          text: result.message || 'Failed to update Hero section.',
        });
        return;
      }

      setSelectedImage(null);
      setStatusMessage({
        type: 'success',
        text: result.message || 'Hero updated successfully.',
      });
    } catch {
      setUploading(false);
      setStatusMessage({
        type: 'error',
        text: 'Network error while updating Hero section.',
      });
    }
  }

  const displayedImage = previewUrl || watch('heroImageUrl');

  if (loading) {
    return (
      <div role="status" className="rounded-2xl border border-white/10 bg-[#0F172A] p-8 text-sm text-slate-400">
        Loading Hero content...
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        role="alert"
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-400/20 bg-red-500/10 p-6 text-sm text-red-200"
      >
        <span>{loadError}</span>
        <button
          type="button"
          onClick={() => void fetchHero()}
          className="rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/15"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6 rounded-2xl border border-white/10 bg-[#0F172A] p-6 shadow-xl shadow-black/10 sm:p-8"
    >
      {statusMessage && (
        <div
          role={statusMessage.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border px-4 py-3 text-sm ${
            statusMessage.type === 'success'
              ? 'border-emerald-400/20 bg-emerald-500/10 text-emerald-200'
              : 'border-red-400/20 bg-red-500/10 text-red-200'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="hero-title" className={labelClassName}>
            Title <span className="text-violet-300">*</span>
          </label>
          <input id="hero-title" {...register('title')} className={fieldClassName} placeholder="Title" />
          {errors.title && (
            <p role="alert" className="mt-1.5 text-xs text-red-300">
              {errors.title.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="hero-subtitle" className={labelClassName}>
            Subtitle <span className="text-violet-300">*</span>
          </label>
          <input id="hero-subtitle" {...register('subtitle')} className={fieldClassName} placeholder="Subtitle" />
          {errors.subtitle && (
            <p role="alert" className="mt-1.5 text-xs text-red-300">
              {errors.subtitle.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="hero-description" className={labelClassName}>
          Description <span className="text-violet-300">*</span>
        </label>
        <textarea
          id="hero-description"
          {...register('description')}
          rows={4}
          className={fieldClassName}
          placeholder="Short introduction"
        />
        {errors.description && (
          <p role="alert" className="mt-1.5 text-xs text-red-300">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="hero-github" className={labelClassName}>
            GitHub URL <span className="text-violet-300">*</span>
          </label>
          <input id="hero-github" type="url" {...register('githubUrl')} className={fieldClassName} />
          {errors.githubUrl && (
            <p role="alert" className="mt-1.5 text-xs text-red-300">
              {errors.githubUrl.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="hero-linkedin" className={labelClassName}>
            LinkedIn URL <span className="text-violet-300">*</span>
          </label>
          <input id="hero-linkedin" type="url" {...register('linkedinUrl')} className={fieldClassName} />
          {errors.linkedinUrl && (
            <p role="alert" className="mt-1.5 text-xs text-red-300">
              {errors.linkedinUrl.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="hero-instagram" className={labelClassName}>
            Instagram URL <span className="text-violet-300">*</span>
          </label>
          <input id="hero-instagram" type="url" {...register('instagramUrl')} className={fieldClassName} />
          {errors.instagramUrl && (
            <p role="alert" className="mt-1.5 text-xs text-red-300">
              {errors.instagramUrl.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="hero-primary-cta" className={labelClassName}>
            Primary CTA <span className="text-violet-300">*</span>
          </label>
          <input id="hero-primary-cta" {...register('primaryCta')} className={fieldClassName} />
          {errors.primaryCta && (
            <p role="alert" className="mt-1.5 text-xs text-red-300">
              {errors.primaryCta.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="hero-secondary-cta" className={labelClassName}>
            Secondary CTA <span className="text-violet-300">*</span>
          </label>
          <input id="hero-secondary-cta" {...register('secondaryCta')} className={fieldClassName} />
          {errors.secondaryCta && (
            <p role="alert" className="mt-1.5 text-xs text-red-300">
              {errors.secondaryCta.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <label htmlFor="hero-image-file" className={labelClassName}>
          Hero Image (max 4 MiB)
        </label>
        <input
          id="hero-image-file"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={uploading || isSubmitting}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              if (previewUrl) URL.revokeObjectURL(previewUrl);
              setSelectedImage(file);
              setPreviewUrl(URL.createObjectURL(file));
            }
          }}
          className="block w-full rounded-lg border border-white/10 bg-[#111C30] px-4 py-3 text-sm text-slate-200 file:mr-4 file:rounded-md file:border-0 file:bg-violet-500/20 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-violet-200 hover:file:bg-violet-500/30 disabled:opacity-60"
        />

        {uploading && (
          <p role="status" className="text-xs text-violet-300">
            Uploading hero image...
          </p>
        )}

        {displayedImage && (
          <div className="relative h-44 w-44 overflow-hidden rounded-2xl border border-white/10 bg-[#111C30]">
            <Image
              src={displayedImage}
              alt="Hero preview"
              fill
              unoptimized
              sizes="176px"
              className="object-cover"
            />
          </div>
        )}

        {errors.heroImageUrl && (
          <p role="alert" className="mt-1.5 text-xs text-red-300">
            {errors.heroImageUrl.message}
          </p>
        )}
      </div>

      <div className="flex justify-end border-t border-white/10 pt-4">
        <button
          type="submit"
          disabled={isSubmitting || uploading}
          className="rounded-lg bg-violet-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}
