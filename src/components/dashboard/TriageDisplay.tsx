import type { AnalyzeEyeImageOutput } from '@/ai/flows/analyze-eye-image';
import { AlertTriangle, CalendarClock, CheckCircle2, AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface TriageDisplayProps {
  result: AnalyzeEyeImageOutput | { error: string } | null;
  isProcessing: boolean;
}

const levelStyle = (urgency: AnalyzeEyeImageOutput['triageUrgency'] | undefined) => {
  switch (urgency) {
    case 'Urgent':
      return { Icon: AlertTriangle, label: 'Urgent', text: 'text-triage-urgent', rule: 'border-t-triage-urgent', soft: 'bg-triage-urgent-soft' };
    case 'Refer Within Week':
      return { Icon: CalendarClock, label: 'Refer within a week', text: 'text-triage-soon-ink', rule: 'border-t-triage-soon', soft: 'bg-triage-soon-soft' };
    case 'Manage Locally':
      return { Icon: CheckCircle2, label: 'Manage locally', text: 'text-triage-local', rule: 'border-t-triage-local', soft: 'bg-triage-local-soft' };
    default:
      return { Icon: CheckCircle2, label: String(urgency ?? 'Result'), text: 'text-foreground', rule: 'border-t-border', soft: 'bg-muted' };
  }
};

function Panel({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <section aria-live="polite" aria-label="Triage result" className={`rounded-md border bg-card ${className}`}>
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

  if (!result) {
    return (
      <Panel className="border-dashed">
        <div className="p-5">
          <p className="text-sm font-medium text-foreground">Triage result</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            The suggested level and its reasoning appear here after you run the triage.
          </p>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-triage-urgent" aria-hidden="true" />Urgent</li>
            <li className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-triage-soon" aria-hidden="true" />Refer within a week</li>
            <li className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-triage-local" aria-hidden="true" />Manage locally</li>
          </ul>
        </div>
      </Panel>
    );
  }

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

  const { Icon, label, text, rule, soft } = levelStyle(result.triageUrgency);

  return (
    <Panel className={`border-t-4 ${rule}`}>
      <div className={`px-5 py-4 ${soft}`}>
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Suggested level</p>
        <p className={`mt-1 flex items-center gap-2 text-2xl font-semibold ${text}`}>
          <Icon className="h-6 w-6 shrink-0" aria-hidden="true" />
          {label}
        </p>
      </div>
      <div className="px-5 py-4">
        <h2 className="text-sm font-semibold text-foreground">Reasoning</h2>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-foreground/85">{result.reason}</p>
        <p className="mt-4 border-t pt-3 text-xs leading-relaxed text-muted-foreground">
          AI suggestion. Confirm with your own assessment before you act on it.
        </p>
      </div>
    </Panel>
  );
}
