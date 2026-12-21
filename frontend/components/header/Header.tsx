'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import type { UserRef } from '@/types/types';
import { authApi } from '@/lib/api';
import { getInitials } from '@/utils/utils';

export default function Header() {
  const [userData, setUserData] = useState<UserRef | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const navItems = [
    {
      name: 'Tableau de bord',
      href: '/dashboard',
      iconActive: '/svg/Tdbw.svg',
      iconInactive: '/svg/Tdbo.svg',
    },
    {
      name: 'Projets',
      href: '/projets',
      iconActive: '/svg/ProjetsW.svg',
      iconInactive: '/svg/ProjetsO.svg',
    },
  ];

  useEffect(() => {
    async function loadData(): Promise<void> {
      try {
        const profileResponse = await authApi.getProfile();
        setUserData(profileResponse.user ?? null);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load data');
      }
    }
    loadData();
  }, []);

  const handleLogout = async () => {
    try {
      await authApi.logout();
      router.push('/auth/login');
    } catch (err: unknown) {
      console.error('Logout error:', err);
      // Même en cas d'erreur, on redirige pour ne pas bloquer l'utilisateur
      router.push('/auth/login');
    }
  };

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <header className="w-full bg-white border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-16">
        <div className="flex justify-between h-16 sm:h-20 items-center relative">
          {/* Left Side: Logo */}
          <div className="flex items-center space-x-1">
            <Image
              src="/svg/Logo.svg"
              alt="Logo-Abricot"
              width={150}
              height={150}
              className="w-24 h-24 sm:w-[150px] sm:h-[150px]"
            />
          </div>

          {/* Center: Navigation Pill (desktop) */}
          <nav aria-label="Navigation principale" className="hidden md:flex p-2 rounded-xl items-center absolute left-1/2 -translate-x-1/2">
            {navItems.map((item, idx) => {
              const isActive =
                pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <Link
                  key={idx}
                  href={item.href}
                  className={`flex items-center w-44 justify-center gap-2 px-6 py-5 text-sm font-medium rounded-lg transition-all duration-200 whitespace-nowrap ${
                    isActive
                      ? 'bg-black text-white shadow-sm'
                      : 'text-orange-700 hover:text-orange-800'
                  }`}
                >
                  <Image
                    src={isActive ? item.iconActive : item.iconInactive}
                    alt={item.name}
                    width={20}
                    height={20}
                  />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Side: Profile + mobile menu button */}
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={handleLogout}
              className="hidden sm:block text-sm font-medium text-gray-500 hover:text-red-600 transition-colors cursor-pointer"
            >
              Se déconnecter
            </button>

            {/* Profile Placeholder (AD) - desktop only */}
            <Link
              href="/profile"
              className="hidden md:flex w-14 h-14 bg-orange-100 rounded-full items-center justify-center text-xs font-thin text-black shrink-0"
            >
              {userData?.name ? getInitials(userData.name) : '?'}
            </Link>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden text-gray-700 hover:text-black transition-colors p-1"
              aria-label="Menu"
              aria-expanded={mobileMenuOpen}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {mobileMenuOpen ? (
                  <>
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </>
                ) : (
                  <>
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation - Burger Menu  */}
        {mobileMenuOpen && (
          <nav aria-label="Navigation mobile" className="md:hidden flex flex-col gap-1 pb-4 bg-gray-100 rounded-lg">
            {navItems.map((item, idx) => {
              const isActive =
                pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <Link
                  key={idx}
                  href={item.href}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'bg-black text-white shadow-sm'
                      : 'text-orange-700 hover:bg-orange-50'
                  }`}
                >
                  <Image
                    src={isActive ? item.iconActive : item.iconInactive}
                    alt={item.name}
                    width={20}
                    height={20}
                  />
                  {item.name}
                </Link>
              );
            })}
            <Link
              href="/profile"
              className="flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg text-gray-700 hover:bg-orange-50 transition-all duration-200 border-t border-gray-100 mt-1 pt-4"
            >
              <span className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center text-xs font-thin text-black shrink-0">
                {userData?.name ? getInitials(userData.name) : '?'}
              </span>
              {userData?.name ?? 'Profil'}
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
