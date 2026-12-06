
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { ThemeProvider } from "@/components/theme-provider";

const description =
  'AI-assisted eye triage and referral decision support for health professionals in rural and underserved communities in the Philippines.';

export const metadata: Metadata = {
  metadataBase: new URL('https://eyetriage.visibleclinic.com'),
  title: 'EyeTriage: AI-Powered Support for Smarter Referrals',
  description,
  openGraph: {
    title: 'EyeTriage: AI-Powered Support for Smarter Referrals',
    description,
    siteName: 'EyeTriage',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body className="font-sans antialiased">
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
        >
          <div role="note" className="border-b border-triage-soon/40 bg-triage-soon-soft px-4 py-2 text-center text-[0.8125rem] text-triage-soon-ink"><span className="font-mono text-xs font-medium uppercase tracking-wide">Demo</span><span className="mx-2" aria-hidden="true">·</span>Decision support only. Not for clinical decisions and not medical advice.</div>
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
