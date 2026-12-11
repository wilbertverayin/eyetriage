"use client";

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const READ_AT_KEY = 'eyetriage-read-before-use-at';
/** "I understand" counts for this long; after that the notes open again. */
export const READ_VALID_MS = 60 * 60 * 1000;

/** True when "I understand" was clicked in this browser within the last hour. */
export function hasRecentlyRead(now = Date.now()): boolean {
  try {
    const at = Number(localStorage.getItem(READ_AT_KEY));
    return at > 0 && now - at < READ_VALID_MS;
  } catch {
    return false;
  }
}

export function markRead(now = Date.now()): void {
  try {
    localStorage.setItem(READ_AT_KEY, String(now));
  } catch {
    // Private mode: the notes count as read until reload.
  }
}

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

interface ReadBeforeUseProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUnderstand: () => void;
}

export default function ReadBeforeUse({ open, onOpenChange, onUnderstand }: ReadBeforeUseProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-wide text-xl font-extrabold uppercase tracking-[0.02em]">Read before use</DialogTitle>
          <DialogDescription>For qualified health professionals.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 sm:grid-cols-2">
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Directions</h3>
            <ol className="mt-4 space-y-4">
              {directions.map((d, i) => (
                <li key={d.title} className="grid grid-cols-[1.5rem_minmax(0,1fr)]">
                  <span className="pt-0.5 font-mono text-sm">{i + 1}.</span>
                  <div>
                    <p className="font-semibold">{d.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{d.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Warnings</h3>
            <ol className="mt-4 space-y-3">
              {warnings.map((w, i) => (
                <li key={w} className="grid grid-cols-[1.5rem_minmax(0,1fr)]">
                  <span className="pt-0.5 font-mono text-sm">{String.fromCharCode(97 + i)}.</span>
                  <p className="text-sm leading-relaxed">{w}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button type="button" variant="go" onClick={onUnderstand}>
            I understand
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
