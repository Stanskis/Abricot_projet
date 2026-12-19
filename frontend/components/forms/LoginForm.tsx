'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { authApi } from '@/lib/api';
import { validateEmail, validatePassword } from '@/lib/validateUtils';
import type { FormFields } from '@/types/types';

export default function LoginForm() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Initialize React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormFields>();

  const onSubmit = async (data: FormFields) => {
    setLoading(true);
    setError('');

    try {
      const response = await authApi.login({
        email: data.email,
        password: data.password,
      });

      if (response.user) {
        router.replace('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Form */}
      <div className="w-full lg:w-[30%] flex flex-col items-center justify-center bg-gray-100 py-10 min-h-screen">
        <div className="flex flex-col items-center w-full max-w-sm">
          {/* Logo */}
          <div className="mb-36">
            <Image src="/svg/Logo.svg" alt="Logo-Abricot" width={250} height={250} />
          </div>

          {/* Heading */}
          <h1 className="text-3xl font-bold text-orange-600 mb-8">Connexion</h1>

          {/* Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-6 mb-8 w-1/2 max-w-md"
          >
            <div>
              <label htmlFor="email" className="block text-sm text-black mb-1">
                Email
              </label>
              <input
                id="email"
                type="email"
                {...register('email', { validate: validateEmail })}
                className={`w-full border rounded border-gray-300 p-2 text-sm bg-white ${
                  errors.email ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.email && (
                <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm text-black mb-1">
                Mot de passe
              </label>
              <input
                id="password"
                type="password"
                {...register('password', { validate: validatePassword })}
                className={`w-full border rounded border-gray-300 p-2 text-sm bg-white ${
                  errors.password ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.password && (
                <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
              )}
            </div>

            {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

            <div className="flex justify-center">
              <button
                type="submit"
                disabled={loading}
                className="w-2/3 bg-black hover:bg-gray-800 disabled:bg-gray-400 text-white text-sm font-semibold py-3 rounded-lg transition duration-200 cursor-pointer"
              >
                {loading ? 'Connexion...' : 'Se connecter'}
              </button>
            </div>
          </form>

          <div className="mt-4 text-center">
            <Link
              href="/forgot-password"
              className="text-sm text-orange-400 underline underline-offset-3"
            >
              Mot de passe oublié?
            </Link>
          </div>

          <div className="text-sm text-center mt-48">
            Pas encore de compte ?
            <Link
              href="/auth/signup"
              className="ps-2 text-orange-400 underline underline-offset-3"
            >
              Créer un compte
            </Link>
          </div>
        </div>
      </div>

      {/* Right Side - Image */}
      <div className="hidden lg:flex flex-1 login-bg"></div>
    </div>
  );
}
