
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
        <link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body className="font-sans antialiased">
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
        >
          <div role="note" className="bg-foreground px-4 py-1.5 text-center font-mono text-[0.75rem] text-background">DEMO — decision support only. Not for clinical decisions and not medical advice.</div>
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
