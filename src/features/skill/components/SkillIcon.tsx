'use client';

import React, { useState } from 'react';
import { Terminal } from 'lucide-react';

interface SkillIconProps {
  iconName?: string | null;
  skillName: string;
  size?: number;
}

export function SkillIcon({ iconName, skillName, size = 24 }: SkillIconProps) {
  const [imgError, setImgError] = useState(false);

  let imageUrl: string | null = null;
  if (iconName && iconName.trim() !== '') {
    const trimmed = iconName.trim();
    if (trimmed.startsWith('http') || trimmed.startsWith('/')) {
      imageUrl = trimmed;
    } else {
      const cleanName = trimmed.toLowerCase().replace(/\.(svg|png|ico)$/i, '').trim();
      imageUrl = `/icons/${cleanName}.svg`;
    }
  }

  const hasValidUrl = imageUrl && !imgError;

  return (
    <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
      {hasValidUrl ? (
        <img
          src={imageUrl}
          alt={skillName}
          width={size}
          height={size}
          className="object-contain filter group-hover:brightness-125 transition-all"
          onLoad={() => setImgError(false)}
          onError={() => setImgError(true)}
        />
      ) : (
        <div className="w-8 h-8 rounded-lg bg-[rgba(220,206,255,0.1)] text-[#DCCEFF] flex items-center justify-center text-xs font-bold">
          <Terminal className="w-4 h-4" />
        </div>
      )}
    </div>
  );
}
