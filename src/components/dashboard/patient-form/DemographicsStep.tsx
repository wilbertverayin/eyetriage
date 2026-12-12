"use client";

import { useFormContext } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import type { PatientFormValues } from './schema';

export default function DemographicsStep() {
  const { control } = useFormContext<PatientFormValues>();
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <FormField
          control={control}
          name="age"
          render={({ field }) => (
            <FormItem className="md:col-span-1">
              <FormLabel>Age</FormLabel>
              <FormControl>
                <Input type="number" placeholder="e.g., 35" {...field}
                onChange={e => field.onChange(e.target.value === '' ? null : parseInt(e.target.value, 10))}
                value={field.value === null || field.value === undefined || isNaN(field.value) ? '' : String(field.value)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="sex"
          render={({ field }) => (
            <FormItem className="md:col-span-2">
              <FormLabel>Sex</FormLabel>
              <FormControl>
                <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-wrap gap-x-4 gap-y-2 pt-2">
                  {(['Male', 'Female'] as const).map(option => (
                    <FormItem key={option} className="flex items-center space-x-2 space-y-0">
                      <FormControl><RadioGroupItem value={option} /></FormControl>
                      <FormLabel className="font-normal">{option}</FormLabel>
                    </FormItem>
                  ))}
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
      <FormField
        control={control}
        name="patientLocation"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Location (Town/City, Province)</FormLabel>
            <FormControl><Textarea placeholder="e.g., Quezon City, Metro Manila. Do not enter a street address." {...field} rows={2} /></FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
