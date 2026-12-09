"use client";

import React, { useState } from 'react';
import PatientDataSection from '@/components/dashboard/PatientDataSection';
import TriageDisplay from '@/components/dashboard/TriageDisplay';
import type { AnalyzeEyeImageOutput } from '@/ai/flows/analyze-eye-image';

export default function DashboardPage() {
  const [triageResult, setTriageResult] = useState<AnalyzeEyeImageOutput | { error: string } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const showResult = isProcessing || triageResult !== null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-12">
      <div className="max-w-[44rem]">
        <h1 className="font-wide text-3xl font-extrabold uppercase tracking-[0.02em] text-foreground">New triage</h1>
        <p className="mt-2 leading-relaxed text-muted-foreground">
          Fill in what you know, add at least one photo of the eye, then run the triage. Leave out the
          patient&apos;s name and address.
        </p>
      </div>

      <div className={`mt-8 grid gap-8 lg:items-start ${showResult ? 'lg:grid-cols-[minmax(0,1fr)_22rem]' : ''}`}>
        <PatientDataSection
          onTriageResult={setTriageResult}
          isProcessing={isProcessing}
          setIsProcessing={setIsProcessing}
        />
        {showResult && (
          <div className="lg:sticky lg:top-20">
            <TriageDisplay result={triageResult} isProcessing={isProcessing} />
          </div>
        )}
      </div>
    </div>
  );
}
