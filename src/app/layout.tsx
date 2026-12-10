
import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { ThemeProvider } from "@/components/theme-provider";
import { DESIGN_INIT_SCRIPT } from "@/lib/design";

const title = 'EyeTriage: Eye Triage and Referral Support for Health Workers';
const description =
  'Free AI eye triage support for nurses, midwives and doctors in the Philippines. Add an eye photo and findings, get a referral level with the reasoning.';

export const metadata: Metadata = {
  metadataBase: new URL('https://eyetriage.visibleclinic.com'),
  title: { default: title, template: '%s · EyeTriage' },
  description,
  applicationName: 'EyeTriage',
  category: 'medical',
  alternates: { canonical: '/' },
  openGraph: {
    title,
    description,
    url: '/',
    siteName: 'EyeTriage',
    locale: 'en_PH',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8f5f0' },
    { media: '(prefers-color-scheme: dark)', color: '#16181d' },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: DESIGN_INIT_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body className="font-sans antialiased">
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
        >
          <div role="note" className="bg-foreground px-4 py-1.5 text-center font-mono text-[0.75rem] text-background">DEMO: decision support only. Not for clinical decisions and not medical advice.</div>
          <Header />
          <main className="min-h-[60vh]">
            {children}
          </main>
          <Footer />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
