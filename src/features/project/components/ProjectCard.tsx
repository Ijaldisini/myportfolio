'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ExternalLink, GitBranch, ArrowUpRight } from 'lucide-react';
import { GlassCard } from '@/components/cards';

interface Project {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  thumbnailUrl: string;
  githubUrl?: string | null;
  demoUrl?: string | null;
}

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const [imgError, setImgError] = useState(false);

  // Validate thumbnail URL or use fallback gradient/placeholder
  const rawUrl = project.thumbnailUrl;
  const isPlaceholderUrl = !rawUrl || rawUrl.includes('example.com') || rawUrl.trim() === '';
  const imageUrl = isPlaceholderUrl || imgError ? null : rawUrl;

  return (
    <GlassCard className="group flex flex-col overflow-hidden rounded-2xl border border-[rgba(220,206,255,0.12)] bg-[rgba(15,23,42,0.6)] backdrop-blur-xl transition-all duration-300 hover:border-[rgba(220,206,255,0.3)] hover:shadow-[0_12px_40px_rgba(110,89,165,0.15)] hover:-translate-y-1">
      {/* Thumbnail Container (16:9 ratio) */}
      <div className="relative aspect-video w-full overflow-hidden bg-gradient-to-br from-[#1E1B4B]/80 via-[#0F172A] to-[#090D16]">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={project.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
            onError={() => setImgError(true)}
            unoptimized={imageUrl.includes('supabase.co') || imageUrl.startsWith('http')}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#2E2867]/40 via-[#1E1B4B]/60 to-[#0F172A]">
            <div className="text-center p-6">
              <div className="w-12 h-12 rounded-xl bg-[rgba(220,206,255,0.1)] border border-[rgba(220,206,255,0.2)] flex items-center justify-center mx-auto mb-3 text-[#DCCEFF] font-bold text-lg">
                {project.title.charAt(0)}
              </div>
              <span className="text-xs font-medium text-[#B8C3D3] tracking-wide uppercase">
                {project.title} Preview
              </span>
            </div>
          </div>
        )}

        {/* Dark gradient overlay at the bottom of thumbnail */}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/60 to-transparent pointer-events-none" />
      </div>

      {/* Content Container */}
      <div className="flex flex-col flex-grow p-6 sm:p-7">
        {/* Project Title */}
        <h3 className="text-xl sm:text-2xl font-bold text-[#F8FAFC] tracking-tight group-hover:text-[#DCCEFF] transition-colors line-clamp-1 mb-2.5">
          {project.title}
        </h3>

        {/* Short Description */}
        <p className="text-[#B8C3D3] text-sm sm:text-base leading-relaxed line-clamp-2 mb-6 flex-grow">
          {project.shortDescription}
        </p>

        {/* Divider */}
        <div className="w-full h-[1px] bg-[rgba(220,206,255,0.1)] mb-5" />

        {/* Action Row */}
        <div className="flex items-center justify-between gap-4 pt-1">
          {/* View Details Link */}
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#DCCEFF] hover:text-white transition-colors group/link"
          >
            <span>View Details</span>
            <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
          </Link>

          {/* External Icon Links (GitHub & Demo) */}
          <div className="flex items-center gap-2.5">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub Repository"
                className="w-9 h-9 rounded-xl bg-[rgba(220,206,255,0.06)] border border-[rgba(220,206,255,0.15)] flex items-center justify-center text-[#DCCEFF] hover:bg-[rgba(220,206,255,0.15)] hover:border-[rgba(220,206,255,0.3)] transition-all"
              >
                <GitBranch className="w-4 h-4" />
              </a>
            )}
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Live Demo"
                className="w-9 h-9 rounded-xl bg-[rgba(220,206,255,0.06)] border border-[rgba(220,206,255,0.15)] flex items-center justify-center text-[#DCCEFF] hover:bg-[rgba(220,206,255,0.15)] hover:border-[rgba(220,206,255,0.3)] transition-all"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
