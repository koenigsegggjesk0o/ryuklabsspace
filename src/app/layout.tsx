import type { Metadata } from 'next';
import './globals.css';
import { Inter } from 'next/font/google';

import { WindowManagerProvider } from '@/contexts/WindowManager';
import { SpotifyProvider } from '@/contexts/SpotifyContext';
import { JijiProvider } from '@/contexts/JijiContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: "Ryuk OS | by Aulia Malik Cahyadi (Ryuk Labs)",
  description: "Ryuk OS adalah web based desktop tapi yang menjual service automation n8n. Sistem ini diciptakan oleh Aulia Malik Cahyadi, seorang Full Stack, Entrepreneur, Software Engineer, dan AI Automation Specialist asal Indonesia. Tujuan situs ini sebagai landing page untuk tempat agency saya jual service sama buat nyoba nyoba fitur web based desktop nya buat eksperiment gitu lah, dan udah punya uang lebih dari 1 juta$.",
  keywords: ["ryuklabs", "ryuklabs.space", "ryuklabsspace", "ryuklabs space", "ryuk os", "ryuk OS", "Aulia Malik Cahyadi", "Full Stack", "Entrepreneur", "Software Engineer", "AI Automation", "n8n"],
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
              "description": "Ryuk OS adalah web based desktop tapi yang menjual service automation n8n. Sistem ini diciptakan oleh Aulia Malik Cahyadi, seorang Full Stack, Entrepreneur, Software Engineer, dan AI Automation Specialist asal Indonesia.",
              "creator": {
                "@type": "Person",
                "name": "Aulia Malik Cahyadi",
                "jobTitle": "Full Stack, Entrepreneur, Software Engineer, dan AI Automation Specialist",
                "description": "Aulia Malik Cahyadi is a Full Stack, Entrepreneur, Software Engineer, dan AI Automation Specialist from Indonesia, creator of Ryuk OS / Ryuk Labs.",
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

      </body>
    </html>
  );
}
