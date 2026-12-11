"use client";

import { useFormContext } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import type { PatientFormValues } from './schema';

export default function ReviewOfSystemsStep() {
  const { control } = useFormContext<PatientFormValues>();
  return (
    <div className="space-y-6">
      <FormField control={control} name="reviewOfSystems" render={({ field }) => (<FormItem><FormLabel>Review of Systems (Briefly, any other relevant symptoms)</FormLabel><FormControl><Textarea placeholder="e.g., Fever, weight loss, joint pain, rashes" {...field} rows={2} /></FormControl><FormMessage /></FormItem>)} />
    </div>
  );
}
