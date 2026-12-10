/**
 * Rule-based red-flag check. It sets the lowest triage level a case can get,
 * from the history and exam fields alone, so the level never depends only on the AI.
 * Kept free of path aliases so `node --test` can run it directly.
 */

export type TriageUrgency = 'Urgent' | 'Refer Within Week' | 'Manage Locally';

export interface RuleInput {
  chiefComplaint?: string;
  historyOfPresentIllness?: string;
  ocularHistoryGeneral?: string;
  reviewOfSystems?: string;
  priorOcularSurgery?: boolean;
  wearsSpectacles?: boolean;
  ocularTrauma?: boolean;
  visualAcuityOD_SC?: string;
  visualAcuityOD_CC?: string;
  visualAcuityOS_SC?: string;
  visualAcuityOS_CC?: string;
  colorTestingOD?: string;
  colorTestingOS?: string;
  amslerGridOD?: string;
  amslerGridOS?: string;
  pupilReactivityOD?: string;
  pupilReactivityOS?: string;
  pupilRapdOD?: string;
  pupilRapdOS?: string;
  extraocularMusclesOD?: string;
  extraocularMusclesOS?: string;
  grossExaminationOD?: string;
  grossExaminationOS?: string;
}

export interface RuleResult {
  level: TriageUrgency;
  urgentFlags: string[];
  weekFlags: string[];
}

const RANK: Record<TriageUrgency, number> = { 'Manage Locally': 0, 'Refer Within Week': 1, Urgent: 2 };

/** Returns the more urgent of two levels. */
export function higherUrgency(a: TriageUrgency, b: TriageUrgency): TriageUrgency {
  return RANK[a] >= RANK[b] ? a : b;
}

const has = (text: string, pattern: RegExp) => pattern.test(text);

/**
 * Snellen acuity as a decimal (20/40 = 0.5, 6/12 = 0.5). CF, HM, LP and NLP count as 0.01.
 * Returns undefined when the value cannot be read.
 */
export function acuityDecimal(value?: string): number | undefined {
  if (!value) return undefined;
  const v = value.trim().toUpperCase();
  if (/\b(NLP|LP|PL|HM|CF)\b|COUNT(ING)? FINGERS|HAND MOTION|LIGHT PERCEPTION/.test(v)) return 0.01;
  const m = /(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/.exec(v);
  if (!m) return undefined;
  const top = Number(m[1]);
  const bottom = Number(m[2]);
  return bottom > 0 ? top / bottom : undefined;
}

const POSITIVE = /\b(present|positive|yes|\+)\b/i;
const NEGATIVE = /\b(absent|negative|none|no|not tested|nt)\b/i;

export function evaluateRedFlags(input: RuleInput): RuleResult {
  const urgentFlags: string[] = [];
  const weekFlags: string[] = [];
  const story = [input.chiefComplaint, input.historyOfPresentIllness, input.reviewOfSystems]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  const gross = [input.grossExaminationOD, input.grossExaminationOS].filter(Boolean).join(' ').toLowerCase();
  const painful = has(story, /\b(pain|painful|ache|aching)\b/);
  const red = has(story + ' ' + gross, /\bred(ness)?\b|injected|hyperemi/);

  // Urgent: history
  if (input.ocularTrauma) urgentFlags.push('Eye injury reported');
  if (has(story, /chemical|acid|alkali|lime|bleach|cement|splash/)) urgentFlags.push('Possible chemical injury');
  if (has(story, /sudden(ly)?\b.*\b(loss|lost|blur|vision|blind)|(loss|lost) of vision|cannot see|can'?t see|went blind/))
    urgentFlags.push('Sudden loss of vision');
  if (has(story, /curtain|shadow|veil/) || (has(story, /flash/) && has(story, /floater/)))
    urgentFlags.push('Flashes, floaters or a curtain over vision (possible retinal detachment)');
  if (painful && has(story, /halo|vomit|nausea|headache/)) urgentFlags.push('Painful eye with halos, headache or vomiting (possible acute glaucoma)');
  if (has(story, /severe pain|excruciating|very painful/)) urgentFlags.push('Severe eye pain');
  if (has(story, /double vision|diplopia/) && has(story, /sudden/)) urgentFlags.push('Sudden double vision');
  if (input.wearsSpectacles && painful && red && has(story, /contact|lens/))
    urgentFlags.push('Painful red eye in a contact lens wearer (possible corneal infection)');
  if (input.priorOcularSurgery && painful && red) urgentFlags.push('Painful red eye after eye surgery (possible infection)');

  // Urgent: exam
  if (has(gross, /hyph(a)?ema|blood in (the )?anterior chamber/)) urgentFlags.push('Blood in the front of the eye (hyphema)');
  if (has(gross, /hypopyon|pus in (the )?anterior chamber/)) urgentFlags.push('Pus in the front of the eye (hypopyon)');
  if (has(gross, /penetrat|perforat|laceration|foreign body/)) urgentFlags.push('Penetrating injury or foreign body');
  if (has(gross, /corneal ulcer|white spot on (the )?cornea|corneal opacity/)) urgentFlags.push('Possible corneal ulcer');
  for (const [eye, rapd] of [['right', input.pupilRapdOD], ['left', input.pupilRapdOS]] as const) {
    if (rapd && POSITIVE.test(rapd) && !NEGATIVE.test(rapd)) urgentFlags.push(`RAPD in the ${eye} eye`);
  }
  for (const [eye, reactivity] of [['right', input.pupilReactivityOD], ['left', input.pupilReactivityOS]] as const) {
    if (reactivity && /non[- ]?reactive|fixed|unreactive/i.test(reactivity)) urgentFlags.push(`Non-reactive pupil in the ${eye} eye`);
  }

  // Acuity: best of SC and CC per eye
  for (const [eye, sc, cc] of [
    ['right', input.visualAcuityOD_SC, input.visualAcuityOD_CC],
    ['left', input.visualAcuityOS_SC, input.visualAcuityOS_CC],
  ] as const) {
    const values = [acuityDecimal(sc), acuityDecimal(cc)].filter((n): n is number => n !== undefined);
    if (values.length === 0) continue;
    const best = Math.max(...values);
    if (best < 0.1) urgentFlags.push(`Vision worse than 20/200 in the ${eye} eye`);
    else if (best < 0.5) weekFlags.push(`Vision worse than 20/40 in the ${eye} eye`);
  }

  // Refer within a week
  for (const [eye, amsler] of [['right', input.amslerGridOD], ['left', input.amslerGridOS]] as const) {
    if (amsler && /metamorph|distort|wavy|scotoma|missing/i.test(amsler)) weekFlags.push(`Amsler grid change in the ${eye} eye`);
  }
  for (const [eye, color] of [['right', input.colorTestingOD], ['left', input.colorTestingOS]] as const) {
    if (color && /desaturat|reduced|abnormal/i.test(color)) weekFlags.push(`Reduced colour vision in the ${eye} eye`);
  }
  for (const [eye, eom] of [['right', input.extraocularMusclesOD], ['left', input.extraocularMusclesOS]] as const) {
    if (eom && /limit|restrict|palsy|-\d/i.test(eom) && !/no (eom )?restriction|full/i.test(eom))
      weekFlags.push(`Restricted eye movement in the ${eye} eye`);
  }
  if (painful) weekFlags.push('Eye pain');
  if (has(story, /photophobia|light sensitiv|sensitive to light/)) weekFlags.push('Light sensitivity');
  if (has(story, /blur/)) weekFlags.push('Blurred vision');
  if (has(story, /diabet/) || has((input.ocularHistoryGeneral ?? '').toLowerCase(), /glaucoma|diabet/))
    weekFlags.push('Known glaucoma or diabetes with new eye symptoms');

  const level: TriageUrgency = urgentFlags.length ? 'Urgent' : weekFlags.length ? 'Refer Within Week' : 'Manage Locally';
  return { level, urgentFlags, weekFlags };
}
