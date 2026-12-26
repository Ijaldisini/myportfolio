'use client';

import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { aboutSchema } from '@/validations/about.validation';

import ProfileImageUploader from './ProfileImageUploader';

type AboutFormData = z.infer<typeof aboutSchema>;

const fieldClassName =
  'mt-2 block w-full rounded-lg border border-white/10 bg-[#111C30] px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20 disabled:cursor-not-allowed disabled:opacity-60';
const labelClassName = 'block text-sm font-medium text-slate-200';

export function AboutForm() {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AboutFormData>({
    resolver: zodResolver(aboutSchema),
    defaultValues: {
      fullName: '',
      headline: '',
      bio: '',
      profileImageUrl: '',
      email: '',
      location: '',
    },
  });

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchAbout = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetch('/api/about', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('Failed to load About content.');
      }
      const data = await res.json();
      if (data) {
        reset({
          fullName: data.fullName ?? '',
          headline: data.headline ?? '',
          bio: data.bio ?? '',
          profileImageUrl: data.profileImageUrl ?? '',
          email: data.email ?? '',
          location: data.location ?? '',
        });
      }
    } catch (error: unknown) {
      setLoadError(error instanceof Error ? error.message : 'Failed to load About content.');
    } finally {
      setLoading(false);
    }
  }, [reset]);

  useEffect(() => {
    void fetchAbout();
  }, [fetchAbout]);

  async function onSubmit(data: AboutFormData) {
    setStatusMessage(null);
    try {
      const res = await fetch('/api/about', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        setStatusMessage({
          type: 'error',
          text: result.message || 'Failed to update About section.',
        });
        return;
      }

      setStatusMessage({
        type: 'success',
        text: result.message || 'About updated successfully.',
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Network error while updating About section.',
      });
    }
  }

  if (loading) {
    return (
      <div role="status" className="rounded-2xl border border-white/10 bg-[#0F172A] p-8 text-sm text-slate-400">
        Loading About content...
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
          onClick={() => void fetchAbout()}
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

      <ProfileImageUploader
        value={watch('profileImageUrl')}
        onChange={(url) =>
          setValue('profileImageUrl', url, {
            shouldDirty: true,
          })
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="about-full-name" className={labelClassName}>
            Full Name <span className="text-violet-300">*</span>
          </label>
          <input id="about-full-name" {...register('fullName')} className={fieldClassName} />
          {errors.fullName && (
            <p role="alert" className="mt-1.5 text-xs text-red-300">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="about-headline" className={labelClassName}>
            Headline <span className="text-violet-300">*</span>
          </label>
          <input id="about-headline" {...register('headline')} className={fieldClassName} />
          {errors.headline && (
            <p role="alert" className="mt-1.5 text-xs text-red-300">
              {errors.headline.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="about-email" className={labelClassName}>
            Contact Email <span className="text-violet-300">*</span>
          </label>
          <input id="about-email" type="email" {...register('email')} className={fieldClassName} />
          {errors.email && (
            <p role="alert" className="mt-1.5 text-xs text-red-300">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="about-location" className={labelClassName}>
            Location
          </label>
          <input id="about-location" {...register('location')} className={fieldClassName} />
          {errors.location && (
            <p role="alert" className="mt-1.5 text-xs text-red-300">
              {errors.location.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="about-bio" className={labelClassName}>
          Biography <span className="text-violet-300">*</span>
        </label>
        <textarea id="about-bio" rows={6} {...register('bio')} className={fieldClassName} />
        {errors.bio && (
          <p role="alert" className="mt-1.5 text-xs text-red-300">
            {errors.bio.message}
          </p>
        )}
      </div>

      <div className="flex justify-end border-t border-white/10 pt-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-violet-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}
