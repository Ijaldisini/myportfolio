'use client';

import Image from 'next/image';
import React, { useState } from 'react';
import { Terminal } from 'lucide-react';

import { getContrastSafeHex, resolveOption } from '../utils/skill-icons';

interface SkillIconProps {
  iconName?: string | null;
  skillName: string;
  size?: number;
}

export function SkillIcon({ iconName, skillName, size = 24 }: SkillIconProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const trimmed = iconName?.trim() ?? '';
  const cleanName = trimmed
    .toLowerCase()
    .replace(/\.(svg|png|ico)$/i, '')
    .trim();

  const isDirectAsset = trimmed.startsWith('http') || trimmed.startsWith('/');
  const isLocalReactIcon = cleanName === 'react' || cleanName === 'sireact';
  const option =
    !isDirectAsset && !isLocalReactIcon ? resolveOption(trimmed) : null;

  const simpleIcon = option?.icon;
  const Concept = option?.concept;
  const imageUrl: string | undefined = (() => {
    if (!trimmed) return undefined;
    if (isDirectAsset) return trimmed;
    if (isLocalReactIcon) return '/icons/react.svg';
    if (option?.asset) return `/icons/${option.asset}.svg`;
    if (simpleIcon || Concept) return undefined;
    return `/icons/${cleanName}.svg`;
  })();

  const hasValidUrl = Boolean(imageUrl && failedUrl !== imageUrl);

  return (
    <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
      {Concept ? (
        <Concept
          size={size}
          role="img"
          aria-label={skillName}
          className="text-[#DCCEFF]"
        />
      ) : simpleIcon ? (
        <svg
          role="img"
          aria-label={skillName}
          viewBox="0 0 24 24"
          width={size}
          height={size}
          style={{ color: getContrastSafeHex(simpleIcon.hex) }}
          className="fill-current transition-transform group-hover:scale-105"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d={simpleIcon.path} />
        </svg>
      ) : hasValidUrl && imageUrl ? (
        <Image
          src={imageUrl}
          alt={skillName}
          width={size}
          height={size}
          unoptimized
          className="object-contain filter group-hover:brightness-125 transition-all"
          onError={() => setFailedUrl(imageUrl)}
        />
      ) : (
        <div className="w-8 h-8 rounded-lg bg-[rgba(220,206,255,0.1)] text-[#DCCEFF] flex items-center justify-center text-xs font-bold">
          <Terminal className="w-4 h-4" />
        </div>
      )}
    </div>
  );
}
