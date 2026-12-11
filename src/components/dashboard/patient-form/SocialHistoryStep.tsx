"use client";

import { useFormContext } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import type { PatientFormValues } from './schema';

export default function SocialHistoryStep() {
  const { control } = useFormContext<PatientFormValues>();
  return (
    <div className="space-y-6">
      <FormField control={control} name="personalAndSocialHistory" render={({ field }) => (<FormItem><FormLabel>Personal and Social History</FormLabel><FormControl><Textarea placeholder="e.g., Smoking, alcohol use, occupation, living situation" {...field} rows={2} /></FormControl><FormMessage /></FormItem>)} />
    </div>
  );
}
