'use client';
import Header from '@/components/header/Header';
import Footer from '@/components/footer/Footer';
import { usePathname } from 'next/navigation';

export default function LayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHeaderLessPage = pathname === '/auth/login' || pathname === '/auth/signup';

  return (
    <>
      {!isHeaderLessPage && <Header />}
      <main className="flex-1">{children}</main>
      {!isHeaderLessPage && <Footer />}
    </>
  );
}
