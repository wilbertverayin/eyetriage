"use client";

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { sendFeedback } from '@/app/feedback-action';

// The headline is set like a visual acuity chart: each line smaller, with its notation.
// Sizes are fractions of the headline's own width (container query units), so it never overflows.
const chartLines = [
  { text: 'Decide', k: 0.178, notation: '20/200' },
  { text: 'where an eye', k: 0.086, notation: '20/100' },
  { text: 'patient goes', k: 0.074, notation: '20/70' },
  { text: 'next.', k: 0.062, notation: '20/50' },
];

const directions = [
  {
    title: 'Record the case',
    body: 'Age, chief complaint, history and what you found on exam. Every field is optional, so enter what you have.',
  },
  {
    title: 'Photograph the eye',
    body: 'One to three clear photos of the front of the eye, in good light. Pick the sharpest as the primary photo.',
  },
  {
    title: 'Read the triage level',
    body: 'You get one of the three levels and the reasoning behind it. The decision stays yours.',
  },
];

const warnings = [
  'It is decision support. It does not replace your clinical judgment; every diagnosis and treatment decision stays with you.',
  'EyeTriage does not save patient data or images.',
  'To produce a result, the details and photo you enter are sent to Google’s Gemini AI service, or to Groq when Gemini is busy.',
  'Do not enter names, full addresses or anything else that identifies the patient.',
];

const structuredData = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'EyeTriage',
  url: 'https://eyetriage.visibleclinic.com/',
  description:
    'Free eye triage and referral decision support for health workers in the Philippines. Suggests urgent referral, referral within a week, or local management.',
  applicationCategory: 'MedicalApplication',
  operatingSystem: 'Any',
  inLanguage: 'en-PH',
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'PHP' },
  audience: { '@type': 'Audience', audienceType: 'Health professionals', geographicArea: { '@type': 'Country', name: 'Philippines' } },
});

export default function HomePage() {
  const { toast } = useToast();
  const [isSendingFeedback, setIsSendingFeedback] = React.useState(false);

  const handleSuggestionSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setIsSendingFeedback(true);
    const result = await sendFeedback({
      suggestion: String(data.get('suggestion') ?? ''),
      email: String(data.get('email') ?? ''),
    });
    setIsSendingFeedback(false);
    if ('error' in result) {
      toast({ title: 'Feedback not sent', description: result.error, variant: 'destructive' });
      return;
    }
    toast({ title: 'Feedback sent', description: 'Thank you. We read every suggestion.' });
    form.reset();
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />
      {/* Classic design: centred hero with an orange glow (the pre-redesign look) */}
      <section className="relative isolate hidden overflow-hidden classic:block">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <div className="absolute -left-40 -top-56 h-[44rem] w-[44rem] rounded-full bg-[radial-gradient(closest-side,oklch(var(--primary)/0.22),transparent)] blur-2xl" />
          <div className="absolute -bottom-72 -right-40 h-[44rem] w-[44rem] rounded-full bg-[radial-gradient(closest-side,oklch(85%_0.15_85/0.25),transparent)] blur-2xl" />
        </div>
        <div className="mx-auto max-w-4xl px-6 py-24 text-center sm:py-32">
          <span className="inline-block rounded-full border border-primary/50 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            Free decision support
          </span>
          <h1 className="mt-5 font-headline text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
            Decide where an eye patient goes next.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
            EyeTriage helps health workers in rural and underserved communities in the Philippines decide
            whether an eye complaint needs urgent referral, a consult this week, or care at the health unit.
          </p>
          <p className="mx-auto mt-4 max-w-2xl text-xs leading-relaxed text-muted-foreground">
            Built by Filipino doctors and developers. Free to use. Decision support only, not a diagnosis.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
            <Button asChild size="lg" className="h-12 px-8 text-base shadow-lg">
              <Link href="/dashboard">
                Get Started <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Link href="#how" className="text-sm font-semibold text-foreground hover:text-primary">
              Read before use
            </Link>
          </div>
        </div>
      </section>

      {/* Opening: acuity-chart headline */}
      <section id="about" className="scroll-mt-20 classic:hidden">
        <div className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 md:pt-14 lg:pb-16">
          <div className="min-w-0">
            <h1 className="font-wide font-extrabold uppercase leading-[0.98] text-foreground [container-type:inline-size]">
              {chartLines.map((line) => (
                <span
                  key={line.text}
                  className="grid grid-cols-[minmax(0,1fr)_3.25rem] items-baseline gap-2 border-b border-foreground/15 py-[0.12em]"
                >
                  <span
                    className="whitespace-nowrap tracking-[0.03em]"
                    style={{ fontSize: `calc((100cqi - 3.75rem) * ${line.k})` }}
                  >
                    {line.text}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-right font-mono text-[0.6875rem] font-normal normal-case tracking-normal text-muted-foreground"
                  >
                    {line.notation}
                  </span>
                </span>
              ))}
            </h1>

            <p className="mt-8 max-w-[36rem] text-lg leading-relaxed text-foreground/80">
              EyeTriage helps health workers in rural and underserved communities in the Philippines decide
              whether an eye complaint needs urgent referral, a consult this week, or care at the health unit.
            </p>
            <div className="mt-8">
              <Link
                href="#how"
                className="whitespace-nowrap text-sm font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors duration-150 hover:decoration-foreground"
              >
                Read before use
              </Link>
            </div>
            <p className="mt-6 font-mono text-xs text-muted-foreground">Built by Filipino doctors and developers. Free to use.</p>
          </div>

        </div>
      </section>

      {/* Directions and warnings, set like a package insert */}
      <section id="how" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
          <article id="safety" className="scroll-mt-20 border border-foreground/80 bg-card classic:overflow-hidden classic:rounded-2xl classic:shadow-lg">
            <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-foreground/80 px-5 py-4 sm:px-8">
              <h2 className="font-wide text-xl font-extrabold uppercase tracking-[0.02em]">Read before use</h2>
              <p className="font-mono text-xs text-muted-foreground">For qualified health professionals</p>
            </header>
            <div className="grid lg:grid-cols-2">
              <div className="px-5 py-7 sm:px-8 sm:py-9">
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Directions</h3>
                <ol className="mt-6 space-y-6">
                  {directions.map((d, i) => (
                    <li key={d.title} className="grid grid-cols-[1.75rem_minmax(0,1fr)]">
                      <span className="pt-0.5 font-mono text-sm">{i + 1}.</span>
                      <div>
                        <p className="font-semibold">{d.title}</p>
                        <p className="mt-1 leading-relaxed text-muted-foreground">{d.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="border-t border-foreground/15 px-5 py-7 sm:px-8 sm:py-9 lg:border-l lg:border-t-0">
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Warnings</h3>
                <ol className="mt-6 space-y-4">
                  {warnings.map((w, i) => (
                    <li key={w} className="grid grid-cols-[1.75rem_minmax(0,1fr)]">
                      <span className="pt-0.5 font-mono text-sm">{String.fromCharCode(97 + i)}.</span>
                      <p className="leading-relaxed">{w}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </article>

          <div className="mt-8">
            <Button asChild size="lg" variant="go" className="h-12 px-6">
              <Link href="/dashboard">
                I understand, start a triage <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Support and feedback */}
      <section id="feedback" className="scroll-mt-20 border-t border-foreground/80">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
          <div className="min-w-0">
            <p className="font-wide text-3xl font-extrabold uppercase leading-[1.02] tracking-[0.01em] sm:text-4xl">
              Free for every health unit. Kept that way by donations.
            </p>
            <p className="mt-5 max-w-[32rem] leading-relaxed text-muted-foreground">
              EyeTriage is a volunteer project. Donations cover server costs and fund the next improvements.
            </p>
            <Link
              href="/support"
              className="mt-6 inline-flex items-center gap-2 whitespace-nowrap text-sm font-semibold underline decoration-foreground/30 underline-offset-4 transition-colors duration-150 hover:decoration-foreground"
            >
              Donate via GCash or Ko-fi <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="min-w-0">
            <h2 className="text-lg font-semibold">Tell us what to fix</h2>
            <p className="mt-2 leading-relaxed text-muted-foreground">
              Something unclear, missing or wrong? Notes from people using it in the field decide what we build next.
            </p>
            <form onSubmit={handleSuggestionSubmit} className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="suggestion-text">Suggestion</Label>
                <Textarea id="suggestion-text" name="suggestion" maxLength={2000} placeholder="What should we change?" required rows={4} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="suggestion-email">
                  Email <span className="font-normal text-muted-foreground">(optional, if you want a reply)</span>
                </Label>
                <Input type="email" id="suggestion-email" name="email" placeholder="you@example.com" />
              </div>
              <Button type="submit" variant="go" disabled={isSendingFeedback}>
                {isSendingFeedback ? 'Sending…' : 'Send feedback'}
              </Button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
