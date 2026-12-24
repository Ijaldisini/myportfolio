'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Award } from 'lucide-react';

interface Certificate {
  id: string;
  title: string;
  slug: string;
  issuer: string;
  issueDate: Date | string;
  certificateImageUrl: string;
}

interface CertificateCardProps {
  certificate: Certificate;
}

export function CertificateCard({ certificate }: CertificateCardProps) {
  const [imgError, setImgError] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Validate certificate image URL or use fallback
  const rawUrl = certificate.certificateImageUrl;
  const isAllowedImageUrl = (() => {
    if (!rawUrl?.trim()) return false;
    try {
      const url = new URL(rawUrl);
      return url.protocol === 'https:'
        && url.hostname.endsWith('.supabase.co')
        && /^\/storage\/v1\/object\/public\/(portfolio|certificates)\/.+/.test(url.pathname);
    } catch {
      return false;
    }
  })();
  const imageUrl = isAllowedImageUrl && !imgError ? rawUrl : null;

  // Format issue date nicely if valid
  const formattedDate = (() => {
    try {
      const dateValue = typeof certificate.issueDate === 'string'
        ? certificate.issueDate.slice(0, 10)
        : certificate.issueDate.toISOString().slice(0, 10);
      const [year, month, day] = dateValue.split('-').map(Number);
      const date = new Date(Date.UTC(year, month - 1, day));
      if (isNaN(date.getTime())) return null;
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(date);
    } catch {
      return null;
    }
  })();

  return (
    <>
      <div
        role={imageUrl ? 'button' : undefined}
        tabIndex={imageUrl ? 0 : undefined}
        onClick={() => imageUrl && setIsPreviewOpen(true)}
        onKeyDown={(event) => {
          if (imageUrl && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            setIsPreviewOpen(true);
          }
        }}
        className="group flex flex-col overflow-hidden rounded-2xl border border-[rgba(220,206,255,0.12)] bg-[rgba(15,23,42,0.6)] backdrop-blur-xl transition-all duration-300 hover:border-[rgba(220,206,255,0.3)] hover:shadow-[0_12px_40px_rgba(110,89,165,0.15)] hover:-translate-y-1 cursor-pointer p-6"
      >
        {/* Certificate Image Container (16:9 ratio) */}
        <div className="relative aspect-video w-full overflow-hidden bg-gradient-to-br from-[#1E1B4B]/80 via-[#0F172A] to-[#090D16]">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={certificate.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
              onError={() => setImgError(true)}
              unoptimized={imageUrl.includes('supabase.co') || imageUrl.startsWith('http')}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#2E2867]/40 via-[#1E1B4B]/60 to-[#0F172A]">
              <div className="text-center p-6">
                <div className="w-12 h-12 rounded-xl bg-[rgba(220,206,255,0.1)] border border-[rgba(220,206,255,0.2)] flex items-center justify-center mx-auto mb-3 text-[#DCCEFF]">
                  <Award className="w-6 h-6" />
                </div>
                <span className="text-xs font-medium text-[#B8C3D3] tracking-wide uppercase">
                  {certificate.issuer}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Content Container */}
        <div className="flex flex-col flex-grow p-6 sm:p-7 justify-between">
          {/* Certificate Title */}
          <h3 className="text-xl sm:text-2xl font-bold text-[#F8FAFC] tracking-tight group-hover:text-[#DCCEFF] transition-colors line-clamp-2 mb-4">
            {certificate.title}
          </h3>

          {/* Bottom Row: Issuer (Left), Issue Date (Right) */}
          <div className="flex items-center justify-between gap-4 text-xs sm:text-sm pt-2 border-t border-[rgba(220,206,255,0.1)]">
            <span className="font-medium text-[#B8C3D3] truncate max-w-[60%]">
              {certificate.issuer}
            </span>
            {formattedDate && (
              <span className="font-semibold text-[#DCCEFF] whitespace-nowrap">
                {formattedDate}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Image Preview Modal / Lightbox */}
      {isPreviewOpen && imageUrl && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 sm:p-6 animate-fadeIn"
          onClick={() => setIsPreviewOpen(false)}
        >
          <div 
            className="relative max-w-5xl w-full max-h-[90vh] bg-[rgba(15,23,42,0.95)] border border-[rgba(220,206,255,0.2)] rounded-2xl overflow-hidden shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(220,206,255,0.1)] bg-[rgba(15,23,42,0.9)]">
              <div>
                <h4 className="text-lg font-bold text-[#F8FAFC] line-clamp-1">{certificate.title}</h4>
                <p className="text-xs text-[#B8C3D3]">{certificate.issuer} {formattedDate ? `• ${formattedDate}` : ''}</p>
              </div>
              <button
                onClick={() => setIsPreviewOpen(false)}
                className="w-10 h-10 rounded-xl bg-[rgba(220,206,255,0.08)] border border-[rgba(220,206,255,0.2)] text-[#DCCEFF] flex items-center justify-center hover:bg-[rgba(220,206,255,0.2)] transition-all"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            {/* Modal Body / Image Viewer */}
            <div className="relative w-full h-[65vh] sm:h-[70vh] bg-black/60 flex items-center justify-center p-4">
              <Image
                src={imageUrl}
                alt={certificate.title}
                fill
                className="object-contain"
                unoptimized={imageUrl.includes('supabase.co') || imageUrl.startsWith('http')}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
