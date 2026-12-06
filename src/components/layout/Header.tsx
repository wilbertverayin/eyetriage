import Link from 'next/link';
import AppLogo from './AppLogo';
import { ThemeToggleButton } from './ThemeToggleButton';

const navLink =
  'whitespace-nowrap rounded-sm text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <AppLogo />
        <nav aria-label="Main" className="hidden items-center gap-6 text-sm md:flex">
          <Link href="/#how" className={navLink}>How it works</Link>
          <Link href="/#safety" className={navLink}>Safety</Link>
          <Link href="/support" className={navLink}>Support</Link>
        </nav>
        <div className="flex items-center gap-1">
          <ThemeToggleButton />
          <Link
            href="/dashboard"
            className="ml-1 inline-flex h-9 items-center whitespace-nowrap rounded-md bg-primary px-3.5 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            Start a triage
          </Link>
        </div>
      </div>
    </header>
  );
}
