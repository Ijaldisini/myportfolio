'use client';

import { useState } from 'react';

type Props = {
  value: string;
  onChange: (url: string) => void;
};

export default function ProfileImageUploader({ value, onChange }: Props) {
  const [uploading, setUploading] = useState(false);

  async function handleUpload(file: File) {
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

    onChange(result.data);
  }

  return (
    <div className="space-y-3">
      <input
        type="file"
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files?.[0];

          if (file) {
            handleUpload(file);
          }
        }}
      />

      {uploading && <p>Uploading...</p>}

      {value && (
        <img
          src={value}
          alt="Profile"
          className="h-40 w-40 rounded-full object-cover"
        />
      )}
    </div>
  );
}
