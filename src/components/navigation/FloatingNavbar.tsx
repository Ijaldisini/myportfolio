'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavItem {
  label: string;
  href: string;
}

const navItems: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/#about' },
  { label: 'Experience', href: '#experience' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '/projects' },
  { label: 'Certificates', href: '/#certificates' },
  { label: 'Contact', href: '/#contact' },
];

export function FloatingNavbar() {
  const pathname = usePathname();
  const isProjectsPage = pathname.startsWith('/projects');

  const [activeSection, setActiveSection] = useState(() => (isProjectsPage ? '/projects' : '/'));
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navRef = useRef<HTMLElement | null>(null);

  // Keep activeSection in sync if pathname changes.
  const prevPathnameRef = useRef(pathname);
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      setActiveSection(pathname.startsWith('/projects') ? '/projects' : '/');
    }
  }, [pathname]);

  // Cross-page anchor scroll handler on homepage after navigation from /projects or other routes
  useEffect(() => {
    if (pathname !== '/') {
      return;
    }

    const hash = window.location.hash;
    if (!hash) {
      return;
    }

    const sectionId = hash.substring(1);
    const timer = setTimeout(() => {
      setActiveSection(hash);
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);

    return () => clearTimeout(timer);
  }, [pathname]);

  // Scroll spy for active section tracking
  useEffect(() => {
    // Scroll spy only runs when pathname is '/'
    if (pathname !== '/') {
      return;
    }

    const updateActiveSection = () => {
      const activationLine = 200;
      let currentSection = '/';

      for (const item of navItems) {
        if (item.href === '/') {
          if (window.scrollY < 200) {
            currentSection = '/';
          }
          continue;
        }
        const sectionHash = item.href.startsWith('/#') ? item.href.slice(1) : item.href;
        if (!sectionHash.startsWith('#')) {
          continue;
        }

        const sectionId = sectionHash.substring(1);
        const element = document.getElementById(sectionId);

        if (!element) continue;

        if (element.getBoundingClientRect().top <= activationLine) {
          currentSection = sectionHash;
        }
      }

      // Ensure Contact becomes active at the bottom of the page.
      const isAtPageBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;

      if (isAtPageBottom) {
        currentSection = '#contact';
      }

      setActiveSection(currentSection);
    };

    updateActiveSection();

    window.addEventListener('scroll', updateActiveSection, {
      passive: true,
    });

    return () => {
      window.removeEventListener('scroll', updateActiveSection);
    };
  }, [pathname]);

  // Close menu when clicking outside or pressing Escape.
  useEffect(() => {
    if (!isMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !navRef.current?.contains(event.target)
      ) {
        setIsMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isMenuOpen]);

  // Close mobile menu when entering desktop viewport.
  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 768px)');

    const handleResize = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsMenuOpen(false);
      }
    };

    mediaQuery.addEventListener('change', handleResize);

    return () => {
      mediaQuery.removeEventListener('change', handleResize);
    };
  }, []);

  const getResolvedHref = (href: string) => {
    if (href === '/projects' || href === '/') return href;
    if (href.startsWith('/#')) return href;
    if (href.startsWith('#')) return pathname === '/' ? href : `/${href}`;
    return href;
  };

  const handleNavigation = (href: string) => {
    const sectionHash = href.startsWith('/#') ? href.slice(1) : href;
    if (href === '/projects') {
      setActiveSection('/projects');
    } else if (href === '/') {
      setActiveSection('/');
    } else if (sectionHash.startsWith('#')) {
      setActiveSection(sectionHash);
      if (pathname === '/') {
        const element = document.getElementById(sectionHash.substring(1));
        if (element) element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    setIsMenuOpen(false);
  };

  return (
    <header className="fixed top-4 md:top-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
      <nav
        ref={navRef}
        aria-label="Main navigation"
        className="relative w-full max-w-105 md:w-auto md:max-w-none pointer-events-auto"
      >
        {/* MOBILE NAVBAR */}
        <div className="flex md:hidden items-center justify-between px-4 py-2 rounded-full border border-[rgba(203,213,225,0.30)] bg-[rgba(255,255,255,0.08)] backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.37)]">
          <span className="text-sm font-semibold tracking-wide text-[#F8FAFC]">
            iZall.
          </span>

          <button
            type="button"
            onClick={() => setIsMenuOpen((previous) => !previous)}
            aria-label={
              isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[rgba(203,213,225,0.20)] bg-[rgba(255,255,255,0.06)] transition-all duration-200 hover:bg-[rgba(220,206,255,0.14)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DCCEFF]"
          >
            <span className="flex flex-col items-center justify-center gap-1.25">
              <span
                className={`h-0.5 w-5 rounded-full bg-[#F8FAFC] transition-all duration-300 ${
                  isMenuOpen ? 'translate-y-1.75 rotate-45' : ''
                }`}
              />
              <span
                className={`h-0.5 w-5 rounded-full bg-[#F8FAFC] transition-all duration-300 ${
                  isMenuOpen ? 'opacity-0' : 'opacity-100'
                }`}
              />
              <span
                className={`h-0.5 w-5 rounded-full bg-[#F8FAFC] transition-all duration-300 ${
                  isMenuOpen ? '-translate-y-1.75 -rotate-45' : ''
                }`}
              />
            </span>
          </button>
        </div>

        {/* MOBILE DROPDOWN MENU */}
        <div
          id="mobile-navigation"
          aria-hidden={!isMenuOpen}
          className={`absolute left-0 right-0 top-[calc(100%+12px)] origin-top rounded-2xl border border-[rgba(203,213,225,0.30)] bg-[rgba(35,52,74,0.92)] p-2 shadow-[0_12px_40px_rgba(0,0,0,0.40)] backdrop-blur-2xl transition-all duration-300 md:hidden ${
            isMenuOpen
              ? 'visible translate-y-0 scale-100 opacity-100'
              : 'invisible -translate-y-2 scale-[0.98] opacity-0 pointer-events-none'
          }`}
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const sectionHash = item.href.startsWith('/#') ? item.href.slice(1) : item.href;
              const isActive = activeSection === sectionHash || activeSection === item.href;
              const resolvedHref = getResolvedHref(item.href);

              return (
                <Link
                  key={item.label}
                  href={resolvedHref}
                  tabIndex={isMenuOpen ? 0 : -1}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => handleNavigation(item.href)}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'border border-[rgba(220,206,255,0.25)] bg-[rgba(220,206,255,0.16)] text-[#DCCEFF]'
                      : 'border border-transparent text-[#E2E8F0] hover:bg-[rgba(255,255,255,0.06)] hover:text-[#DCCEFF]'
                  }`}
                >
                  {item.label}

                  {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#DCCEFF] shadow-[0_0_8px_rgba(220,206,255,0.8)]" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        {/* DESKTOP NAVBAR */}
        <div className="hidden md:flex items-center gap-1 sm:gap-2 rounded-full border border-[rgba(203,213,225,0.30)] bg-[rgba(255,255,255,0.08)] px-3 py-2 shadow-[0_8px_32px_rgba(0,0,0,0.37)] backdrop-blur-xl">
          {navItems.map((item) => {
            const sectionHash = item.href.startsWith('/#') ? item.href.slice(1) : item.href;
            const isActive = activeSection === sectionHash || activeSection === item.href;
            const resolvedHref = getResolvedHref(item.href);

            return (
              <Link
                key={item.label}
                href={resolvedHref}
                aria-current={isActive ? 'location' : undefined}
                onClick={() => handleNavigation(item.href)}
                className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-200 lg:text-sm ${
                  isActive
                    ? 'border-[rgba(220,206,255,0.30)] bg-[rgba(220,206,255,0.18)] text-[#DCCEFF] shadow-inner'
                    : 'border-transparent text-[#E2E8F0] hover:bg-[rgba(255,255,255,0.05)] hover:text-[#DCCEFF]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
