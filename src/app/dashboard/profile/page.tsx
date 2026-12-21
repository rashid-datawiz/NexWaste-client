'use client';

import { useEffect, useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Camera, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { ApiClientError, uploadApi, userApi } from '@/lib/api';
import { useAuth } from '@/providers/auth-provider';

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required.').max(100),
  phone: z.string().trim().min(6, 'Phone number is required.').max(30),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function CustomerProfilePage() {
  const { user, refreshUser } = useAuth();
  const [imageUrl, setImageUrl] = useState<string | null>(user?.image ?? null);
  const [uploading, setUploading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name ?? '',
      phone: user?.phone ?? '',
    },
  });

  useEffect(() => {
    if (user) {
      reset({ name: user.name, phone: user.phone });
      setImageUrl(user.image);
    }
  }, [user, reset]);

  const handleAvatarUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Only JPEG, PNG, and WebP images are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be 5MB or smaller.');
      return;
    }

    setUploading(true);
    try {
      const res = await uploadApi.image(file, 'profiles');
      setImageUrl(res.data.url);
      toast.success('Avatar uploaded. Click Save Profile to apply.');
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : 'Avatar upload failed.'
      );
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const onSubmit = async (values: ProfileFormValues) => {
    try {
      await userApi.updateMe({
        name: values.name,
        phone: values.phone,
        image: imageUrl,
      });
      await refreshUser();
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(
        err instanceof ApiClientError
          ? err.message
          : 'Unable to update profile.'
      );
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <span className="nw-eyebrow">Account Settings</span>
        <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-forest">
          My Profile
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Update your contact information and profile photo. Email and role are
          managed securely by Better Auth.
        </p>
      </div>

      <div className="rounded-[3px] border border-[#dce8e0] bg-white p-6 sm:p-8 shadow-card-rest space-y-6">
        {/* Avatar Row */}
        <div className="flex flex-wrap items-center gap-5 pb-6 border-b border-[#e5ece8]">
          <div className="relative h-20 w-20 shrink-0 rounded-full overflow-hidden border-2 border-eco-lime bg-forest flex items-center justify-center">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={user?.name ?? 'Avatar'}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-xl font-extrabold text-eco-lime">
                {(user?.name ?? 'CU').slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-sm font-extrabold text-forest">{user?.name}</p>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex min-h-[38px] items-center gap-2 rounded-xs border border-[#c8dfd0] bg-eco-mist px-3.5 py-1.5 text-xs font-extrabold text-forest hover:bg-eco-light/60 cursor-pointer">
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-forest-mid" />
                ) : (
                  <Camera className="h-3.5 w-3.5 text-forest-mid" />
                )}
                <span>{uploading ? 'Uploading...' : 'Change Photo'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handleAvatarUpload(e)}
                  className="sr-only"
                  disabled={uploading}
                />
              </label>
              <span className="inline-flex items-center gap-1 rounded-xs bg-eco-light px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-[0.1em] text-forest">
                <ShieldCheck className="h-3.5 w-3.5 text-forest-mid" />
                {user?.role}
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
              Email Address (Read-Only)
            </label>
            <input
              type="email"
              value={user?.email ?? ''}
              disabled
              className="nw-input opacity-65 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
              Full Name *
            </label>
            <input {...register('name')} className="nw-input" />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-forest mb-1.5">
              Phone Number *
            </label>
            <input {...register('phone')} className="nw-input" />
            {errors.phone && (
              <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
            )}
          </div>

          <div className="pt-4 border-t border-[#e5ece8] flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting || uploading}
              className="nw-btn-green !min-h-[44px] !px-6 cursor-pointer disabled:opacity-55"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              <span>Save Profile</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
