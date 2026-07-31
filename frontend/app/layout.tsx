import { Geist, Geist_Mono } from 'next/font/google';
import LayoutClient from './layout-client';
import { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Abricot - Gestionnaire de Projets',
  description: 'Gestionnaire de Projets',
};

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <head />
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased flex flex-col min-h-screen`}
      >
        <LayoutClient>{children}</LayoutClient>
      </body>
    </html>
  );
}
