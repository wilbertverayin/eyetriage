export type TriageLevel = 'urgent' | 'soon' | 'local';

export const TRIAGE_ROWS: {
  key: TriageLevel;
  name: string;
  when: string;
  detail: string;
  start: number;
  end: number;
  bar: string;
  text: string;
  dashed?: boolean;
}[] = [
  {
    key: 'urgent',
    name: 'Urgent',
    when: 'Same day',
    detail: 'Refer today to an eye specialist or the nearest hospital.',
    start: 0,
    end: 11,
    bar: 'bg-triage-urgent',
    text: 'text-triage-urgent',
  },
  {
    key: 'soon',
    name: 'Refer within a week',
    when: '1 to 7 days',
    detail: 'Book an ophthalmology consult in the next few days.',
    start: 11,
    end: 56,
    bar: 'bg-triage-soon',
    text: 'text-triage-soon-ink',
  },
  {
    key: 'local',
    name: 'Manage locally',
    when: 'Follow-up',
    detail: 'Treat at the health unit. Refer if it does not improve.',
    start: 56,
    end: 100,
    bar: 'text-triage-local',
    text: 'text-triage-local',
    dashed: true,
  },
];

const TICKS: { at: number; label: string; minor?: boolean }[] = [
  { at: 0, label: 'Today' },
  { at: 11, label: '24 h', minor: true },
  { at: 56, label: '7 days' },
  { at: 100, label: 'Next visit' },
];

// `minor` labels are dropped where the axis is too narrow for them (result panel, phones).
function Ticks({ withLabels, compact }: { withLabels?: boolean; compact?: boolean }) {
  return (
    <>
      {TICKS.map((t) => (
        <span
          key={t.at}
          aria-hidden="true"
          className="absolute inset-y-0 w-px bg-border"
          style={{ left: t.at === 100 ? 'calc(100% - 1px)' : `${t.at}%` }}
        >
          {withLabels && !(t.minor && compact) && (
            <span
              className={`absolute top-0 whitespace-nowrap font-mono text-[0.6875rem] text-muted-foreground ${t.minor ? 'hidden md:block' : ''} ${
                t.at === 0 ? 'left-1.5' : t.at === 100 ? 'right-1.5' : 'left-1.5'
              }`}
            >
              {t.label}
            </span>
          )}
        </span>
      ))}
    </>
  );
}

function Bar({ row }: { row: (typeof TRIAGE_ROWS)[number] }) {
  return (
    <span
      className={`absolute top-1/2 h-2.5 -translate-y-1/2 ${row.dashed ? `${row.bar} bg-[repeating-linear-gradient(90deg,currentColor_0_10px,transparent_10px_16px)]` : row.bar}`}
      style={{ left: `${row.start}%`, width: `${row.end - row.start}%` }}
    />
  );
}

/** A Gantt-style axis: when each triage level means the patient should be seen. */
export default function TimeAxis({ highlight, compact = false }: { highlight?: TriageLevel; compact?: boolean }) {
  if (compact) {
    return (
      <div className="relative" role="img" aria-label="Triage levels on a time axis from today to the next visit">
        <div className="relative h-5">
          <Ticks withLabels compact />
        </div>
        {TRIAGE_ROWS.map((row) => (
          <div
            key={row.key}
            className={`relative h-6 transition-opacity duration-150 ${highlight && highlight !== row.key ? 'opacity-25' : ''}`}
          >
            <Ticks />
            <Bar row={row} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="border-y border-foreground/80">
      <div className="hidden md:grid md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] md:gap-x-10">
        <span className="py-2 font-mono text-[0.6875rem] uppercase tracking-wide text-muted-foreground">Level</span>
        <div className="relative h-8">
          <Ticks withLabels />
        </div>
      </div>
      {TRIAGE_ROWS.map((row) => (
        <div
          key={row.key}
          className="grid gap-y-3 border-t py-5 md:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] md:gap-x-10 md:py-0"
        >
          <div className="min-w-0 md:py-6">
            <p className="flex items-baseline justify-between gap-3">
              <span className={`font-wide text-base font-bold uppercase tracking-[0.02em] ${row.text}`}>{row.name}</span>
              <span className="whitespace-nowrap font-mono text-xs text-muted-foreground">{row.when}</span>
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{row.detail}</p>
          </div>
          <div className="relative h-10 md:h-auto">
            <Ticks withLabels={false} />
            <Bar row={row} />
          </div>
        </div>
      ))}
      <div className="relative h-6 md:hidden">
        <Ticks withLabels />
      </div>
    </div>
  );
}
