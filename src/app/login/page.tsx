'use client';

import { Suspense, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { PublicShell } from '@/components/layout/public-shell';
import { authClient, refreshJwtFromSession } from '@/lib/auth-client';
import { useAuth } from '@/providers/auth-provider';
import { ROLE_REDIRECTS } from '@/types';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const DEMO_ACCOUNTS = [
  {
    label: 'Customer',
    email: 'customer@nexwaste.com',
    password: 'Customer@1234',
  },
  {
    label: 'Operator',
    email: 'operator1@nexwaste.com',
    password: 'Operator@1234',
  },
  {
    label: 'Admin',
    email: 'admin@nexwaste.com',
    password: 'Admin@1234',
  },
] as const;

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.4c-.24 1.26-.97 2.33-2.06 3.05l3.33 2.58c1.94-1.79 3.06-4.43 3.06-7.56 0-.73-.07-1.43-.19-2.1H12v.13Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.77 0 5.1-.92 6.8-2.49l-3.33-2.58c-.92.62-2.1.99-3.47.99-2.67 0-4.93-1.8-5.74-4.22H2.82v2.66A10.24 10.24 0 0 0 12 22Z"
      />
      <path
        fill="#4A90E2"
        d="M6.26 13.7A6.14 6.14 0 0 1 5.94 12c0-.59.11-1.16.32-1.7V7.64H2.82A10.24 10.24 0 0 0 1.76 12c0 1.65.4 3.21 1.06 4.36l3.44-2.66Z"
      />
      <path
        fill="#FBBC05"
        d="M12 6.08c1.51 0 2.86.52 3.93 1.54l2.94-2.94C17.09 2.99 14.77 2 12 2A10.24 10.24 0 0 0 2.82 7.64l3.44 2.66C7.07 7.88 9.33 6.08 12 6.08Z"
      />
    </svg>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading: authLoading, refreshUser } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    if (!authLoading && user) {
      router.replace(ROLE_REDIRECTS[user.role]);
    }
  }, [authLoading, user, router]);

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);

    try {
      const { error } = await authClient.signIn.email({
        email: values.email,
        password: values.password,
      });

      if (error) {
        const msg =
          error.message ??
          (error.status === 403
            ? 'Access blocked by server (HTTP 403). Check that the NexWaste API is running on the configured port.'
            : 'Invalid email or password.');
        setServerError(msg);
        toast.error(msg);
        return;
      }

      await refreshJwtFromSession();
      const profile = await refreshUser();

      if (!profile) {
        const msg =
          'Your session could not be verified. Check if your account is active and cookies are allowed.';
        setServerError(msg);
        toast.error(msg);
        return;
      }

      toast.success(`Signed in as ${profile.name} (${profile.role})`);
      const nextUrl = searchParams.get('next');
      if (
        nextUrl &&
        nextUrl.startsWith('/') &&
        !nextUrl.startsWith('//') &&
        ((profile.role === 'CUSTOMER' && nextUrl.startsWith('/dashboard')) ||
          (profile.role === 'OPERATOR' && nextUrl.startsWith('/operator')) ||
          (profile.role === 'ADMIN' && nextUrl.startsWith('/admin')))
      ) {
        router.replace(nextUrl);
        return;
      }

      router.replace(ROLE_REDIRECTS[profile.role]);
    } catch {
      const msg =
        'Unable to reach the NexWaste authentication server. Make sure the backend is running.';
      setServerError(msg);
      toast.error(msg);
    }
  };

  const handleGoogleSignIn = async () => {
    setServerError(null);
    setGoogleLoading(true);
    try {
      const callbackURL = `${window.location.origin}/auth/callback`;
      const { error } = await authClient.signIn.social({
        provider: 'google',
        callbackURL,
      });
      if (error) {
        const msg = error.message ?? 'Unable to initiate Google sign-in.';
        setServerError(msg);
        toast.error(msg);
        setGoogleLoading(false);
      }
    } catch {
      setServerError('Unable to reach authentication server.');
      setGoogleLoading(false);
    }
  };

  const fillDemo = (email: string, password: string, label: string) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', password, { shouldValidate: true });
    setServerError(null);
    toast.info(`Loaded ${label} demo credentials — click Sign In to enter.`);
  };

  return (
    <div className="bg-eco-mist py-12 lg:py-18 border-b border-[#e2ece5]">
      <section className="nw-container">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-[3px] border border-[#d6e5db] bg-white shadow-shell"
        >
          {/* Left Editorial Forest Visual Panel */}
          <div className="relative hidden lg:flex lg:col-span-6 min-h-[640px] flex-col justify-end p-11 overflow-hidden bg-forest">
            <Image
              src="/hero-image.jpg"
              alt="NexWaste dusk residential collection operations"
              fill
              className="object-cover object-[68%_center] opacity-65"
              priority
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(4,51,29,0.38) 0%, rgba(4,51,29,0.82) 56%, rgba(4,43,24,0.97) 100%)',
              }}
            />
            <div className="absolute inset-0 nw-dot-matrix opacity-40 pointer-events-none" />

            <div className="relative z-10 space-y-5">
              <span className="nw-eyebrow nw-eyebrow-light">
                Role-Based Workspace
              </span>
              <h1 className="text-[40px] font-extrabold leading-[1.08] tracking-[-0.03em] text-white">
                Operational Clarity.{' '}
                <span className="text-eco-lime">Accountable Teams.</span>
              </h1>
              <p className="max-w-md text-[14px] leading-[1.8] text-white/80">
                Sign in to request scheduled waste pickups, manage field
                collection routes, verify per-kilogram sorting, or oversee
                city-wide recycling metrics.
              </p>

              <div className="grid grid-cols-3 gap-4 pt-5 border-t border-white/15">
                <div>
                  <p className="text-2xl font-extrabold tracking-tight text-white">
                    3 Roles
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/65">
                    Strict RBAC Guards
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold tracking-tight text-eco-lime">
                    JWKS
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/65">
                    Verified Bearer Auth
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold tracking-tight text-white">
                    100%
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/65">
                    Traceable Weights
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Crisp Editorial White Form Panel */}
          <div className="lg:col-span-6 p-7 sm:p-11 lg:p-13 flex flex-col justify-center bg-white">
            <div className="max-w-md w-full mx-auto space-y-6">
              <div>
                <span className="nw-eyebrow">Workspace Access</span>
                <h2 className="mt-2.5 text-[34px] sm:text-[38px] font-extrabold leading-[1.08] tracking-[-0.03em] text-forest">
                  Welcome Back.
                </h2>
                <p className="mt-2 text-[14px] text-ink-muted">
                  Sign in with your credentials or Google account to enter your
                  role-specific dashboard.
                </p>
              </div>

              {serverError && (
                <div className="flex items-start gap-2.5 rounded-[3px] border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                  <span>{serverError}</span>
                </div>
              )}

              {/* Google OAuth Button */}
              <button
                type="button"
                disabled={googleLoading || isSubmitting}
                onClick={handleGoogleSignIn}
                className="flex w-full min-h-[48px] items-center justify-center gap-2.5 rounded-[3px] border border-[#cbd8d0] bg-white px-4 py-2.5 text-[13px] font-bold text-forest hover:border-forest hover:bg-eco-mist transition-all disabled:opacity-50 cursor-pointer"
              >
                {googleLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-forest-mid" />
                ) : (
                  <GoogleIcon />
                )}
                <span>Continue with Google</span>
              </button>

              <div className="relative flex items-center py-0.5">
                <div className="flex-grow border-t border-[#e2ece5]" />
                <span className="mx-3 shrink-0 text-[10.5px] font-bold uppercase tracking-[0.15em] text-ink-muted">
                  Or Email &amp; Password
                </span>
                <div className="flex-grow border-t border-[#e2ece5]" />
              </div>

              <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-4"
                noValidate
              >
                <div>
                  <label
                    htmlFor="login-email"
                    className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-forest mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    {...register('email')}
                    className="nw-input"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs font-medium text-red-600">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-forest mb-1.5"
                  >
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="••••••••"
                      {...register('password')}
                      className="nw-input pr-10"
                    />
                    <button
                      type="button"
                      aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                      }
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-forest cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1 text-xs font-medium text-red-600">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || googleLoading}
                  className="nw-btn-green w-full !min-h-[48px] disabled:opacity-55 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In to Workspace</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              {/* 1-Click Evaluator Demo Credentials Bar */}
              <div className="rounded-[3px] border border-[#cde0d3] bg-eco-mist p-4 space-y-2.5">
                <div className="flex items-center justify-between text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-forest">
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-forest-mid" />
                    Quick Demo Fill
                  </span>
                  <span className="text-ink-muted font-bold">
                    1-Click Test Roles
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {DEMO_ACCOUNTS.map((demo) => (
                    <button
                      key={demo.label}
                      type="button"
                      onClick={() =>
                        fillDemo(demo.email, demo.password, demo.label)
                      }
                      className="rounded-[2.5px] border border-[#bfd5c6] bg-white px-2.5 py-2 text-xs font-extrabold text-forest hover:border-forest hover:bg-eco-light/50 transition-colors cursor-pointer"
                    >
                      {demo.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 text-xs text-ink-muted border-t border-[#e2ece5]">
                <span>New household or business?</span>
                <Link
                  href="/register"
                  className="font-extrabold text-forest hover:text-forest-mid transition-colors inline-flex items-center gap-1"
                >
                  Create Customer Account
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <p className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-ink-muted">
                <Lock className="h-3.5 w-3.5 text-forest-mid" />
                <span>
                  Protected by Better Auth JWKS &amp; Role-Based Access Control
                </span>
              </p>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}

export default function LoginPage() {
  return (
    <PublicShell>
      <Suspense
        fallback={
          <div className="min-h-[65vh] flex items-center justify-center bg-eco-mist">
            <ShieldCheck className="h-7 w-7 text-forest-mid animate-pulse" />
          </div>
        }
      >
        <LoginContent />
      </Suspense>
    </PublicShell>
  );
}
