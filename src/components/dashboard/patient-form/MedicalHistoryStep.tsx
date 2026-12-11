"use client";

import { useFormContext } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import type { PatientFormValues } from './schema';

export default function MedicalHistoryStep() {
  const { control } = useFormContext<PatientFormValues>();
  return (
    <div className="space-y-6">
      <FormField control={control} name="pastMedicalHistory" render={({ field }) => (<FormItem><FormLabel>Past Medical History</FormLabel><FormControl><Textarea placeholder="e.g., Hypertension, Diabetes, Asthma" {...field} rows={3} /></FormControl><FormMessage /></FormItem>)} />
      <FormField control={control} name="familyMedicalHistory" render={({ field }) => (<FormItem><FormLabel>Family Medical History</FormLabel><FormControl><Textarea placeholder="e.g., Mother with glaucoma, Father with AMD" {...field} rows={2} /></FormControl><FormMessage /></FormItem>)} />
    </div>
  );
}
