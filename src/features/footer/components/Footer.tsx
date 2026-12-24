import React from 'react';
import Link from 'next/link';
import { Mail } from 'lucide-react';
import { siGithub, siInstagram } from 'simple-icons/icons';

const navLinks = [
  { label: 'About', href: '/#about' },
  { label: 'Experience', href: '#experience' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Certificates', href: '/#certificates' },
  { label: 'Contact', href: '/#contact' },
];

export function Footer() {
  const currentYear = new Date().getFullYear();
  const fullName = 'Rdtyazall.';
  const bio = 'Selalu belajar untuk menjadi lebih baik lagi.';
  const email = 'radityafd07@gmail.com';
  
  const socialLinks = [
    {
      label: '@rdtyazall',
      href: 'https://instagram.com/rdtyazall',
      icon: siInstagram,
      ariaLabel: 'Instagram Profile',
    },
    {
      label: 'linkedin.com/in/raditya-fahrizal',
      href: 'https://linkedin.com/in/raditya-fahrizal',
      svgPath: 'M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2v-8.37H6.46M7.83 6.35c-.9 0-1.63.73-1.63 1.63s.73 1.63 1.63 1.63 1.63-.73 1.63-1.63-.73-1.63-1.63-1.63Z',
      ariaLabel: 'LinkedIn Profile',
    },
    {
      label: 'github.com/ijaldisini',
      href: 'https://github.com/ijaldisini',
      icon: siGithub,
      ariaLabel: 'GitHub Profile',
    },
  ];

  return (
    <footer className="w-full bg-[#091A2F] border-t border-[rgba(203,213,225,0.08)] pt-16 pb-16 text-[#94A3B8] font-sans">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12 pb-16">
          {/* Column 1 — Brand & Bio (span 4.5 -> lg:col-span-5) */}
          <div className="lg:col-span-5 space-y-5">
            <Link href="#hero" className="inline-block text-4xl font-extrabold tracking-tight text-white hover:text-[#DCCEFF] transition-colors font-sans">
              {fullName}
            </Link>
            <p className="text-lg text-[#94A3B8] leading-relaxed max-w-md font-sans">
              {bio}
            </p>
            <div className="pt-2">
              <a
                href={`mailto:${email}`}
                className="inline-flex items-center gap-3 text-lg text-[#E2E8F0] hover:text-[#DCCEFF] transition-colors font-medium"
              >
                <Mail className="w-5 h-5 text-[#DCCEFF]" />
                <span>{email}</span>
              </a>
            </div>
          </div>

          {/* Column 2 — Navigation Links (span 3 -> lg:col-span-3 lg:col-start-6) */}
          <div className="lg:col-span-3 lg:col-start-6 space-y-5">
            <h3 className="text-lg font-bold tracking-wider uppercase text-white font-sans">
              NAVIGATION
            </h3>
            <ul className="space-y-2.5">
              {navLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-lg text-[#94A3B8] hover:text-white transition-colors block py-0.5"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 — Social Connections / Connect (span 4 -> lg:col-span-4 lg:col-start-9) */}
          <div className="lg:col-span-4 lg:col-start-9 space-y-5">
            <h3 className="text-lg font-bold tracking-wider uppercase text-white font-sans">
              CONNECT
            </h3>
            <div className="space-y-4 pt-1">
              {socialLinks.map((social) => {
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.ariaLabel}
                    className="flex items-center gap-3 text-lg text-[#DCCEFF] hover:text-white transition-colors group w-fit lg:whitespace-nowrap"
                  >
                    <span className="w-5 h-5 flex items-center justify-center text-[#DCCEFF] group-hover:scale-110 transition-transform">
                      <svg
                        role="img"
                        viewBox="0 0 24 24"
                        className="w-5 h-5 fill-current"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path d={social.icon ? social.icon.path : social.svgPath} />
                      </svg>
                    </span>
                    <span className="font-medium underline-offset-4 hover:underline">{social.label}</span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="pt-8 border-t border-[rgba(203,213,225,0.08)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#64748B] font-sans">
          <p>© {currentYear} {fullName}</p>
        </div>
      </div>
    </footer>
  );
}
