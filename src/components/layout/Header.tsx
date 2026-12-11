import Link from 'next/link';
import AppLogo from './AppLogo';
import { ThemeToggleButton } from './ThemeToggleButton';
import { DesignToggleButton } from './DesignToggleButton';

const classicLinks = [
  { href: '/', label: 'Home' },
  { href: '/#how', label: 'About' },
  { href: '/support', label: 'Contact' },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-foreground/80 bg-background classic:border-border classic:bg-background/90 classic:backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 classic:h-[4.5rem]">
        <AppLogo />
        <nav aria-label="Main" className="hidden items-center gap-6 text-sm font-medium classic:md:flex">
          {classicLinks.map((l) => (
            <Link key={l.label} href={l.href} className="text-muted-foreground transition-colors hover:text-primary">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <DesignToggleButton />
          <ThemeToggleButton />
        </div>
      </div>
    </header>
  );
}
