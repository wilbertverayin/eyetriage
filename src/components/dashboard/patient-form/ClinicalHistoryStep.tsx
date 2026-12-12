"use client";

import { useFormContext } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { PatientFormValues } from './schema';

export default function ClinicalHistoryStep() {
  const { control } = useFormContext<PatientFormValues>();
  return (
    <div className="space-y-6">
      <FormField
        control={control}
        name="chiefComplaint"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Chief Complaint</FormLabel>
            <FormControl><Input placeholder="e.g., Sudden blurry vision in right eye" {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={control}
        name="historyOfPresentIllness"
        render={({ field }) => (
          <FormItem>
            <FormLabel>History of Present Illness</FormLabel>
            <FormControl><Textarea placeholder="Detailed description of current symptoms, progression, associated factors..." {...field} rows={4} /></FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
