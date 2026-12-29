'use client';

import { useEffect, useRef } from 'react';

export function ScrollReveal() {
  const revealed = useRef(new WeakSet<Element>());
  useEffect(() => {
    const seen = revealed.current;
    const main = document.querySelector('.portfolio-home main');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (!main || motion.matches || !window.IntersectionObserver || !Element.prototype.animate) return;
    const active = new Map<Element, Animation[]>();
    const selector = '[data-reveal], [data-reveal-grid] > .recess-boundary';
    let stopped = false;
    const observer = new IntersectionObserver(entries => {
      const counts = new Map<Element, number>();
      for (const { target, isIntersecting } of entries) {
        if (stopped || !isIntersecting || seen.has(target)) continue;
        seen.add(target);
        observer.unobserve(target);
        if (target.matches(':focus-within')) continue;
        const section = target.closest('section')!;
        const index = counts.get(section) ?? 0;
        counts.set(section, index + 1);
        const direction = target.getAttribute('data-reveal');
        const horizontal = innerWidth >= 1024 && (direction === 'left' || direction === 'right');
        const distance = horizontal ? (direction === 'left' ? -18 : 18) : innerWidth < 768 ? 12 : 16;
        const translate = (fraction: number) => `translate${horizontal ? 'X' : 'Y'}(${distance * fraction}px)`;
        const heading = target.matches('h2');
        const timing = { duration: heading ? 1600 : 1800, delay: Math.min(index, 3) * 120, fill: 'backwards' as const };
        const movement = target.animate([{ transform: translate(1) }, { transform: 'none' }], { ...timing, easing: 'cubic-bezier(.37,0,.25,1)' });
        const fade = target.animate([
          { opacity: .45, filter: heading ? 'blur(2px)' : 'none' },
          { offset: .25, opacity: .60 },
          { offset: .5, opacity: .80 },
          { offset: .75, opacity: .95, filter: 'none' },
          { opacity: 1, filter: 'none' },
        ], timing);
        active.set(target, [movement, fade]);
        fade.onfinish = () => { active.delete(target); };
      }
    }, { rootMargin: '0px 0px 24px' });
    function observe() {
      main?.querySelectorAll(selector).forEach(el => {
        if (!seen.has(el) && !el.closest('[role=dialog]')) observer.observe(el);
      });
    }
    function focus(event: Event) {
      for (const [el, animation] of active) {
        if (el.contains(event.target as Node)) {
          animation.forEach(item => item.cancel());
          active.delete(el);
        }
      }
    }
    const changes = new MutationObserver(observe);
    function stop() {
      stopped = true;
      changes.disconnect();
      observer.disconnect();
      active.forEach(group => group.forEach(item => item.cancel()));
      active.clear();
      main?.removeEventListener('focusin', focus);
      motion.removeEventListener('change', stop);
    }
    observe();
    changes.observe(main, { childList: true, subtree: true });
    main.addEventListener('focusin', focus);
    motion.addEventListener('change', stop);
    return stop;
  }, []);
  return null;
}
