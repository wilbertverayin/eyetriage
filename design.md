# Design — EyeTriage

A locked design system for this app. Every page change reads this file first.
Amend this file when the system needs to grow; do not restyle pages one by one.

## Audience and tone
- Audience: nurses, midwives and doctors in Philippine rural health units who see eye complaints and must decide whether to refer.
- Use: record the case, photograph the eye, get a triage level and the reasoning.
- Tone: clinical print. The vocabulary comes from eye care itself: the visual acuity chart, the slit-lamp reticle, the medicine package insert, the referral time line. Not a SaaS landing page.

## Signature elements (use these, do not swap for generic patterns)
1. **Acuity-chart headline**: uppercase Archivo Expanded lines that step down in size, each with its Snellen notation (20/200 → 20/50) on the right and a hairline under it. Sizes use container query units so lines never wrap.
2. **Live eye** (`src/components/home/EyeModel.tsx`, three.js): procedural shader iris with brown pigment, follows the pointer and makes idle saccades. Pupil dilates in dark mode and constricts when the main button is hovered (`shineLight` in `eye-events.ts`). It is lazy-loaded, renders a static frame under reduced motion, and pauses when off screen.
3. **Reticle**: a thin degree ring (SVG) around the eye, captioned "Fig. 1".
4. **Time axis** (`src/components/triage/TimeAxis.tsx`): triage levels as bars on a real time line (today, 24 h, 7 days, next visit). Used on the home page and, compact and highlighted, in the result panel.
5. **Package insert**: "Read before use" sheet with Directions (1, 2, 3) and Warnings (a, b, c, d), ink border, column rule.

## Banned here
- Coloured left-border highlight cards, icon-in-circle feature cards, three-up feature grids.
- Gradients, glows, blurred blobs, glassmorphism, pill buttons, drop shadows.
- Italic headings. Emoji.

## Theme (OKLCH channels in `src/app/globals.css`, used as `oklch(var(--x) / <alpha>)`)
| Token | Light | Dark | Use |
|---|---|---|---|
| `--background` | 97.5% 0.008 85 | 16% 0.01 260 | warm paper |
| `--foreground` | 19% 0.015 260 | 93% 0.008 85 | ink; also rules at 80% and 15% |
| `--primary` | = ink | = paper | buttons: ink fill |
| `--muted-foreground` | 45% 0.015 260 | 70% 0.012 85 | secondary text |
| `--ring` | 48% 0.15 255 | 72% 0.12 250 | focus only |
| `--triage-urgent` / `-soon` / `-local` | red / ochre / green | lighter | triage levels only |

The accent is ink (monochrome). The only colour on a page comes from the eye's iris and the triage levels. Shader colours live in `EyeModel.tsx` because they are pigment, not UI.

## Typography
- Archivo (variable width). Display: `.font-wide` (wdth 125), weight 800, uppercase, slight positive tracking. Body: Archivo 400 at normal width.
- IBM Plex Mono for notations, captions, tick labels, clause numbers and the demo bar.
- `font-headline` / `font-body` aliases map to Archivo so older components follow.

## Shape, rules and spacing
- Radius 2px (`--radius: 0.125rem`). Structure comes from rules: ink rules (`border-foreground/80`) for frames, hairlines (`border-foreground/15`) inside.
- Sections `py-16 md:py-20`; max width `max-w-6xl`.

## Motion
- The eye is the only animation. UI uses 150ms colour transitions; no reveals, no hover scaling.

## CTA voice
- Primary: ink-filled, 2px radius, verb first ("Start a triage", "Run triage").
- Secondary: underlined text link.
