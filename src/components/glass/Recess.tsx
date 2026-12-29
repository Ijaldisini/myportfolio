'use client';

import { useEffect, useRef, type ReactNode } from 'react';

export function Recess({ children, reveal, className = "recess-boundary" }: { children: ReactNode; className?: string; reveal?: string }) {
  const boundary = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const outer = boundary.current!;
    const card = outer.firstElementChild as HTMLElement;
    const media = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
    const idle = { x: 0, y: 0, lightX: 0, lightY: 0, depth: 0, opacity: 0 };
    let current = { ...idle }, target = { ...idle };
    let frame = 0, last = 0;
    let bounds: DOMRect | undefined;
    function reset() {
      cancelAnimationFrame(frame);
      frame = last = 0;
      current = { ...idle };
      target = { ...idle };
      bounds = undefined;
      for (const prop of ['transform', '--light-x', '--light-y', '--light-opacity']) card.style.removeProperty(prop);
    }
    function tick(now: number) {
      const dt = Math.max(0, Math.min(64, now - last));
      last = now;
      const returning = !target.depth;
      let settled = true;
      for (const key of Object.keys(current) as (keyof typeof current)[]) {
        const tau = returning ? 150 : key.startsWith('light') ? 85 : 105;
        const next = target[key] + (current[key] - target[key]) * Math.exp(-dt / tau);
        if (Math.abs(next - target[key]) < .001) current[key] = target[key];
        else { current[key] = next; settled = false; }
      }
      if (settled && returning) return reset();
      const { x, y, depth, opacity, lightX, lightY } = current;
      card.style.transform = `perspective(1400px) rotateX(${-y * 3}deg) rotateY(${x * 3}deg) scale(${1 - depth * .015})`;
      card.style.setProperty('--light-x', `${50 + lightX * 50}%`);
      card.style.setProperty('--light-y', `${50 + lightY * 50}%`);
      card.style.setProperty('--light-opacity', String(opacity));
      frame = settled ? 0 : requestAnimationFrame(tick);
    }
    function start() {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
    function move(event: PointerEvent) {
      if (!media.matches || event.pointerType !== 'mouse') return;
      bounds ??= outer.getBoundingClientRect();
      const axis = (value: number) => Math.max(-1, Math.min(1, value * 2 - 1));
      const x = axis((event.clientX - bounds.left) / bounds.width);
      const y = axis((event.clientY - bounds.top) / bounds.height);
      target = { x, y, lightX: x, lightY: y, depth: 1, opacity: 1 };
      start();
    }
    function leave() {
      if (!target.depth) return;
      target = { ...idle, lightX: current.lightX, lightY: current.lightY };
      bounds = undefined;
      start();
    }
    function invalidate() { bounds = undefined; }
    window.addEventListener('scroll', invalidate, true);
    window.addEventListener('resize', invalidate);
    outer.addEventListener('pointerenter', move);
    outer.addEventListener('pointermove', move);
    outer.addEventListener('pointerleave', leave);
    outer.addEventListener('pointercancel', reset);
    media.addEventListener('change', reset);
    return () => {
      reset();
      window.removeEventListener('scroll', invalidate, true);
      window.removeEventListener('resize', invalidate);
      outer.removeEventListener('pointerenter', move);
      outer.removeEventListener('pointermove', move);
      outer.removeEventListener('pointerleave', leave);
      outer.removeEventListener('pointercancel', reset);
      media.removeEventListener('change', reset);
    };
  }, []);
  return <div data-reveal={reveal} className={className} ref={boundary}>{children}</div>;
}