import type { AnalyzeEyeImageOutput } from '@/ai/flows/analyze-eye-image';
import { AlertTriangle, CalendarClock, CheckCircle2, AlertCircle, ImageOff } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import TimeAxis, { type TriageLevel } from '@/components/triage/TimeAxis';

interface TriageDisplayProps {
  result: AnalyzeEyeImageOutput | { error: string } | null;
  isProcessing: boolean;
}

const levelStyle = (urgency: AnalyzeEyeImageOutput['triageUrgency'] | undefined) => {
  switch (urgency) {
    case 'Urgent':
      return { Icon: AlertTriangle, level: 'urgent' as TriageLevel, label: 'Urgent', text: 'text-triage-urgent' };
    case 'Refer Within Week':
      return { Icon: CalendarClock, level: 'soon' as TriageLevel, label: 'Refer within a week', text: 'text-triage-soon-ink' };
    case 'Manage Locally':
      return { Icon: CheckCircle2, level: 'local' as TriageLevel, label: 'Manage locally', text: 'text-triage-local' };
    case 'Cannot Triage':
      return { Icon: ImageOff, level: undefined, label: 'Cannot triage', text: 'text-foreground' };
    default:
      return { Icon: CheckCircle2, level: undefined, label: String(urgency ?? 'Result'), text: 'text-foreground' };
  }
};

function Panel({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <section aria-live="polite" aria-label="Triage result" className={`border border-foreground/80 bg-card classic:overflow-hidden classic:rounded-2xl classic:shadow-lg ${className}`}>
      {children}
    </section>
  );
}

export default function TriageDisplay({ result, isProcessing }: TriageDisplayProps) {
  if (isProcessing) {
    return (
      <Panel>
        <div className="border-b px-5 py-3">
          <p className="text-sm font-medium text-foreground">Running triage…</p>
          <p className="text-xs text-muted-foreground">This can take up to a minute.</p>
        </div>
        <div className="space-y-3 p-5">
          <Skeleton className="h-7 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
        </div>
      </Panel>
    );
  }

  if (!result) return null;

  if ('error' in result) {
    return (
      <Panel className="border-destructive/50">
        <div className="p-5">
          <p className="flex items-center gap-2 font-semibold text-destructive">
            <AlertCircle className="h-4 w-4" aria-hidden="true" /> Triage could not run
          </p>
          <p className="mt-2 text-sm leading-relaxed text-foreground">{result.error}</p>
          <p className="mt-3 text-sm text-muted-foreground">Check the photo and try again. If it keeps failing, contact support.</p>
        </div>
      </Panel>
    );
  }

  const { Icon, level, label, text } = levelStyle(result.triageUrgency);
  const sourceNote =
    result.levelSource === 'ai'
      ? 'Level raised by the AI photo review above what the red-flag rules found.'
      : result.levelSource === 'rules'
        ? 'Level set by the red-flag rules from the history and exam.'
        : 'The photo does not show an eye. Take a clear, close photo of the eye and run the triage again.';

  return (
    <Panel>
      <div className="border-b border-foreground/15 px-5 py-4">
        <p className="font-mono text-[0.6875rem] uppercase tracking-wide text-muted-foreground">Suggested level</p>
        <p className={`mt-1 flex items-center gap-2 font-wide text-xl font-extrabold uppercase tracking-[0.02em] ${text}`}>
          <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
          {label}
        </p>
        {level && (
          <div className="mt-4">
            <TimeAxis compact highlight={level} />
          </div>
        )}
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{sourceNote}</p>
      </div>
      {result.ruleFlags.length > 0 && (
        <div className="border-b border-foreground/15 px-5 py-4">
          <h2 className="text-sm font-semibold text-foreground">Findings from the record</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-foreground/85">
            {result.ruleFlags.map((flag) => (
              <li key={flag}>{flag}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="px-5 py-4">
        <h2 className="text-sm font-semibold text-foreground">AI summary</h2>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground/85">{result.reason}</p>
        <p className="mt-4 border-t pt-3 text-xs leading-relaxed text-muted-foreground">
          AI suggestion. Confirm with your own assessment before you act on it.
        </p>
      </div>
    </Panel>
  );
}
