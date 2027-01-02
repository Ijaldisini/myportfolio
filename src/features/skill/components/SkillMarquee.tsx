'use client';

import { flushSync } from 'react-dom';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

export function SkillMarquee({ children }: { children: ReactNode }) {
  const viewport = useRef<HTMLDivElement>(null);
  const group = useRef<HTMLUListElement>(null);
  const [copies, setCopies] = useState(1);
  const [paused, setPaused] = useState(false);

  useLayoutEffect(() => {
    const box = viewport.current!;
    const list = group.current!;
    const measure = () => {
      const width = list.getBoundingClientRect().width;
      if (!width) return;
      box.style.setProperty('--distance', `${width}px`);
      box.style.setProperty('--duration', `${width / 25}s`);
      setCopies(Math.ceil(box.clientWidth / width) + 1);
    };
    const observer = new ResizeObserver(() => flushSync(measure));
    observer.observe(box);
    observer.observe(list);
    measure();
    return () => observer.disconnect();
  }, []);

  return (
    <div className="skill-marquee">
      <div ref={viewport} className="skill-window">
        <div className="skill-track" style={{ animationPlayState: paused ? 'paused' : 'running' }}>
          <ul ref={group}>{children}</ul>
          {Array.from({ length: copies }, (_, i) => <ul key={i} aria-hidden="true" inert>{children}</ul>)}
        </div>
      </div>
      <button type="button" onClick={() => setPaused(!paused)}>{paused ? 'Resume' : 'Pause'} skills</button>
    </div>
  );
}
