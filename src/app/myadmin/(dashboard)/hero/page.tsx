import HeroForm from '@/components/forms/HeroForm';

export default function HeroAdminPage() {
  return (
    <div className="mx-auto max-w-5xl p-10">
      <h1 className="mb-8 text-3xl font-bold">Hero Section</h1>

      <HeroForm />
    </div>
  );
}
