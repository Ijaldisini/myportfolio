'use client';

import Image from 'next/image';
import { useState } from 'react';

type Props = {
  value: string;
  onChange: (url: string) => void;
};

export default function ProfileImageUploader({ value, onChange }: Props) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  async function handleUpload(file: File) {
    setUploading(true);
    setUploadError('');

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        setUploadError(result.message || 'Image upload failed.');
        return;
      }

      onChange(result.data);
    } catch {
      setUploadError('Network error while uploading image.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-3">
      <label htmlFor="about-profile-image" className="block text-sm font-medium text-slate-200">
        Profile Image
      </label>

      <input
        id="about-profile-image"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/svg+xml"
        disabled={uploading}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            void handleUpload(file);
          }
        }}
        className="block w-full rounded-lg border border-white/10 bg-[#111C30] px-4 py-3 text-sm text-slate-200 file:mr-4 file:rounded-md file:border-0 file:bg-violet-500/20 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-violet-200 hover:file:bg-violet-500/30 disabled:opacity-60"
      />

      {uploading && (
        <p role="status" className="text-xs text-violet-300">
          Uploading profile image...
        </p>
      )}

      {uploadError && (
        <p role="alert" className="text-xs text-red-300">
          {uploadError}
        </p>
      )}

      {value && (
        <div className="relative h-36 w-36 overflow-hidden rounded-2xl border border-white/10 bg-[#111C30]">
          <Image
            src={value}
            alt="Profile preview"
            fill
            unoptimized
            sizes="144px"
            className="object-cover"
          />
        </div>
      )}
    </div>
  );
}
