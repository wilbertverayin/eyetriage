"use client";

import { useFormContext } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { PatientFormValues } from './schema';

type Side = 'OD' | 'OS';

const EYES: Record<Side, { title: string; placeholders: Record<'vaSc' | 'amsler' | 'reactivity' | 'rapd' | 'eoms', string> }> = {
  OD: {
    title: 'Right Eye (OD)',
    placeholders: { vaSc: 'e.g., 20/20, CF 2ft', amsler: 'e.g., Normal, metamorphopsia', reactivity: 'e.g., Brisk, Sluggish', rapd: 'e.g., Present, Absent', eoms: 'e.g., Full, no restrictions' },
  },
  OS: {
    title: 'Left Eye (OS)',
    placeholders: { vaSc: 'e.g., 20/20, HM', amsler: 'e.g., Normal', reactivity: 'e.g., Brisk', rapd: 'e.g., Absent, Present', eoms: 'e.g., Full' },
  },
};

const visualAcuityTooltipContent = (
  <div className="w-auto max-w-xs p-1 text-sm">
    <p className="font-bold">Visual Acuity (VA)</p>
    <p className="text-xs text-muted-foreground mb-1">
      Visual acuity is a measure of how clearly a person can see details at a certain distance. It tells us how sharp or clear the vision is. The numerator (top number) is the distance from the chart during the test. The denominator (bottom number) is the distance at which a person with normal vision can see the same line clearly.
    </p>
    <p className="font-medium text-xs">How to test:</p>
    <ul className="list-disc pl-4 text-xs space-y-0.5 mt-1">
      <li>Use a Snellen chart (or equivalent) at a standard distance (e.g., 6 meters / 20 feet).</li>
      <li>Test one eye at a time, covering the other.</li>
      <li>Ask the patient to read the smallest line of letters they can see.</li>
      <li>Record as a fraction (e.g., 20/20, 6/6).</li>
    </ul>
    <p className="mt-1.5 font-medium text-xs">If unable to read largest letter:</p>
    <ul className="list-disc pl-4 text-xs space-y-0.5 mt-1">
      <li>Counting Fingers (CF at X ft/m)</li>
      <li>Hand Motion (HM at X ft/m)</li>
      <li>Light Perception (LP)</li>
      <li>No Light Perception (NLP)</li>
    </ul>
    <p className="mt-1.5 font-medium text-xs">Record SC (sine correction / without spectacles) and CC (cum correction / with spectacles or pinhole).</p>
  </div>
);

const rapdTooltipContent = (
  <div className="w-auto max-w-sm p-1 text-sm">
    <p className="font-bold">Relative Afferent Pupillary Defect (RAPD)</p>
    <p className="text-xs text-muted-foreground mb-1">
      An RAPD, also known as a Marcus Gunn pupil, indicates a decreased pupillary response to light in the affected eye. It signals an issue in the afferent pathway (optic nerve or retina) of one eye compared to the other.
    </p>
    <p className="font-medium text-xs">How to test (Swinging Flashlight Test):</p>
    <ul className="list-disc pl-4 text-xs space-y-0.5 mt-1">
      <li>Dim room lighting. Ask patient to fixate on a distant object.</li>
      <li>Shine a bright light onto one pupil for 2-3 seconds, observe constriction.</li>
      <li>Quickly swing light to the other pupil, observe its initial reaction. Repeat.</li>
      <li><strong>No RAPD:</strong> Both pupils constrict equally. Slight, symmetrical redilation may occur when light is swung away before constricting again when light returns.</li>
      <li><strong>RAPD Present:</strong> When light swings from normal to affected eye, affected pupil paradoxically dilates (or constricts less).</li>
    </ul>
  </div>
);

function EyeExam({ side }: { side: Side }) {
  const { control } = useFormContext<PatientFormValues>();
  const { title, placeholders } = EYES[side];
  return (
    <div className="space-y-4 p-4 border rounded-md bg-muted/20">
      <h4 className="text-md font-semibold text-foreground mb-3 border-b pb-2">{title}</h4>

      <div className="space-y-1">
        <h5 className="text-sm font-medium text-foreground/90">
          <Tooltip delayDuration={100}>
            <TooltipTrigger asChild>
              <span className="cursor-help underline decoration-dotted decoration-primary/50">Visual Acuity</span>
            </TooltipTrigger>
            <TooltipContent side="top" align="start">{visualAcuityTooltipContent}</TooltipContent>
          </Tooltip>
        </h5>
        <FormField control={control} name={`visualAcuity${side}_SC`} render={({ field }) => (
          <FormItem>
            <FormLabel className="text-xs">SC (Without Spectacles)</FormLabel>
            <FormControl><Input placeholder={placeholders.vaSc} {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <FormField control={control} name={`visualAcuity${side}_CC`} render={({ field }) => (
          <FormItem>
            <FormLabel className="text-xs">CC (With Spectacles)</FormLabel>
            <FormControl><Input placeholder="e.g., 20/20, PHNI" {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
      </div>

      <FormField control={control} name={`colorTesting${side}`} render={({ field }) => (<FormItem><FormLabel>Color Testing</FormLabel><FormControl><Input placeholder="e.g., 16/16 Ishihara" {...field} /></FormControl><FormMessage /></FormItem>)} />
      <FormField control={control} name={`amslerGrid${side}`} render={({ field }) => (<FormItem><FormLabel>AMSLER Grid</FormLabel><FormControl><Input placeholder={placeholders.amsler} {...field} /></FormControl><FormMessage /></FormItem>)} />
      <h5 className="text-sm font-medium text-foreground/90 pt-2">Pupils ({side})</h5>
      <FormField control={control} name={`pupilSize${side}`} render={({ field }) => (<FormItem><FormLabel className="text-xs">Size (mm)</FormLabel><FormControl><Input placeholder="e.g., 3mm" {...field} /></FormControl><FormMessage /></FormItem>)} />
      <FormField control={control} name={`pupilReactivity${side}`} render={({ field }) => (<FormItem><FormLabel className="text-xs">Reactivity</FormLabel><FormControl><Input placeholder={placeholders.reactivity} {...field} /></FormControl><FormMessage /></FormItem>)} />
      <FormField control={control} name={`pupilRapd${side}`} render={({ field }) => (
        <FormItem>
          <FormLabel className="text-xs">
            <Tooltip delayDuration={100}>
              <TooltipTrigger asChild>
                <span className="cursor-help underline decoration-dotted decoration-primary/50">RAPD</span>
              </TooltipTrigger>
              <TooltipContent side="top" align="start">{rapdTooltipContent}</TooltipContent>
            </Tooltip>
          </FormLabel>
          <FormControl><Input placeholder={placeholders.rapd} {...field} /></FormControl>
          <FormMessage />
        </FormItem>
      )} />
      <FormField control={control} name={`palpation${side}`} render={({ field }) => (<FormItem><FormLabel>Palpation</FormLabel><FormControl><Input placeholder="e.g., Soft, non-tender" {...field} /></FormControl><FormMessage /></FormItem>)} />
      <FormField control={control} name={`extraocularMuscles${side}`} render={({ field }) => (<FormItem><FormLabel>Extraocular Muscles (EOMs)</FormLabel><FormControl><Input placeholder={placeholders.eoms} {...field} /></FormControl><FormMessage /></FormItem>)} />
      <FormField control={control} name={`grossExamination${side}`} render={({ field }) => (<FormItem><FormLabel>Gross Examination</FormLabel><FormControl><Textarea placeholder="e.g., Lids normal, Conjunctiva clear, Cornea transparent" {...field} rows={3} /></FormControl><FormMessage /></FormItem>)} />
    </div>
  );
}

export default function ExamStep() {
  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-x-8 gap-y-6">
        <EyeExam side="OD" />
        <EyeExam side="OS" />
      </div>
    </div>
  );
}
