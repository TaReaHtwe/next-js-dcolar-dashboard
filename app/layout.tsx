import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'dcolar — Merchant Console',
  description: 'Admin dashboard for the dcolar loyalty stamp-card platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-ink-50 text-ink-900 font-sans antialiased">{children}</body>
    </html>
  );
}
