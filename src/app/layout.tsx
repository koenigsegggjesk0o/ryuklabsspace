import type { Metadata } from 'next';
import './globals.css';
import { Inter } from 'next/font/google';

import { WindowManagerProvider } from '@/contexts/WindowManager';
import { SpotifyProvider } from '@/contexts/SpotifyContext';
import { JijiProvider } from '@/contexts/JijiContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Ryuk OS — Portfolio',
  description: 'A creative portfolio experience designed as an interactive Ryuk OS desktop environment. Explore projects, skills, and experience.',
  keywords: ['portfolio', 'developer', 'Ryuk OS', 'interactive', 'creative', 'frontend', 'UI engineer'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="notranslate">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="google" content="notranslate" />
        <link rel="icon" type="image/png" href="/icons/ryuk-apple.png" />
        <link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap" rel="stylesheet" />
      </head>
      <body className={inter.className}>
        <WindowManagerProvider>
          <SpotifyProvider>
            <JijiProvider>
              {children}
            </JijiProvider>
          </SpotifyProvider>
        </WindowManagerProvider>

      </body>
    </html>
  );
}
