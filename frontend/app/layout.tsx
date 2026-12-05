import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ReserveX | رزرو آسان، تجربه بهتر',
  description: 'رزرو آنلاین خدمات، در زمان دلخواه شما.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
