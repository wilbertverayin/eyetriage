import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="mt-16 border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          <span className="font-medium text-foreground">EyeTriage</span> by Vercodex · Decision support, not a diagnosis.
        </p>
        <p className="flex gap-4">
          <Link href="/support" className="whitespace-nowrap hover:text-foreground">Support</Link>
          <span>&copy; {new Date().getFullYear()}</span>
        </p>
      </div>
    </footer>
  );
}
