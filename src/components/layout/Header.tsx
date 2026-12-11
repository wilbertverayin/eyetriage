import AppLogo from './AppLogo';
import { ThemeToggleButton } from './ThemeToggleButton';
import { DesignToggleButton } from './DesignToggleButton';

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-foreground/80 bg-background classic:border-border classic:bg-background/90 classic:backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 classic:h-[4.5rem]">
        <AppLogo />
        <div className="flex items-center gap-1">
          <DesignToggleButton />
          <ThemeToggleButton />
        </div>
      </div>
    </header>
  );
}
