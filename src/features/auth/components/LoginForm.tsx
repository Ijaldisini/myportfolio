'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { loginSchema } from '@/validations/auth.validation';
import { Mail, LockKeyhole } from 'lucide-react';
import { Input } from '@/components/ui/Input';

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const [authError, setAuthError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(data: LoginFormData) {
    setAuthError('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setAuthError(result.message || 'Invalid credentials.');
        return;
      }

      router.push('/myadmin/dashboard');
      router.refresh();
    } catch {
      setAuthError('Network error while signing in. Please try again.');
    }
  }

  return (
    <form aria-busy={isSubmitting} onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {authError && (
        <div role="alert" className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {authError}
        </div>
      )}

      <div>
        <div className="login-field">
          <Mail aria-hidden="true" size={18} />
          <Input id="email" autoComplete="username" placeholder=" " aria-invalid={!!errors.email} {...register('email')} />
          <label htmlFor="email">Email</label>
        </div>

        {errors.email && (
          <p role="alert" className="mt-1 text-sm text-red-200">{errors.email.message}</p>
        )}
      </div>

      <div>
        <div className="login-field">
          <LockKeyhole aria-hidden="true" size={18} />
          <Input id="password" type="password" autoComplete="current-password" placeholder=" " aria-invalid={!!errors.password} {...register('password')} />
          <label htmlFor="password">Password</label>
        </div>

        {errors.password && (
          <p role="alert" className="mt-1 text-sm text-red-200">{errors.password.message}</p>
        )}
      </div>

      <div className="public-action w-full"><button type="submit" className="portfolio-action portfolio-primary w-full disabled:opacity-50" disabled={isSubmitting}>
        {isSubmitting ? 'Signing in...' : 'Sign In'}
      </button></div>
    </form>
  );
}
