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

const levels = [
  {
    name: 'Urgent',
    detail: 'Refer the same day to an eye specialist or the nearest hospital.',
    rule: 'border-l-triage-urgent',
    dot: 'bg-triage-urgent',
  },
  {
    name: 'Refer within a week',
    detail: 'Book an ophthalmology consult in the next few days.',
    rule: 'border-l-triage-soon',
    dot: 'bg-triage-soon',
  },
  {
    name: 'Manage locally',
    detail: 'Treat at the health unit and follow up if it does not improve.',
    rule: 'border-l-triage-local',
    dot: 'bg-triage-local',
  },
];

const steps = [
  {
    title: 'Record the case',
    body: 'Age, chief complaint, history and what you found on exam. Every field is optional, so enter what you have.',
  },
  {
    title: 'Photograph the eye',
    body: 'Take one to three clear photos of the front of the eye in good light, and pick the best one.',
  },
  {
    title: 'Read the triage level',
    body: 'You get one of the three levels with the reasoning behind it. The decision stays yours.',
  },
];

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
      {/* Opening: what it does, and the three possible outcomes */}
      <section id="about" className="scroll-mt-20 border-b">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-center lg:gap-16">
          <div className="min-w-0">
            <h1 className="text-[2.25rem] font-semibold leading-[1.08] text-foreground sm:text-5xl lg:text-[3.5rem]">
              Decide where an eye patient goes next.
            </h1>
            <p className="mt-6 max-w-[38rem] text-lg leading-relaxed text-muted-foreground">
              EyeTriage helps health workers in rural and underserved communities in the Philippines decide
              whether an eye complaint needs urgent referral, a consult this week, or care at the health unit.
              It is built by Filipino doctors and developers.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button asChild size="lg" className="px-6">
                <Link href="/dashboard">
                  Start a triage <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Link
                href="#how"
                className="whitespace-nowrap text-sm font-medium text-foreground underline-offset-4 hover:underline"
              >
                How it works
              </Link>
            </div>
          </div>

          <div className="min-w-0 rounded-md border bg-card">
            <p className="border-b px-5 py-3 text-sm font-medium text-muted-foreground">Every triage ends in one of three levels</p>
            <ul className="divide-y">
              {levels.map((level) => (
                <li key={level.name} className={`border-l-4 ${level.rule} px-5 py-4`}>
                  <p className="flex items-center gap-2 font-semibold text-foreground">
                    <span className={`h-2 w-2 rounded-full ${level.dot}`} aria-hidden="true" />
                    {level.name}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{level.detail}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* How it works: genuinely ordinal, so numbered */}
      <section id="how" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
          <h2 className="text-2xl font-semibold text-foreground sm:text-3xl">How a triage works</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
            {steps.map((step, i) => (
              <li key={step.title} className="min-w-0 border-t pt-5">
                <span className="font-mono text-sm text-primary">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-2 text-lg font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Safety: the disclaimer, made readable */}
      <section id="safety" className="scroll-mt-20 border-y bg-muted/60">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:py-20">
          <div className="min-w-0">
            <h2 className="text-2xl font-semibold text-foreground sm:text-3xl">Before you use it</h2>
            <p className="mt-3 text-muted-foreground">For qualified health professionals only.</p>
          </div>
          <ul className="min-w-0 space-y-4 text-foreground">
            <li className="border-l-2 border-primary/60 pl-4 leading-relaxed">
              It is decision support. It does not replace your clinical judgment, and every diagnosis and
              treatment decision stays with you.
            </li>
            <li className="border-l-2 border-primary/60 pl-4 leading-relaxed">
              EyeTriage does not save patient data or images.
            </li>
            <li className="border-l-2 border-primary/60 pl-4 leading-relaxed">
              To produce a result, the details and photo you enter are sent to Google&apos;s Gemini AI service.
            </li>
            <li className="border-l-2 border-primary/60 pl-4 leading-relaxed">
              Do not enter names, full addresses or anything else that identifies the patient.
            </li>
          </ul>
        </div>
      </section>

      {/* Support and feedback */}
      <section id="feedback" className="scroll-mt-20">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2 lg:gap-16">
          <div className="min-w-0">
            <h2 className="text-2xl font-semibold text-foreground sm:text-3xl">Keep it free for health workers</h2>
            <p className="mt-4 max-w-[34rem] leading-relaxed text-muted-foreground">
              EyeTriage is a volunteer project. Donations cover server costs and fund the next
              improvements.
            </p>
            <Button asChild variant="outline" className="mt-6">
              <Link href="/support">Donate via GCash or Ko-fi</Link>
            </Button>
          </div>

          <div className="min-w-0">
            <h2 className="text-2xl font-semibold text-foreground sm:text-3xl">Tell us what to fix</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Something unclear, missing or wrong? Suggestions from people using it in the field shape what we build next.
            </p>
            <form onSubmit={handleSuggestionSubmit} className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="suggestion-text">Suggestion</Label>
                <Textarea
                  id="suggestion-text"
                  name="suggestion"
                  maxLength={2000}
                  placeholder="What should we change?"
                  required
                  rows={4}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="suggestion-email">
                  Email <span className="font-normal text-muted-foreground">(optional, if you want a reply)</span>
                </Label>
                <Input type="email" id="suggestion-email" name="email" placeholder="you@example.com" />
              </div>
              <Button type="submit" disabled={isSendingFeedback}>
                {isSendingFeedback ? 'Sending…' : 'Send feedback'}
              </Button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
