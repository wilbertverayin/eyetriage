# Design — EyeTriage

A locked design system for this app. Every page change reads this file first.
Amend this file when the system needs to grow; do not restyle pages one by one.

## Audience and tone
- Audience: nurses, midwives and doctors in Philippine rural health units who see eye complaints and must decide whether to refer.
- Use: record the case, photograph the eye, get a triage level and the reasoning.
- Tone: utilitarian, clinical, calm. It should read like a hospital form, not a startup landing page.

## Genre
modern-minimal (clinical register)

## Page families
- Marketing (`/`): left-aligned title + triage-levels panel, numbered steps, safety note, support/feedback. No hero imagery.
- App (`/dashboard`): page heading, form left, sticky result column right (stacks on mobile). No decoration.
- Content (`/support`, `/auth`, `/profile`): single column, max 40rem, typography only.

## Theme (OKLCH channels in `src/app/globals.css`, used as `oklch(var(--x) / <alpha>)`)
| Token | Light | Dark | Use |
|---|---|---|---|
| `--background` | 99% 0.003 250 | 17% 0.012 255 | paper |
| `--foreground` | 22% 0.02 255 | 94% 0.005 250 | ink |
| `--muted-foreground` | 48% 0.02 255 | 70% 0.015 250 | secondary text |
| `--border` | 90% 0.008 250 | 30% 0.015 255 | rules, card edges |
| `--primary` | 43% 0.11 245 | 72% 0.11 240 | the one accent: primary buttons, links, focus |
| `--triage-urgent` | 52% 0.19 27 | 66% 0.17 27 | Urgent only |
| `--triage-soon` | 72% 0.15 75 | 78% 0.14 75 | Refer within a week only |
| `--triage-local` | 55% 0.12 155 | 70% 0.13 155 | Manage locally only |

Rules: the accent covers under 5% of a screen. Red, amber and green are reserved for triage levels and errors; never for decoration.

## Typography
- One family: Geist (400 body, 500 labels, 600 headings). Geist Mono for codes, step numbers and the "Demo" tag.
- Headings: roman, tracking `-0.02em`. Never italic.
- Aliases `font-headline` and `font-body` both map to Geist so older components follow the system.

## Shape and spacing
- Radius 6px (`--radius: 0.375rem`). No pill buttons, no large shadows; cards use a 1px border and no shadow.
- Tailwind 4pt spacing scale. Sections use `py-16 md:py-24`.

## Motion
- Colour transitions only (150ms). No reveals, no scale on hover, no pulsing.
- Respect `prefers-reduced-motion`.

## Microinteractions
- Silent success where possible; toasts only for form send results.
- Visible `:focus-visible` ring in `--ring`, never animated.

## CTA voice
- Primary: filled accent, 6px radius, verb first ("Start a triage", "Run triage").
- Secondary: text link with underline on hover.

## What pages must share
Wordmark, Geist, the accent and its limits, the 6px radius, the demo notice bar, the inline footer.
