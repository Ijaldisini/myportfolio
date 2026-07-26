'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { aboutSchema } from '@/validations/about.validation';

import ProfileImageUploader from './ProfileImageUploader';

type AboutFormData = z.infer<typeof aboutSchema>;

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

  useEffect(() => {
    fetchAbout();
  }, []);

  async function fetchAbout() {
    const res = await fetch('/api/about');
    const data = await res.json();

    if (data) {
      reset(data);
    }
  }

  async function onSubmit(data: AboutFormData) {
    const res = await fetch('/api/about', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const result = await res.json();

    alert(result.message);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <ProfileImageUploader
        value={watch('profileImageUrl')}
        onChange={(url) =>
          setValue('profileImageUrl', url, {
            shouldDirty: true,
          })
        }
      />

      <div>
        <label className="mb-2 block text-sm font-medium">Full Name</label>

        <input
          {...register('fullName')}
          className="w-full rounded-lg border p-3"
        />

        {errors.fullName && (
          <p className="mt-1 text-sm text-red-500">{errors.fullName.message}</p>
        )}
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">Headline</label>

        <input
          {...register('headline')}
          className="w-full rounded-lg border p-3"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">Email</label>

        <input
          {...register('email')}
          className="w-full rounded-lg border p-3"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">Location</label>

        <input
          {...register('location')}
          className="w-full rounded-lg border p-3"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">Bio</label>

        <textarea
          rows={6}
          {...register('bio')}
          className="w-full rounded-lg border p-3"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-lg bg-black px-6 py-3 text-white disabled:opacity-50"
      >
        {isSubmitting ? 'Saving...' : 'Save About'}
      </button>
    </form>
  );
}
