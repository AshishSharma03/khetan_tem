import type { Metadata } from 'next';
import './globals.css';
import './coastal.css';
import './coastal-journey.css';
export const metadata: Metadata = {
  title: 'AJEYA — A better frame of living.',
  description: 'Discover Khetan Ajeya engineered aluminium windows and doors. Explore 20mm and 27mm sliding systems and 40mm and 50mm casement systems.',
  icons: {
    icon: [
      { url: '/ajeya-favicon-v2.ico', sizes: 'any', type: 'image/x-icon' },
      { url: '/ajeya-icon-v2.png', sizes: '256x256', type: 'image/png' },
    ],
    shortcut: '/ajeya-favicon-v2.ico',
    apple: { url: '/ajeya-apple-icon-v2.png', sizes: '180x180', type: 'image/png' },
  },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
