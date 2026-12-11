import Link from 'next/link';
import { Eye } from 'lucide-react';

export default function AppLogo() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2 rounded-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      aria-label="EyeTriage home"
    >
      <svg viewBox="0 0 32 32" aria-hidden="true" className="h-6 w-6 shrink-0 rounded-[3px] ring-1 ring-foreground/20 classic:hidden">
        <rect width="32" height="32" rx="3" fill="#1a1d24" />
        <rect x="6" y="8" width="20" height="4" fill="oklch(70% 0.13 155)" />
        <rect x="6" y="14" width="14" height="4" fill="oklch(78% 0.14 75)" />
        <rect x="6" y="20" width="8" height="4" fill="oklch(66% 0.17 27)" />
      </svg>
      <Eye aria-hidden="true" className="hidden h-6 w-6 shrink-0 text-primary classic:block" />
      <span className="font-wide text-[1.0625rem] font-extrabold uppercase tracking-[0.04em] classic:font-sans classic:text-xl classic:font-bold">
        EyeTriage
      </span>
      <span className="font-mono text-[0.6875rem] text-muted-foreground classic:hidden">PH</span>
      <span className="hidden rounded-full border border-primary/50 px-2.5 py-0.5 text-xs font-semibold text-primary classic:inline-block">
        Beta
      </span>
    </Link>
  );
}
