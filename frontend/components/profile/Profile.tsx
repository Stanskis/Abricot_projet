'use client';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { authApi } from '@/lib/api';
import { validateEmail, validatePassword } from '@/lib/validateUtils';
import type { UserRef } from '@/types/types';

interface CombinedFormFields {
  name: string;
  email: string;
  currentPassword?: string;
  newPassword?: string;
}

const validateName = (value: string) => {
  if (!value || !value.trim()) return 'Le nom est requis';
  if (value.trim().length < 2) return 'Le nom doit contenir au moins 2 caractères';
  return true;
};

export default function ProfilePage() {
  const [userData, setUserData] = useState<UserRef | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<CombinedFormFields>({
    defaultValues: { name: '', email: '', currentPassword: '', newPassword: '' },
  });

  const watchNewPassword = watch('newPassword');

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await authApi.getProfile();
        const user = response.data?.user ?? response.user ?? null;
        setUserData(user);
        if (user) {
          reset({
            currentPassword: '',
            newPassword: '',
          });
        }
      } catch (err: unknown) {
        setSubmitError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setLoadingProfile(false);
      }
    }
    loadProfile();
  }, [reset]);

  const onSubmit = async (data: CombinedFormFields) => {
    setIsSubmitting(true);
    setSubmitError('');
    setSubmitSuccess('');

    try {
      const profileResponse = await authApi.updateProfile({
        name: data.name,
        email: data.email,
      });

      const updatedUser = profileResponse.data?.user ?? profileResponse.user ?? null;
      if (updatedUser) {
        setUserData(updatedUser);
      }

      let passwordUpdated = false;
      if (data.newPassword && data.currentPassword) {
        await authApi.updatePassword({
          currentPassword: data.currentPassword,
          newPassword: data.newPassword,
        });
        passwordUpdated = true;
      }

      if (passwordUpdated) {
        setSubmitSuccess('Profil et mot de passe mis à jour avec succès!');
      } else {
        setSubmitSuccess('Profil mis à jour avec succès!');
      }

      reset({
        name: updatedUser?.name ?? data.name,
        email: updatedUser?.email ?? data.email,
        currentPassword: '',
        newPassword: '',
      });
    } catch (err: any) {
      setSubmitError(err.message || 'Une erreur est survenue lors de la mise à jour');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col items-center w-full px-6 py-12 min-h-screen bg-gray-50">
      <div className="max-w-6xl w-full">
        <section className="flex flex-col space-y-4 border-2 border-gray-100 rounded-md px-10 py-8 bg-white">
          <div className="items-center mb-8">
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Mon compte
            </h1>
            <p className="text-gray-500 mt-1" aria-live="polite">
              {loadingProfile ? 'Chargement...' : userData?.name}
            </p>
          </div>

          <div className="flex flex-col items-center w-full">
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-6 mb-8 w-full"
              noValidate
            >
              {/* Nom */}
              <div className="flex flex-col">
                <label htmlFor="profile-name" className="block text-sm text-black mb-1">
                  Nom / Prénom
                </label>
                <input
                  id="profile-name"
                  type="text"
                  placeholder={userData?.name ?? ''}
                  {...register('name', { validate: validateName })}
                  className={`w-full border rounded p-3 text-sm bg-white ${errors.name ? 'border-red-600' : 'border-gray-500'}`}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? 'name-error' : undefined}
                />
                {errors.name && (
                  <p id="name-error" className="text-red-600 text-xs mt-1" role="alert">
                    {errors.name.message}
                  </p>
                )}
              </div>

              {/* Email */}
              <div className="flex flex-col">
                <label htmlFor="profile-email" className="block text-sm text-black mb-1">
                  Email
                </label>
                <input
                  id="profile-email"
                  type="email"
                  autoComplete="email"
                  placeholder={userData?.email ?? ''}
                  {...register('email', { validate: validateEmail })}
                  className={`w-full border rounded p-3 text-sm bg-white ${errors.email ? 'border-red-600' : 'border-gray-500'}`}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                />
                {errors.email && (
                  <p id="email-error" className="text-red-600 text-xs mt-1" role="alert">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Nouveau mot de passe */}
              <div className="flex flex-col">
                <label htmlFor="new-password" className="block text-sm text-black mb-1">
                  Nouveau mot de passe
                </label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="••••••••"
                  {...register('newPassword', {
                    validate: (val) => !val || validatePassword(val),
                  })}
                  className={`w-full border rounded p-3 text-sm bg-white [text-security:disk] [-webkit-text-security:disk] placeholder:text-gray-400 placeholder:tracking-widest autofill:shadow-[inset_0_0_0_1000px_rgba(255,255,255,1)] ${
                    errors.newPassword ? 'border-red-600' : 'border-gray-500'
                  }`}
                  aria-invalid={!!errors.newPassword}
                  aria-describedby={errors.newPassword ? 'new-password-error' : undefined}
                />
                {errors.newPassword && (
                  <p
                    id="new-password-error"
                    className="text-red-600 text-xs mt-1"
                    role="alert"
                  >
                    {errors.newPassword.message}
                  </p>
                )}
              </div>

              {/* Mot de passe actuel */}
              <div className="flex flex-col">
                <label
                  htmlFor="current-password"
                  className="block text-sm text-black mb-1"
                >
                  Mot de passe actuel
                </label>
                <input
                  id="current-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  {...register('currentPassword', {
                    required: watchNewPassword
                      ? 'Le mot de passe actuel est requis pour changer de mot de passe'
                      : false,
                  })}
                  className={`w-full border rounded p-3 text-sm bg-white [text-security:disk] [-webkit-text-security:disk] placeholder:text-gray-400 placeholder:tracking-widest autofill:shadow-[inset_0_0_0_1000px_rgba(255,255,255,1)]  ${errors.currentPassword ? 'border-red-600' : 'border-gray-500'}`}
                  aria-invalid={!!errors.currentPassword}
                  aria-describedby={
                    errors.currentPassword ? 'current-password-error' : undefined
                  }
                />
                {errors.currentPassword && (
                  <p
                    id="current-password-error"
                    className="text-red-600 text-xs mt-1"
                    role="alert"
                  >
                    {errors.currentPassword.message}
                  </p>
                )}
              </div>

              {submitError && (
                <p className="text-red-600 text-sm mb-4" role="alert">
                  {submitError}
                </p>
              )}
              {submitSuccess && (
                <p className="text-green-600 text-sm mb-4" role="status">
                  {submitSuccess}
                </p>
              )}

              <div className="flex justify-start">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="lg:w-1/5 md:w-1/3 mt-4 bg-black hover:bg-gray-800 disabled:bg-gray-400 text-white text-sm font-semibold py-4 rounded-lg transition duration-200 cursor-pointer"
                  aria-busy={isSubmitting}
                >
                  {isSubmitting ? 'Chargement...' : 'Modifier les informations'}
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
