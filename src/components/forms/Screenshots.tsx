import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { appendFiles, uploadScreenshot } from '@/lib/screenshots';

export type Shot = { id?: string; imageUrl: string; caption?: string | null; file?: File; preview?: string; error?: string; key: string };
export function Screenshots({items, change, saving}: {items: Shot[]; change: React.Dispatch<React.SetStateAction<Shot[]>>; saving: boolean}) {
  const requests = useRef(new Map<string, AbortController>());
  const previews = useRef(new Set<string>());
  const [notice, setNotice] = useState('');
  useEffect(() => {
    const active = requests.current, urls = previews.current;
    return () => { active.forEach(c => c.abort()); urls.forEach(url => URL.revokeObjectURL(url)); };
  }, []);
  function patch(key: string, value: Partial<Shot>) {
    change(list => list.map(item => item.key === key ? {...item, ...value} : item));
  }
  async function upload(item: Shot) {
    if (!item.file || requests.current.has(item.key)) return;
    const controller = new AbortController();
    requests.current.set(item.key, controller);
    patch(item.key, {error: undefined});
    try {
      const imageUrl = await uploadScreenshot(item.file, controller.signal);
      change(list => list.map(s => s.key !== item.key ? s : list.some(other => other.imageUrl === imageUrl) ? {...s,error:'Duplicate image URL. Remove this screenshot.'} : {...s,imageUrl}));
    } catch (error) {
      if (!controller.signal.aborted) patch(item.key, {error: error instanceof Error ? error.message : 'Upload failed.'});
    } finally { requests.current.delete(item.key); }
  }
  function add(files: FileList) {
    if (saving) return;
    const fresh = appendFiles(items.flatMap(s => s.file ? [s.file] : []), Array.from(files));
    setNotice(fresh.length < files.length ? 'Duplicate files skipped.' : '');
    const added = fresh.map(file => {
      const preview = URL.createObjectURL(file);
      previews.current.add(preview);
      return {file, preview, key: crypto.randomUUID(), imageUrl: ''};
    });
    change(list => [...list, ...added]);
    added.forEach(upload);
  }
  return <fieldset disabled={saving} className="space-y-3 text-sm text-slate-200">
    <legend className="font-semibold">Screenshots</legend>
    <label className="block rounded-lg border border-dashed border-white/30 p-4" onDragOver={e => e.preventDefault()} onDrop={e => {e.preventDefault(); add(e.dataTransfer.files);}}>
      Drop screenshots or choose files (PNG, JPEG, WEBP, up to 4 MiB each)
      <input type="file" multiple accept="image/png,image/jpeg,image/webp" className="block w-full mt-2" onChange={e => {if (e.target.files) add(e.target.files); e.target.value = '';}} />
    </label>
    <p role="status">{items.filter(s => s.imageUrl).length} of {items.length} ready. {notice}</p>
    {items.map((item, index) => <div key={item.key} className="flex flex-wrap items-center gap-3">
      <Image src={item.preview || item.imageUrl} alt={item.file?.name || `Screenshot ${index+1}`} width={96} height={64} unoptimized />
      <input className="min-w-0 flex-1 rounded bg-slate-800 p-2" aria-label={`Caption ${index+1}`} placeholder="Caption" value={item.caption ?? ''} onChange={e => patch(item.key,{caption:e.target.value})}/>
      {[-1,1].map(step => <button key={step} type="button" disabled={index+step<0 || index+step>=items.length} onClick={() => change(list => {const next = [...list]; [next[index],next[index+step]] = [next[index+step],next[index]]; return next;})}>{step<0?'Up':'Down'}</button>)}
      <button type="button" onClick={() => {requests.current.get(item.key)?.abort(); if (item.preview) {URL.revokeObjectURL(item.preview); previews.current.delete(item.preview);} change(list => list.filter(s => s.key !== item.key));}}>Remove</button>
      {item.error ? <span role="alert">{item.error} <button type="button" onClick={() => upload(item)}>Retry</button></span> : !item.imageUrl && <span role="status">Uploading…</span>}
    </div>)}
  </fieldset>;
}
