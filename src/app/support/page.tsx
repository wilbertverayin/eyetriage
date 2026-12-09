import Image from 'next/image';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Support',
  description: 'Donate via GCash or Ko-fi to keep EyeTriage free for health workers in the Philippines.',
  alternates: { canonical: '/support' },
};

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-[40rem] px-4 py-12 sm:px-6 md:py-16">
      <h1 className="font-wide text-3xl font-extrabold uppercase tracking-[0.02em] text-foreground">Support EyeTriage</h1>
      <p className="mt-3 leading-relaxed text-muted-foreground">
        Donations keep EyeTriage free for health workers and pay for server costs and further development. Thank you.
      </p>

      <section className="mt-10 border-t pt-8">
        <h2 className="text-lg font-semibold text-foreground">GCash</h2>
        <p className="mt-1 text-sm text-muted-foreground">Scan the QR code with the GCash app.</p>
        <figure className="mt-5 w-full max-w-[18rem] rounded-md border bg-card p-3">
          <Image
            src="/donate.jpeg"
            alt="GCash QR code for donations to EyeTriage"
            width={350}
            height={580}
            className="h-auto w-full rounded-sm object-contain"
            priority
          />
        </figure>
      </section>

      <section className="mt-10 border-t pt-8">
        <h2 className="text-lg font-semibold text-foreground">Ko-fi</h2>
        <p className="mt-1 text-sm text-muted-foreground">Pay by card or PayPal.</p>
        <Button asChild className="mt-5">
          <Link href="https://ko-fi.com/vercodex" target="_blank" rel="noopener noreferrer">
            Donate on Ko-fi <ExternalLink aria-hidden="true" />
          </Link>
        </Button>
      </section>
    </div>
  );
}
