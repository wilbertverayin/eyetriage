import Link from 'next/link';

export default function AppLogo() {
  return (
    <Link
      href="/"
      className="inline-flex items-baseline gap-2 rounded-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      aria-label="EyeTriage home"
    >
      <span className="font-wide text-[1.0625rem] font-extrabold uppercase tracking-[0.04em]">EyeTriage</span>
      <span className="font-mono text-[0.6875rem] text-muted-foreground">PH</span>
    </Link>
  );
}
