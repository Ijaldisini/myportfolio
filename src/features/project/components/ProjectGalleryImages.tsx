'use client';

import { useRef, useState } from 'react';
import { X } from 'lucide-react';
import Image from 'next/image';

interface ProjectImage {
  id: string;
  imageUrl: string;
  caption?: string | null;
  displayOrder: number;
}

export function ProjectGalleryImages({ thumbnail, images, projectTitle, children }: {
  thumbnail: string;
  images: ProjectImage[];
  projectTitle: string;
  children: React.ReactNode;
}) {
  const [failed, setFailed] = useState<string[]>([]);
  const [selected, setSelected] = useState<{ src: string; alt: string }>();
  const dialog = useRef<HTMLDialogElement>(null);
  const primary = thumbnail;
  const gallery = images.filter(i => !primary || i.imageUrl !== primary);
  const preview = primary;
  const renderImage = (src: string | undefined, alt: string, priority = false) =>
    src && !failed.includes(src) ? (
      <Image src={src} alt={alt} fill priority={priority} unoptimized className="object-cover"
        onError={() => setFailed(list => [...list, src])} />
    ) : <span className="p-4 text-center">{alt} — Image unavailable</span>;
  const frame = 'portfolio-card relative grid aspect-[1040/508] w-full place-items-center overflow-hidden rounded-[20px]';
  return (
    <>
      <div className={frame + ' my-10'}>{renderImage(preview, projectTitle, true)}</div>
      {children}
      {gallery.length > 0 && <section className="mt-14">
        <h2 className="mb-5 text-xl font-semibold sm:text-2xl">Screenshots</h2>
        <div className="grid gap-8 sm:grid-cols-2 lg:gap-x-20">
          {gallery.map((img, index) => {
            const alt = img.caption || projectTitle + ' screenshot ' + (index + 1);
            return <button key={img.id} type="button" className={frame + ' enabled:cursor-pointer focus-visible:outline-2'}
              aria-haspopup="dialog" disabled={!img.imageUrl?.trim() || failed.includes(img.imageUrl)}
              onClick={() => {
                setSelected({ src: img.imageUrl, alt });
                dialog.current?.showModal();
              }}>
              {renderImage(img.imageUrl?.trim(), alt)}
            </button>;
          })}
        </div>
      </section>}
      <dialog ref={dialog} aria-label={selected?.alt} onClose={() => setSelected(undefined)}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
        className="m-auto w-[calc(100%-2rem)] max-w-5xl overflow-hidden rounded-2xl border border-[#DCCEFF]/20 bg-[#0F172A] text-[#F8FAFC] shadow-2xl backdrop:bg-black/80 backdrop:backdrop-blur-md motion-safe:animate-fadeIn">
        {selected && <>
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <h3 className="line-clamp-1 text-lg font-bold">{selected.alt}</h3>
            <button type="button" aria-label="Close preview" onClick={() => dialog.current?.close()}
              className="grid size-11 shrink-0 place-items-center rounded-xl border border-[#DCCEFF]/20 text-[#DCCEFF] hover:bg-[#DCCEFF]/20">
              <X aria-hidden="true" />
            </button>
          </div>
          <div className="relative grid h-[65dvh] place-items-center bg-black/60 sm:h-[70dvh]">
            {failed.includes(selected.src) ? <span>Image unavailable</span> :
              <Image src={selected.src} alt={selected.alt} fill unoptimized className="object-contain"
                onError={() => setFailed(list => [...list, selected.src])} />}
          </div>
        </>}
      </dialog>
    </>
  );
}
