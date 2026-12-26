import HeroForm from '@/components/forms/HeroForm';

export default function HeroAdminPage() {
  return (
    <main className="mx-auto max-w-5xl space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Content management</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">Hero Management</h1>
        <p className="mt-2 text-sm text-slate-400">
          Manage your homepage hero headline, introduction, CTA labels, social links, and portrait.
        </p>
      </header>
      <HeroForm />
    </main>
  );
}
