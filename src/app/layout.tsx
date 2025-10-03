import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AppShell } from '@/components/layout/app-shell';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  title: 'M01Karaoke',
  description: 'Aplikasi karaoke interaktif dengan tampilan seperti di studio karaoke profesional.',
  keywords: ['karaoke', 'music', 'singing', 'interactive'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Since page.tsx is now effectively search, redirect root to /karaoke
  const RedirectToKaraoke = () => {
    redirect('/karaoke');
  }
  
  return (
    <html lang="en" className="dark" style={{ colorScheme: 'dark' }}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <AppShell>
         { (children as any)?.type.displayName === 'HomePage' ? <RedirectToKaraoke /> : children }
        </AppShell>
        <Toaster />
      </body>
    </html>
  );
}
