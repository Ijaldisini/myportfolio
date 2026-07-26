'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { heroSchema } from '@/validations/hero.validation';

type HeroFormData = z.infer<typeof heroSchema>;

export default function HeroForm() {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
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

  useEffect(() => {
    fetchHero();
  }, []);

  async function fetchHero() {
    const res = await fetch('/api/hero');
    const data = await res.json();

    if (data) {
      reset(data);
    }
  }

  async function onSubmit(data: HeroFormData) {
    let heroImageUrl = data.heroImageUrl;

    if (selectedImage) {
      setUploading(true);

      const formData = new FormData();
      formData.append('file', selectedImage);

      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const uploadResult = await uploadRes.json();

      setUploading(false);

      if (!uploadResult.success) {
        alert('Upload gagal');
        return;
      }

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
    alert(result.message ?? 'Hero updated successfully');
  }

  async function handleImageUpload(file: File) {
    setUploading(true);

    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    const result = await res.json();

    setUploading(false);

    if (!result.success) {
      alert('Upload gagal');
      return;
    }

    setValue('heroImageUrl', result.data);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* TITLE */}
      <div>
        <label className="mb-2 block text-sm font-medium">Title</label>

        <input
          {...register('title')}
          className="w-full rounded border p-3"
          placeholder="Title"
        />

        {errors.title && (
          <p className="mt-1 text-sm text-red-500">{errors.title.message}</p>
        )}
      </div>

      {/* SUBTITLE */}
      <div>
        <label className="mb-2 block text-sm font-medium">Subtitle</label>

        <input
          {...register('subtitle')}
          className="w-full rounded border p-3"
          placeholder="Subtitle"
        />

        {errors.subtitle && (
          <p className="mt-1 text-sm text-red-500">{errors.subtitle.message}</p>
        )}
      </div>

      {/* DESCRIPTION */}
      <div>
        <label className="mb-2 block text-sm font-medium">Description</label>

        <textarea
          {...register('description')}
          rows={5}
          className="w-full rounded border p-3"
          placeholder="Description"
        />

        {errors.description && (
          <p className="mt-1 text-sm text-red-500">
            {errors.description.message}
          </p>
        )}
      </div>

      {/* GITHUB */}
      <div>
        <label className="mb-2 block text-sm font-medium">Github URL</label>

        <input
          {...register('githubUrl')}
          className="w-full rounded border p-3"
          placeholder="Github URL"
        />
      </div>

      {/* LINKEDIN */}
      <div>
        <label className="mb-2 block text-sm font-medium">Linkedin URL</label>

        <input
          {...register('linkedinUrl')}
          className="w-full rounded border p-3"
          placeholder="Linkedin URL"
        />
      </div>

      {/* INSTAGRAM */}
      <div>
        <label className="mb-2 block text-sm font-medium">Instagram URL</label>

        <input
          {...register('instagramUrl')}
          className="w-full rounded border p-3"
          placeholder="Instagram URL"
        />
      </div>

      {/* PRIMARY CTA */}
      <div>
        <label className="mb-2 block text-sm font-medium">Primary CTA</label>

        <input
          {...register('primaryCta')}
          className="w-full rounded border p-3"
          placeholder="Primary CTA"
        />
      </div>

      {/* SECONDARY CTA */}
      <div>
        <label className="mb-2 block text-sm font-medium">Secondary CTA</label>

        <input
          {...register('secondaryCta')}
          className="w-full rounded border p-3"
          placeholder="Secondary CTA"
        />
      </div>

      {/* HERO IMAGE */}
      <div>
        <label className="mb-2 block text-sm font-medium">Hero Image</label>

        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              setSelectedImage(file);
              setPreviewUrl(URL.createObjectURL(file));
            }
          }}
          className="w-full rounded border p-3"
        />

        {uploading && <p className="mt-2 text-sm">Uploading...</p>}

        {previewUrl && (
          <img
            src={previewUrl}
            alt="Hero"
            className="mt-3 h-40 rounded-lg object-cover"
          />
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded bg-blue-600 px-6 py-3 text-white disabled:opacity-50"
      >
        {isSubmitting ? 'Saving...' : 'Save Hero'}
      </button>
    </form>
  );
}
