import type { Metadata } from 'next';
import './globals.css';
import { Inter } from 'next/font/google';

import { WindowManagerProvider } from '@/contexts/WindowManager';
import { SpotifyProvider } from '@/contexts/SpotifyContext';
import { JijiProvider } from '@/contexts/JijiContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: "Ryuk OS | by Aulia Malik (Ryuk Labs)",
  description: "Ryuk OS is an independent web-based desktop environment built from scratch by Aulia Malik, a 17-year-old full-stack developer from Indonesia. Explore Ryuk Labs project.",
  keywords: ["ryuklabs", "ryuklabs.space", "ryuklabsspace", "ryuklabs space", "ryuk os", "ryuk OS", "Aulia Malik", "17 years old developer"],
  authors: [{ name: "Aulia Malik" }],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="notranslate">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="google" content="notranslate" />
        <link rel="icon" type="image/png" href="/icons/ryuk-apple.png" />
        <link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap" rel="stylesheet" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              "name": "Ryuk OS",
              "alternateName": ["ryuklabs", "ryuklabs.space", "ryuklabsspace", "ryuklabs space", "ryuk os", "ryuk OS"],
              "url": "https://ryuklabs.space",
              "description": "Ryuk OS is a web-based operating system simulation built from scratch by Aulia Malik, a 17-year-old developer from Indonesia.",
              "creator": {
                "@type": "Person",
                "name": "Aulia Malik",
                "jobTitle": "Full-Stack Developer & Founder of Ryuk Labs",
                "description": "Aulia Malik is a 17-year-old full-stack developer, AI automation specialist, and the creator of Ryuk OS / Ryuk Labs.",
                "sameAs": ["https://www.linkedin.com/in/aulia-malik-503b22392/", "https://www.instagram.com/koenigseggjesk0o/"]
              }
            }),
          }}
        />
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
