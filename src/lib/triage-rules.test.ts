import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acuityDecimal, evaluateRedFlags, higherUrgency } from './triage-rules.ts';

test('no data gives Manage Locally', () => {
  assert.equal(evaluateRedFlags({}).level, 'Manage Locally');
});

test('trauma and chemical splash are urgent', () => {
  assert.equal(evaluateRedFlags({ ocularTrauma: true }).level, 'Urgent');
  assert.equal(evaluateRedFlags({ chiefComplaint: 'Cement splashed in left eye' }).level, 'Urgent');
});

test('sudden vision loss and retinal detachment signs are urgent', () => {
  assert.equal(evaluateRedFlags({ chiefComplaint: 'Sudden loss of vision right eye this morning' }).level, 'Urgent');
  assert.equal(evaluateRedFlags({ historyOfPresentIllness: 'New flashes and floaters since yesterday' }).level, 'Urgent');
  assert.equal(evaluateRedFlags({ historyOfPresentIllness: 'A dark curtain over the top of her vision' }).level, 'Urgent');
});

test('acute glaucoma pattern is urgent', () => {
  const r = evaluateRedFlags({ chiefComplaint: 'Painful eye with halos around lights and vomiting' });
  assert.equal(r.level, 'Urgent');
});

test('exam red flags are urgent', () => {
  assert.equal(evaluateRedFlags({ grossExaminationOD: 'Hyphema 2mm' }).level, 'Urgent');
  assert.equal(evaluateRedFlags({ grossExaminationOS: 'Hypopyon present' }).level, 'Urgent');
  assert.equal(evaluateRedFlags({ pupilRapdOD: 'Present' }).level, 'Urgent');
  assert.equal(evaluateRedFlags({ pupilRapdOD: 'Absent' }).level, 'Manage Locally');
  assert.equal(evaluateRedFlags({ pupilReactivityOS: 'Non-reactive' }).level, 'Urgent');
});

test('contact lens wearer with painful red eye is urgent', () => {
  const r = evaluateRedFlags({ wearsSpectacles: true, chiefComplaint: 'Red painful eye, sleeps in contact lenses' });
  assert.equal(r.level, 'Urgent');
});

test('acuity bands', () => {
  assert.equal(acuityDecimal('20/40'), 0.5);
  assert.equal(acuityDecimal('6/60'), 0.1);
  assert.equal(acuityDecimal('CF 2ft'), 0.01);
  assert.equal(acuityDecimal('PHNI'), undefined);
  assert.equal(evaluateRedFlags({ visualAcuityOD_SC: 'CF 3ft' }).level, 'Urgent');
  assert.equal(evaluateRedFlags({ visualAcuityOD_SC: '20/80' }).level, 'Refer Within Week');
  // Best corrected acuity counts.
  assert.equal(evaluateRedFlags({ visualAcuityOD_SC: '20/80', visualAcuityOD_CC: '20/25' }).level, 'Manage Locally');
});

test('week-level findings', () => {
  assert.equal(evaluateRedFlags({ amslerGridOS: 'central metamorphopsia' }).level, 'Refer Within Week');
  assert.equal(evaluateRedFlags({ extraocularMusclesOD: '-2 limitation in abduction' }).level, 'Refer Within Week');
  assert.equal(evaluateRedFlags({ extraocularMusclesOD: 'Full, no restrictions' }).level, 'Manage Locally');
  assert.equal(evaluateRedFlags({ chiefComplaint: 'Itchy watery eyes' }).level, 'Manage Locally');
});

test('higherUrgency never lowers the level', () => {
  assert.equal(higherUrgency('Urgent', 'Manage Locally'), 'Urgent');
  assert.equal(higherUrgency('Manage Locally', 'Refer Within Week'), 'Refer Within Week');
});
