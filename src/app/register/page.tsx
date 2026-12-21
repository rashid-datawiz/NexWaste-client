'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Shield,
} from 'lucide-react';
import { toast } from 'sonner';
import { PublicShell } from '@/components/layout/public-shell';
import {
  API_BASE_URL,
  authClient,
  refreshJwtFromSession,
} from '@/lib/auth-client';
import { useAuth } from '@/providers/auth-provider';
import { ROLE_REDIRECTS } from '@/types';

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters.')
      .max(100),
    email: z.string().trim().email('Enter a valid email address.'),
    phone: z
      .string()
      .trim()
      .min(7, 'Phone number must be at least 7 characters.')
      .max(25, 'Phone number is too long.'),
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters.')
      .max(128),
    confirmPassword: z.string().min(6, 'Please confirm your password.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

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

export default function RegisterPage() {
  const router = useRouter();
  const { user, isLoading: authLoading, refreshUser } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    if (!authLoading && user) {
      router.replace(ROLE_REDIRECTS[user.role]);
    }
  }, [authLoading, user, router]);

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/sign-up/email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          password: values.password,
          phone: values.phone,
        }),
      });

      const body = await response.json().catch(() => null);

      if (!response.ok) {
        const msg =
          body?.message ??
          body?.error?.message ??
          (response.status === 403
            ? 'Registration blocked by server (HTTP 403). Check that the NexWaste API is running on the configured port.'
            : response.status === 422 || response.status === 409
              ? 'This email is already registered. Please sign in instead.'
              : `Registration failed (HTTP ${response.status}).`);
        setServerError(msg);
        toast.error(msg);
        return;
      }

      await refreshJwtFromSession();
      const profile = await refreshUser();

      toast.success('Customer account created! Welcome to NexWaste.');
      router.replace(profile ? ROLE_REDIRECTS[profile.role] : '/dashboard');
    } catch {
      const msg =
        'Unable to connect to the NexWaste server. Please try again.';
      setServerError(msg);
      toast.error(msg);
    }
  };

  const handleGoogleSignUp = async () => {
    setServerError(null);
    setGoogleLoading(true);
    try {
      const callbackURL = `${window.location.origin}/auth/callback`;
      const { error } = await authClient.signIn.social({
        provider: 'google',
        callbackURL,
      });
      if (error) {
        const msg =
          error.message ?? 'Unable to initiate Google registration.';
        setServerError(msg);
        toast.error(msg);
        setGoogleLoading(false);
      }
    } catch {
      setServerError('Unable to reach authentication server.');
      setGoogleLoading(false);
    }
  };

  return (
    <PublicShell>
      <div className="bg-eco-mist py-12 lg:py-18 border-b border-[#e2ece5]">
        <section className="nw-container">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-[3px] border border-[#d6e5db] bg-white shadow-shell"
          >
            {/* Left Editorial Forest Panel */}
            <div className="relative hidden lg:flex lg:col-span-5 min-h-[680px] flex-col justify-end p-10 overflow-hidden bg-forest">
              <Image
                src="/hero-image.jpg"
                alt="Clean residential waste collection"
                fill
                className="object-cover object-[70%_center] opacity-60"
                priority
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(4,51,29,0.38) 0%, rgba(4,51,29,0.84) 54%, rgba(4,43,24,0.98) 100%)',
                }}
              />
              <div className="absolute inset-0 nw-dot-matrix opacity-40 pointer-events-none" />

              <div className="relative z-10 space-y-5">
                <span className="nw-eyebrow nw-eyebrow-light">
                  Cleaner Starts at Home
                </span>
                <h1 className="text-[36px] font-extrabold leading-[1.08] tracking-[-0.03em] text-white">
                  A better place to live.{' '}
                  <span className="text-eco-lime">
                    A simpler way to recycle.
                  </span>
                </h1>
                <p className="text-[14px] leading-[1.8] text-white/80">
                  Join households and commercial facilities scheduling verified
                  door-to-door waste collection with transparent per-kilogram
                  pricing.
                </p>

                <ul className="space-y-3 pt-4 border-t border-white/15 text-[13px] text-white/90">
                  {[
                    'Multi-category pickup requests with locked unit-price snapshots',
                    'Real-time status tracking from approval to certified recycling',
                    'Verified Stripe Checkout billing based strictly on actual weight',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-eco-lime shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right Crisp White Registration Form Panel */}
            <div className="lg:col-span-7 p-7 sm:p-11 lg:p-13 flex flex-col justify-center bg-white">
              <div className="max-w-lg w-full mx-auto space-y-5">
                <div>
                  <span className="nw-eyebrow">Get Started</span>
                  <h2 className="mt-2.5 text-[34px] sm:text-[38px] font-extrabold leading-[1.08] tracking-[-0.03em] text-forest">
                    Start Your Collection Plan.
                  </h2>
                  <p className="mt-2 text-[14px] text-ink-muted">
                    Create your Customer account below. Operator accounts are
                    provisioned exclusively by Platform Administrators.
                  </p>
                </div>

                {serverError && (
                  <div className="flex items-start gap-2.5 rounded-[3px] border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                    <span>{serverError}</span>
                  </div>
                )}

                <button
                  type="button"
                  disabled={googleLoading || isSubmitting}
                  onClick={handleGoogleSignUp}
                  className="flex w-full min-h-[48px] items-center justify-center gap-2.5 rounded-[3px] border border-[#cbd8d0] bg-white px-4 py-2.5 text-[13px] font-bold text-forest hover:border-forest hover:bg-eco-mist transition-all disabled:opacity-50 cursor-pointer"
                >
                  {googleLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin text-forest-mid" />
                  ) : (
                    <GoogleIcon />
                  )}
                  <span>Register with Google</span>
                </button>

                <div className="relative flex items-center py-0.5">
                  <div className="flex-grow border-t border-[#e2ece5]" />
                  <span className="mx-3 shrink-0 text-[10.5px] font-bold uppercase tracking-[0.15em] text-ink-muted">
                    Or Register With Email
                  </span>
                  <div className="flex-grow border-t border-[#e2ece5]" />
                </div>

                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-4"
                  noValidate
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="reg-name"
                        className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-forest mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="reg-name"
                        type="text"
                        autoComplete="name"
                        placeholder="Amina Rahman"
                        {...register('name')}
                        className="nw-input"
                      />
                      {errors.name && (
                        <p className="mt-1 text-xs font-medium text-red-600">
                          {errors.name.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="reg-phone"
                        className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-forest mb-1.5"
                      >
                        Phone Number *
                      </label>
                      <input
                        id="reg-phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="+1-555-0199"
                        {...register('phone')}
                        className="nw-input"
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs font-medium text-red-600">
                          {errors.phone.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-email"
                      className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-forest mb-1.5"
                    >
                      Email Address *
                    </label>
                    <input
                      id="reg-email"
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="reg-password"
                        className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-forest mb-1.5"
                      >
                        Password *
                      </label>
                      <div className="relative">
                        <input
                          id="reg-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          placeholder="Min 6 characters"
                          {...register('password')}
                          className="nw-input pr-9"
                        />
                        <button
                          type="button"
                          aria-label={
                            showPassword ? 'Hide password' : 'Show password'
                          }
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-forest cursor-pointer"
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

                    <div>
                      <label
                        htmlFor="reg-confirm"
                        className="block text-[11px] font-extrabold uppercase tracking-[0.14em] text-forest mb-1.5"
                      >
                        Confirm Password *
                      </label>
                      <input
                        id="reg-confirm"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        placeholder="Re-enter password"
                        {...register('confirmPassword')}
                        className="nw-input"
                      />
                      {errors.confirmPassword && (
                        <p className="mt-1 text-xs font-medium text-red-600">
                          {errors.confirmPassword.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || googleLoading}
                    className="nw-btn-green w-full !min-h-[48px] disabled:opacity-55 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Creating Customer Account...</span>
                      </>
                    ) : (
                      <>
                        <span>Create Customer Account</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>

                <div className="flex items-center justify-between pt-3 text-xs text-ink-muted border-t border-[#e2ece5]">
                  <span>Already registered on NexWaste?</span>
                  <Link
                    href="/login"
                    className="font-extrabold text-forest hover:text-forest-mid transition-colors inline-flex items-center gap-1"
                  >
                    Sign In
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <p className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-ink-muted">
                  <Shield className="h-3.5 w-3.5 text-forest-mid" />
                  <span>
                    Public registration creates verified CUSTOMER accounts only.
                  </span>
                </p>
              </div>
            </div>
          </motion.div>
        </section>
      </div>
    </PublicShell>
  );
}
