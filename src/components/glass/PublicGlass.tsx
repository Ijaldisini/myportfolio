'use client';

import { navOptics } from './navOptics';
import { useLayoutEffect, useRef, type ReactNode } from 'react';

export function PublicGlass({ children, home }: { children: ReactNode; home?: boolean }) {
  return <div className={home ? 'portfolio portfolio-home' : 'portfolio'}>{children}</div>;
}

export function GlassAction({ children, active, wide }: { children: ReactNode; active?: number; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ id: number; left: number; links: HTMLAnchorElement[]; start: number; origin: HTMLAnchorElement } | null>(null);
  const pending = useRef<HTMLAnchorElement | null>(null);
  const suppress = useRef(false);
  function position(link: HTMLAnchorElement, center = link.offsetLeft + link.offsetWidth / 2) {
    const host = ref.current!;
    const width = link.offsetWidth;
    host.style.setProperty('--lens-x', center + 'px');
    host.style.setProperty('--lens-width', width + 'px');
    host.dataset.positioned = '';
  }
  useLayoutEffect(() => {
    if (ref.current) return navOptics(ref.current);
  }, []);
  useLayoutEffect(() => {
    const host = ref.current;
    if (!host) return;
    const update = () => {
      const link = host.querySelector<HTMLAnchorElement>('[aria-current]');
      if (!link?.offsetWidth || gesture.current) return;
      if (pending.current === link) pending.current = null;
      position(pending.current || link);
    };
    const reset = () => { pending.current = null; update(); };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(host);
    host.querySelectorAll('a').forEach(link => observer.observe(link));
    window.addEventListener('scrollend', reset);
    window.addEventListener('wheel', reset);
    window.addEventListener('popstate', reset);
    return () => {
      observer.disconnect();
      window.removeEventListener('scrollend', reset);
      window.removeEventListener('wheel', reset);
      window.removeEventListener('popstate', reset);
    };
  }, [active]);
  if (active === undefined) return <div className="public-action" style={{ width: wide ? '100%' : undefined }}>{children}</div>;
  function preview(x: number) {
    const g = gesture.current!;
    if (Math.abs(x - g.start) < 5 && !ref.current!.hasAttribute('data-dragging')) return g.origin;
    ref.current!.dataset.dragging = '';
    const center = x - g.left;
    const link = g.links.reduce((a,b) => Math.abs(a.offsetLeft + a.offsetWidth/2 - center) < Math.abs(b.offsetLeft + b.offsetWidth/2 - center) ? a : b);
    const margin = link.offsetWidth / 2 + 10;
    position(link, Math.max(margin, Math.min(ref.current!.clientWidth - margin, center)));
    return link;
  }
  function cancel() {
    if (!gesture.current) return;
    gesture.current = null;
    const host = ref.current!;
    delete host.dataset.pressed;
    delete host.dataset.dragging;
    const link = pending.current || host.querySelector<HTMLAnchorElement>('[aria-current]');
    if (link) position(link);
  }
  return <div ref={ref} className="public-segments"
    onDragStart={event => event.preventDefault()}
    onPointerDown={event => {
      if (event.button !== 0 || !event.isPrimary || !(event.target instanceof Element)) return;
      const origin = event.target.closest('a') ?? [...event.currentTarget.querySelectorAll('a')].find(link => { const box = link.getBoundingClientRect(); return event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom; });
      if (!origin) return;
      const host = event.currentTarget;
      suppress.current = false;
      gesture.current = { id: event.pointerId, left: host.getBoundingClientRect().left, links: [...host.querySelectorAll('a')], start: event.clientX, origin };
      host.setPointerCapture(event.pointerId);
      host.dataset.pressed = '';
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) cancel(); else position(origin);
    }}
    onPointerMove={event => { if (gesture.current?.id === event.pointerId) preview(event.clientX); }}
    onPointerCancel={cancel} onLostPointerCapture={cancel}
    onPointerUp={event => {
      const g = gesture.current;
      if (!g || g.id !== event.pointerId) return;
      const link = Math.abs(event.clientX - g.start) < 5 ? g.origin : preview(event.clientX);
      gesture.current = null;
      delete event.currentTarget.dataset.pressed;
      delete event.currentTarget.dataset.dragging;
      suppress.current = true;
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) { suppress.current = false; return; }
      link.click();
    }}
    onClickCapture={event => {
      if (event.detail && suppress.current) { event.preventDefault(); event.stopPropagation(); suppress.current = false; return; }
      const link = event.target instanceof Element && event.target.closest('a');
      if (!link) return;
      pending.current = link.hasAttribute('aria-current') ? null : link;
      position(link);
    }}>
    <span aria-hidden="true" className="nav-lens"><span></span></span><canvas aria-hidden="true" />{children}
  </div>;
}
