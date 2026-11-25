import type { Metadata, Viewport } from 'next';

import { MotionRoot } from '@/components/motion/MotionRoot';
import { site } from '@/config/site';
import { StyledProvider } from '@/styles/StyledProvider';

export const metadata: Metadata = {
  title: {
    default: `${site.name} — ${site.tagline}`,
    template: `%s · ${site.shortName}`,
  },
  description: site.description,
  applicationName: site.name,
  metadataBase: new URL(site.url),
  openGraph: {
    type: 'website',
    siteName: site.name,
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#05070D',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&display=swap"
        />
        {/*
          Arms the scroll reveal before first paint, so there is no flash of
          content that then hides itself. The markup itself ships visible, so
          with JavaScript off nothing is hidden at all; the timer is the belt
          and braces for a page whose hydration never completes.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('js-motion');" +
              "setTimeout(function(){if(!window.__cdnMotion)document.documentElement.classList.remove('js-motion');},2500);",
          }}
        />
      </head>
      <body>
        <StyledProvider>
          <MotionRoot />
          {children}
        </StyledProvider>
      </body>
    </html>
  );
}
