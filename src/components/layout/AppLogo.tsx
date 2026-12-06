import Link from 'next/link';

export default function AppLogo() {
  return (
    <Link
      href="/"
      className="group inline-flex items-baseline gap-2 rounded-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      aria-label="EyeTriage home"
    >
      <span className="text-[1.0625rem] font-semibold tracking-[-0.02em]">
        Eye<span className="text-primary">Triage</span>
      </span>
      <span className="font-mono text-[0.6875rem] uppercase tracking-wide text-muted-foreground">PH</span>
    </Link>
  );
}
