'use client';

import { useState } from 'react';
import Image from 'next/image';

interface ProjectImage {
  id: string;
  imageUrl: string;
  caption?: string | null;
  displayOrder: number;
}

interface ProjectGalleryImagesProps {
  images: ProjectImage[];
  projectTitle: string;
}

export function ProjectGalleryImages({ images, projectTitle }: ProjectGalleryImagesProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(images[0]?.imageUrl || null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  if (!images || images.length === 0) {
    return null;
  }

  const handleImageError = (url: string) => {
    setImgErrors((prev) => ({ ...prev, [url]: true }));
  };

  return (
    <div className="space-y-4">
      {/* Main Preview */}
      {selectedImage && !imgErrors[selectedImage] ? (
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[rgba(220,206,255,0.2)] bg-[rgba(15,23,42,0.8)] shadow-[0_12px_40px_rgba(0,0,0,0.4)]">
          <Image
            src={selectedImage}
            alt={projectTitle}
            fill
            priority
            className="object-cover object-center transition-transform duration-500 hover:scale-[1.02]"
            onError={() => handleImageError(selectedImage)}
            unoptimized={selectedImage.includes('supabase.co') || selectedImage.startsWith('http')}
          />
        </div>
      ) : (
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-[rgba(220,206,255,0.2)] bg-gradient-to-br from-[#1E1B4B]/80 via-[#0F172A] to-[#090D16] flex items-center justify-center p-6 text-center">
          <div>
            <div className="w-16 h-16 rounded-2xl bg-[rgba(220,206,255,0.1)] border border-[rgba(220,206,255,0.2)] flex items-center justify-center mx-auto mb-3 text-[#DCCEFF] font-bold text-xl">
              {projectTitle.charAt(0)}
            </div>
            <span className="text-sm font-medium text-[#B8C3D3] tracking-wide uppercase">
              {projectTitle} Showcase
            </span>
          </div>
        </div>
      )}

      {/* Thumbnails row if more than 1 image */}
      {images.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 pt-2">
          {images.map((img) => {
            const isInvalid = !img.imageUrl || img.imageUrl.includes('example.com') || imgErrors[img.imageUrl];
            const isSelected = selectedImage === img.imageUrl;

            return (
              <button
                key={img.id}
                onClick={() => setSelectedImage(img.imageUrl)}
                className={`relative aspect-video rounded-xl overflow-hidden border transition-all duration-300 ${
                  isSelected
                    ? 'border-[#DCCEFF] ring-2 ring-[#DCCEFF]/40 shadow-[0_0_15px_rgba(220,206,255,0.3)] scale-105'
                    : 'border-[rgba(220,206,255,0.1)] opacity-70 hover:opacity-100 hover:border-[rgba(220,206,255,0.3)]'
                }`}
              >
                {!isInvalid ? (
                  <Image
                    src={img.imageUrl}
                    alt={img.caption || projectTitle}
                    fill
                    className="object-cover"
                    onError={() => handleImageError(img.imageUrl)}
                    unoptimized={img.imageUrl.includes('supabase.co') || img.imageUrl.startsWith('http')}
                  />
                ) : (
                  <div className="absolute inset-0 bg-[#0F172A] flex items-center justify-center text-xs text-[#B8C3D3]">
                    Img
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
