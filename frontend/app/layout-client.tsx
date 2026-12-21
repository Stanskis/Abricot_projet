'use client';
import Header from '@/components/header/Header';
import Footer from '@/components/footer/Footer';
import { usePathname } from 'next/navigation';

export default function LayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHeaderLessPage = pathname === '/auth/login' || pathname === '/auth/signup';

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-black focus:text-white focus:px-4 focus:py-2 focus:rounded"
      >
        Aller au contenu principal
      </a>
      {!isHeaderLessPage && <Header />}
      <main id="main-content" className="flex-1">{children}</main>
      {!isHeaderLessPage && <Footer />}
    </>
  );
}
