import { SmokeyBackground } from '@/features/auth/components/SmokeyBackground';
import { LoginForm } from '@/features/auth/components/LoginForm';

export default function LoginPage() {
  return (
    <main className="portfolio cms-login">
      <SmokeyBackground />
      <div className="login-glass">
        <h1 className="mb-6 text-center text-2xl font-semibold">Admin Login</h1>

        <LoginForm />
      </div>
    </main>
  );
}
