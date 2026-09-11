import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'AJEYA — A better frame of living.', description: 'Discover Khetan Ajeya engineered aluminium windows and doors. Explore 20mm and 27mm sliding systems and 40mm and 50mm casement systems.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
