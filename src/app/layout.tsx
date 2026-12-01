import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ميزان',
  description: 'نظّم دخلك ومصروفك: تقسيم تلقائي على الجرار ومصفوفة أولويات',
  manifest: './manifest.webmanifest',
  icons: { icon: './icons/favicon.png', apple: './icons/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'ميزان', statusBarStyle: 'black-translucent' },
};

export const viewport: Viewport = {
  themeColor: '#0B0F14',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
