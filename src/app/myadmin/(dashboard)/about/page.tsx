import { AboutForm } from '@/components/forms/AboutForm';

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Content management</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">About Management</h1>
        <p className="mt-2 text-sm text-slate-400">
          Update your personal profile, biography, location, and public contact email.
        </p>
      </header>
      <AboutForm />
    </main>
  );
}
