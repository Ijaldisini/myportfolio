import { SmokeyBackground } from '@/features/auth/components/SmokeyBackground';
import { LoginForm } from '@/features/auth/components/LoginForm';

export default function LoginPage() {
  return (
    <main className="portfolio cms-login">
      <SmokeyBackground />
      <div className="login-glass">
        <p className="mb-2 text-center text-sm">Raditya Fahrizal - Portfolio&apos;s</p>
        <h1 className="mb-6 text-center text-2xl font-semibold">Admin Login</h1>

        <LoginForm />
      </div>
    </main>
  );
}
