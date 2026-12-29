'use client';

import Image from 'next/image';
import loadingIcon from './icon-loading.png';

export default function Loading() {
  return (
    <div role="status" className="cms-loading grid min-h-dvh place-items-center bg-[#0A1A2F]">
      <span className="sr-only">Loading...</span>
      <div className="relative grid size-32 max-w-[80vw] place-items-center">
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-y-[#DCD0FF] motion-safe:animate-spin" />
        <Image src={loadingIcon} alt="" unoptimized className="size-28 object-contain" />
      </div>
    </div>
  );
}
