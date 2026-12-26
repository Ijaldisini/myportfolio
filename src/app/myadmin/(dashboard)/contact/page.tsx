'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, Mail, MapPin } from 'lucide-react';

interface ContactOverviewData {
  email: string;
  location: string;
  githubUrl: string;
  linkedinUrl: string;
  instagramUrl: string;
}

export default function ContactAdminPage() {
  const [data, setData] = useState<ContactOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadContactChannels = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [aboutRes, heroRes] = await Promise.all([
        fetch('/api/about', { cache: 'no-store' }),
        fetch('/api/hero', { cache: 'no-store' }),
      ]);

      if (!aboutRes.ok || !heroRes.ok) {
        throw new Error('Failed to load contact channel configuration.');
      }

      const [about, hero] = await Promise.all([aboutRes.json(), heroRes.json()]);

      setData({
        email: about?.email ?? '',
        location: about?.location ?? '',
        githubUrl: hero?.githubUrl ?? '',
        linkedinUrl: hero?.linkedinUrl ?? '',
        instagramUrl: hero?.instagramUrl ?? '',
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load contact channels.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadContactChannels(), 0);
    return () => window.clearTimeout(timer);
  }, [loadContactChannels]);

  return (
    <main className="mx-auto max-w-5xl space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Content management</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">Contact Channels</h1>
        <p className="mt-2 text-sm text-slate-400">
          Public contact methods are aggregated from your About and Hero records. Edit them directly in their source sections.
        </p>
      </header>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadContactChannels()}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold hover:bg-white/10"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div role="status" className="rounded-2xl border border-white/10 bg-[#0F172A] p-8 text-sm text-slate-400">
          Loading contact channels...
        </div>
      ) : data ? (
        <div className="grid gap-6 md:grid-cols-2">
          <section className="space-y-4 rounded-2xl border border-white/10 bg-[#0F172A] p-6 shadow-xl shadow-black/10">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
              <h2 className="text-base font-semibold text-white">Direct Contact (About)</h2>
              <Link href="/myadmin/about" className="text-xs font-semibold text-violet-300 hover:text-violet-200">
                Edit in About
              </Link>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3 rounded-xl border border-white/5 bg-[#111C30]/70 p-3.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-violet-300" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-wide text-slate-400">Email</p>
                  <p className="mt-0.5 break-all font-medium text-slate-100">{data.email || 'Not configured'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-white/5 bg-[#111C30]/70 p-3.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-violet-300" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-wide text-slate-400">Location</p>
                  <p className="mt-0.5 font-medium text-slate-100">{data.location || 'Not configured'}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-white/10 bg-[#0F172A] p-6 shadow-xl shadow-black/10">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
              <h2 className="text-base font-semibold text-white">Social Profiles (Hero)</h2>
              <Link href="/myadmin/hero" className="text-xs font-semibold text-violet-300 hover:text-violet-200">
                Edit in Hero
              </Link>
            </div>

            <div className="space-y-3 text-sm">
              {[
                { label: 'GitHub', value: data.githubUrl },
                { label: 'LinkedIn', value: data.linkedinUrl },
                { label: 'Instagram', value: data.instagramUrl },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-[#111C30]/70 p-3.5"
                >
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-wide text-slate-400">{item.label}</p>
                    <p className="mt-0.5 truncate font-medium text-slate-100">{item.value || 'Not configured'}</p>
                  </div>
                  {item.value && (
                    <a
                      href={item.value}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${item.label}`}
                      className="shrink-0 rounded-lg border border-white/10 bg-white/5 p-2 text-violet-200 hover:bg-white/10"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : null}
    </main>
  );
}
