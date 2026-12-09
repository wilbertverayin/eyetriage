import type { Metadata } from 'next';

// Gemini can take 30+ seconds per triage; allow the server action enough time.
export const maxDuration = 120;

export const metadata: Metadata = {
  title: 'New triage',
  description: 'Record an eye case and photo, then get a suggested referral level with the reasoning.',
  alternates: { canonical: '/dashboard' },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return children;
}
