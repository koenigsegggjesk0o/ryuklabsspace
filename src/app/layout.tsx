import type { Metadata } from 'next';
import './globals.css';
import { Inter } from 'next/font/google';

import { WindowManagerProvider } from '@/contexts/WindowManager';
import { SpotifyProvider } from '@/contexts/SpotifyContext';
import { JijiProvider } from '@/contexts/JijiContext';
import { Analytics } from '@vercel/analytics/react';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: "Ryuk OS | by Aulia Malik Cahyadi (Ryuk Labs Indonesia)",
  description: "Ryuk OS is an advanced web-based desktop platform delivering premium n8n automation services. Engineered by Aulia Malik Cahyadi, a Full Stack Developer, Entrepreneur, Software Engineer, and AI Automation Specialist from Indonesia. This site serves as an interactive agency landing page for automation solutions, an experimental playground for web OS features, and a portfolio showcasing over $1 million in generated revenue.",
  keywords: ["ryuklabs", "ryuklabs.space", "ryuklabsspace", "ryuklabs space", "ryuk os", "ryuk OS", "Ryuk Labs Indonesia", "Aulia Malik Cahyadi", "Full Stack", "Entrepreneur", "Software Engineer", "AI Automation", "n8n"],
  authors: [{ name: "Aulia Malik Cahyadi" }],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="notranslate">
      <head>
        {/* RYUK SHIELD — Client-side asset protection (auto-disabled on localhost) */}
        <script src="/shield.js" />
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
              "alternateName": ["ryuklabs", "Ryuk Labs Indonesia", "ryuklabs.space", "ryuklabsspace", "ryuklabs space", "ryuk os", "ryuk OS"],
              "url": "https://ryuklabs.space",
              "description": "Ryuk OS is an advanced web-based desktop platform delivering premium n8n automation services. Engineered by Aulia Malik Cahyadi, a Full Stack Developer, Entrepreneur, Software Engineer, and AI Automation Specialist from Indonesia.",
              "creator": {
                "@type": "Person",
                "name": "Aulia Malik Cahyadi",
                "jobTitle": "Full Stack Developer, Entrepreneur, Software Engineer, and AI Automation Specialist",
                "description": "Aulia Malik Cahyadi is a Full Stack Developer, Entrepreneur, Software Engineer, and AI Automation Specialist from Indonesia, creator of Ryuk OS / Ryuk Labs.",
                "sameAs": ["https://www.linkedin.com/in/aulia-malik-cahyadi-503b22392/", "https://www.instagram.com/koenigseggjesk0o/"]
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
        <Analytics />
      </body>
    </html>
  );
}
