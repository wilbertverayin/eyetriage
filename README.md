# EyeTriage

EyeTriage is a demo decision-support tool for health workers who see eye complaints and must decide where the patient goes next. It runs at [eyetriage.visibleclinic.com](https://eyetriage.visibleclinic.com).

## What it does

1. The health worker fills in a short patient record (history, ocular history, eye exam) and adds a photo of the eye.
2. A rule engine (`src/lib/triage-rules.ts`) reads the record for red flags and sets the minimum triage level: **Urgent**, **Refer within week** or **Manage locally**.
3. An AI model checks that the photo shows an eye and writes a plain-language summary. It can raise the level the rules set, never lower it. A photo that is not an eye returns **Cannot triage**.

Photos are sent for AI review only after the user ticks a consent box. AI calls are rate limited per IP (`src/lib/rate-limit.ts`, in memory per server instance).

## Medical disclaimer

EyeTriage is a demonstration, not a medical device. It is not registered with any regulator, it has not been clinically validated, and its output is not a diagnosis. Do not use it to make decisions about real patients. Anyone with sudden loss of vision, eye pain, a chemical splash or an eye injury needs an eye doctor or an emergency department now.

Free AI tiers may keep and train on what they receive. Use sample photos only, and never send a photo that shows a face, a name or any other identifying detail.

## Run it locally

Requires Node.js 22 or newer (the tests use Node's built-in TypeScript support).

```bash
npm ci
touch .env.local    # add the variables below
npm run dev         # http://localhost:9002
```

Without an AI key the form still loads, but running a triage returns a "not configured" error.

## Environment variables

Set them in `.env.local` for local work, and in the hosting project's settings for a deploy. All are read on the server.

| Variable | Required | Purpose |
|---|---|---|
| `GOOGLE_GENAI_API_KEY` | one AI key | Gemini API key. `GOOGLE_API_KEY` and `GEMINI_API_KEY` are read as fallbacks. |
| `GROQ_API_KEY` | one AI key | Groq key, used when Gemini is busy or when no Gemini key is set. |
| `GEMINI_MODELS` | no | Comma separated Gemini models, tried in order. Defaults are in `src/ai/gemini.ts`. |
| `GROQ_MODEL` | no | Groq vision model. The default is in `src/ai/groq.ts`. |
| `FEEDBACK_APPS_SCRIPT_URL` | no | Google Apps Script URL that receives feedback from the support page. Without it, feedback is logged on the server and dropped. |

## Checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

`npm run build` fails on any type or lint error.

## Project layout

- `src/app`: pages (home, `/dashboard` triage form, `/support`) and server actions
- `src/components/dashboard`: the triage form (one component per step in `patient-form/`) and the result panel
- `src/lib`: triage rules and rate limit, with tests
- `src/ai`: Gemini and Groq clients and the eye analysis flow
- `design.md`: the design system every page follows
