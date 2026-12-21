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

    const { error } = await authClient.signIn.email({
      email: values.email,
      password: values.password,
    });

    if (error) {
      const msg = error.message ?? 'Invalid email or password.';
      setServerError(msg);
      toast.error(msg);
      return;
    }

    await refreshJwtFromSession();
    const profile = await refreshUser();

    if (!profile) {
      const msg = 'Your session could not be verified. Check if your account is active.';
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
    <section className="nw-container py-12 lg:py-16">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-xl border border-[#223655] bg-canvas-card shadow-shell"
      >
        {/* Left Atmospheric Visual Panel (Figma .service-photo split card) */}
        <div className="relative hidden lg:flex lg:col-span-6 min-h-[620px] flex-col justify-end p-10 overflow-hidden bg-canvas-hero">
          <Image
            src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=1200&q=85"
            alt="Circular recycling infrastructure"
            fill
            className="object-cover object-center opacity-45 scale-105"
            priority
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(5,17,35,0.35) 0%, rgba(5,17,35,0.78) 58%, rgba(5,17,35,0.97) 100%)',
            }}
          />

          <div className="relative z-10 space-y-5">
            <span className="nw-eyebrow">Role-Based Workspace</span>
            <h1 className="font-display text-[42px] leading-[1.06] tracking-[-0.9px] text-ink">
              Operational Clarity.{' '}
              <em className="font-normal text-brand-mint">Accountable Teams.</em>
            </h1>
            <p className="max-w-md text-[13px] leading-[1.85] text-ink-muted">
              Sign in to request scheduled waste pickups, manage field collection
              routes, verify per-kilogram sorting, or oversee city-wide recycling
              metrics.
            </p>

            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[#1d3557]">
              <div>
                <p className="font-display text-2xl text-ink">3 Roles</p>
                <p className="text-[10px] uppercase tracking-[1.4px] text-ink-muted">
                  Strict RBAC Guards
                </p>
              </div>
              <div>
                <p className="font-display text-2xl text-brand-mint">JWKS</p>
                <p className="text-[10px] uppercase tracking-[1.4px] text-ink-muted">
                  Verified Bearer Auth
                </p>
              </div>
              <div>
                <p className="font-display text-2xl text-ink">100%</p>
                <p className="text-[10px] uppercase tracking-[1.4px] text-ink-muted">
                  Traceable Weights
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Engineered Form Panel */}
        <div
          className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center"
          style={{
            background: 'linear-gradient(135deg, #0d2a4e 0%, #081a32 100%)',
          }}
        >
          <div className="max-w-md w-full mx-auto space-y-6">
            <div>
              <span className="nw-eyebrow">Workspace Access</span>
              <h2 className="mt-2 font-display text-[38px] leading-[1.08] tracking-[-0.8px] text-ink">
                Welcome Back.
              </h2>
              <p className="mt-1.5 text-[13px] text-ink-muted">
                Sign in with your credentials or Google account to enter your
                role-specific dashboard.
              </p>
            </div>

            {serverError && (
              <div className="flex items-start gap-2.5 rounded-md border border-[#6b2834] bg-[#261019]/90 p-3 text-xs text-[#f6a59e]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{serverError}</span>
              </div>
            )}

            {/* Google OAuth Button */}
            <button
              type="button"
              disabled={googleLoading || isSubmitting}
              onClick={handleGoogleSignIn}
              className="flex w-full min-h-[46px] items-center justify-center gap-2.5 rounded-[5px] border border-[#3a5c84] bg-[#071932]/85 px-4 py-2.5 text-xs font-medium text-ink hover:border-brand-green hover:bg-[#0a2242] transition-all disabled:opacity-50 cursor-pointer"
            >
              {googleLoading ? (
                <Loader2 className="h-4 w-4 animate-spin text-brand-green" />
              ) : (
                <GoogleIcon />
              )}
              <span>Continue with Google</span>
            </button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-[#1f3b5f]" />
              <span className="mx-3 shrink-0 text-[10px] uppercase tracking-[1.6px] text-ink-muted">
                Or Email &amp; Password
              </span>
              <div className="flex-grow border-t border-[#1f3b5f]" />
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-[10.5px] font-medium uppercase tracking-[1.5px] text-[#c0c8d2] mb-1.5"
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
                  <p className="mt-1 text-xs text-[#f28b82]">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-[10.5px] font-medium uppercase tracking-[1.5px] text-[#c0c8d2] mb-1.5"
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
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-[#f28b82]">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting || googleLoading}
                className="nw-btn-green w-full !min-h-[47px] !text-[12.5px] disabled:opacity-55 cursor-pointer"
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
            <div className="rounded-lg border border-[#1e3a5f] bg-[#061427]/85 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[1.4px] text-brand-mintSoft">
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3 text-brand-green" />
                  Quick Demo Fill
                </span>
                <span className="text-ink-muted">1-Click Test Roles</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {DEMO_ACCOUNTS.map((demo) => (
                  <button
                    key={demo.label}
                    type="button"
                    onClick={() => fillDemo(demo.email, demo.password, demo.label)}
                    className="rounded border border-[#294970] bg-[#0a1f3d] px-2.5 py-1.5 text-[11px] font-medium text-ink-body hover:border-brand-green hover:text-brand-mintSoft transition-colors cursor-pointer"
                  >
                    {demo.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 text-xs text-ink-muted border-t border-[#1c3556]">
              <span>New household or business?</span>
              <Link
                href="/register"
                className="font-medium text-brand-mintSoft hover:text-brand-green transition-colors inline-flex items-center gap-1"
              >
                Create Customer Account
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <p className="flex items-center justify-center gap-1.5 text-[10.5px] text-[#7b90a8]">
              <Lock className="h-3 w-3 text-brand-green" />
              <span>Protected by Better Auth JWKS &amp; Role-Based Access Control</span>
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

export default function LoginPage() {
  return (
    <PublicShell>
      <Suspense
        fallback={
          <div className="min-h-[65vh] flex items-center justify-center">
            <ShieldCheck className="h-7 w-7 text-brand-green animate-pulse" />
          </div>
        }
      >
        <LoginContent />
      </Suspense>
    </PublicShell>
  );
}
