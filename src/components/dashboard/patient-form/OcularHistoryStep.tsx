"use client";

import { useFormContext } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import type { PatientFormValues } from './schema';

const YES_NO_QUESTIONS = [
  { name: 'priorOcularSurgery', label: 'Prior Ocular Surgery?' },
  { name: 'wearsSpectacles', label: 'Wears Spectacles/Contacts?' },
  { name: 'eyeMedicationUsed', label: 'Current Eye Medication?' },
  { name: 'ocularTrauma', label: 'History of Ocular Trauma?' },
] as const;

export default function OcularHistoryStep() {
  const { control } = useFormContext<PatientFormValues>();
  return (
    <div className="space-y-6">
      <FormField
        control={control}
        name="ocularHistoryGeneral"
        render={({ field }) => (
          <FormItem>
            <FormLabel>General Ocular History (Other Conditions, etc.)</FormLabel>
            <FormControl><Textarea placeholder="e.g., Known glaucoma, wears contact lenses" {...field} rows={2} /></FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4">
        {YES_NO_QUESTIONS.map(({ name, label }) => (
          <FormField
            key={name}
            control={control}
            name={name}
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel>{label}</FormLabel>
                <FormControl>
                  <RadioGroup onValueChange={field.onChange} defaultValue={field.value === undefined ? undefined : String(field.value)} className="flex space-x-4">
                    <FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="true" /></FormControl><FormLabel className="font-normal">Yes</FormLabel></FormItem>
                    <FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="false" /></FormControl><FormLabel className="font-normal">No</FormLabel></FormItem>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}
      </div>
    </div>
  );
}
