'use client';
import Image from 'next/image';

export default function Footer() {
  return (
    <footer className="w-full bg-white px-4 py-4 sm:py-2">
      <div className="max-w-7xl mx-auto lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-0">
          <Image src="/svg/Logo.svg" alt="Abricot-logo" width={120} height={120} />
          <p className="text-sm text-black">Abricot 2026</p>
        </div>
      </div>
    </footer>
  );
}
