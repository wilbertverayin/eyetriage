"use client";

import React, { useState, useId, useEffect } from 'react';
import { useForm, SubmitHandler, SubmitErrorHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { performEyeAnalysis } from '@/app/dashboard/actions';
import type { AnalyzeEyeImageOutput, AnalyzeEyeImageInput } from '@/ai/flows/analyze-eye-image';
import { useToast } from '@/hooks/use-toast';
import { useIsMobile } from '@/hooks/use-mobile';
import { TooltipProvider } from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import ReadBeforeUse, { hasRecentlyRead, markRead } from "@/components/dashboard/ReadBeforeUse";
import { patientFormSchema, patientFormDefaults, type PatientFormValues } from './patient-form/schema';
import PhotoStep, { type UploadedImage } from './patient-form/PhotoStep';
import DemographicsStep from './patient-form/DemographicsStep';
import ClinicalHistoryStep from './patient-form/ClinicalHistoryStep';
import OcularHistoryStep from './patient-form/OcularHistoryStep';
import MedicalHistoryStep from './patient-form/MedicalHistoryStep';
import SocialHistoryStep from './patient-form/SocialHistoryStep';
import ReviewOfSystemsStep from './patient-form/ReviewOfSystemsStep';
import ExamStep from './patient-form/ExamStep';

interface PatientDataSectionProps {
  onTriageResult: (result: AnalyzeEyeImageOutput | { error: string } | null) => void;
  isProcessing: boolean;
  setIsProcessing: (isProcessing: boolean) => void;
}

interface FormSection {
  id: string;
  title: string;
  description?: string;
  content: React.ReactNode;
}

const PHOTO_SECTION = 'photo';

const SectionHeader: React.FC<{ title: string; description?: string }> = ({ title, description }) => (
  <div className="mb-4 border-b pb-2">
    <h3 className="text-base font-semibold text-foreground">{title}</h3>
    {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
  </div>
);

export default function PatientDataSection({ onTriageResult, isProcessing, setIsProcessing }: PatientDataSectionProps) {
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [primaryImageId, setPrimaryImageId] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [isTabbed, setIsTabbed] = useState(true);
  const [activeSection, setActiveSection] = useState(PHOTO_SECTION);
  const [hasConsent, setHasConsent] = useState(false);
  const [hasRead, setHasRead] = useState(false);
  const [isReadOpen, setIsReadOpen] = useState(false);

  // The notes open on arrival unless "I understand" was clicked in the last hour.
  useEffect(() => {
    const read = hasRecentlyRead();
    setHasRead(read);
    setIsReadOpen(!read);
  }, []);

  const handleUnderstand = () => {
    markRead();
    setHasRead(true);
    setIsReadOpen(false);
  };
  const isMobile = useIsMobile();
  const hasPhoto = uploadedImages.length > 0;
  const canRun = hasPhoto && hasConsent && hasRead;
  const missing = [
    !hasPhoto && 'add an eye photo',
    !hasRead && 'read the notes before use',
    !hasConsent && 'tick the consent box',
  ].filter(Boolean) as string[];
  const missingHint = missing.length
    ? `${missing.length > 1 ? `${missing.slice(0, -1).join(', ')} and ${missing[missing.length - 1]}` : missing[0]} to run the triage.`.replace(/^./, (c) => c.toUpperCase())
    : '';
  const { toast } = useToast();
  const generatedId = useId();

  const form = useForm<PatientFormValues>({
    resolver: zodResolver(patientFormSchema),
    defaultValues: patientFormDefaults,
  });

  const onSubmit: SubmitHandler<PatientFormValues> = async (data) => {
    if (uploadedImages.length === 0 || !primaryImageId) {
      setActiveSection(PHOTO_SECTION);
      setImageError("Please upload at least one eye image and select a primary image for analysis.");
      toast({ title: "Image Required", description: "An eye image is required for triage, and one must be set as primary.", variant: "destructive" });
      return;
    }
    
    const primaryImg = uploadedImages.find(img => img.id === primaryImageId);
    if (!primaryImg) {
       setImageError("Primary image not found. Please select one.");
       toast({ title: "Primary Image Missing", description: "Please select a primary image for analysis.", variant: "destructive" });
       return;
    }

    setImageError(null);
    setIsProcessing(true);
    onTriageResult(null); 

    if (!hasRecentlyRead()) {
      // The hour ran out while the page was open.
      setHasRead(false);
      setIsReadOpen(true);
      return;
    }

    if (!hasConsent) {
      toast({ title: "Consent needed", description: "Confirm the patient agreed to send the photo for AI review.", variant: "destructive" });
      return;
    }

    const analysisInput: AnalyzeEyeImageInput = {
      consent: true,
      photoDataUri: primaryImg.dataUri,
      patientLocation: data.patientLocation,
      sex: data.sex,
      chiefComplaint: data.chiefComplaint,
      historyOfPresentIllness: data.historyOfPresentIllness,
      ocularHistoryGeneral: data.ocularHistoryGeneral,
      priorOcularSurgery: data.priorOcularSurgery,
      wearsSpectacles: data.wearsSpectacles,
      eyeMedicationUsed: data.eyeMedicationUsed,
      ocularTrauma: data.ocularTrauma,
      pastMedicalHistory: data.pastMedicalHistory,
      familyMedicalHistory: data.familyMedicalHistory,
      personalAndSocialHistory: data.personalAndSocialHistory,
      reviewOfSystems: data.reviewOfSystems,
      visualAcuityOD_SC: data.visualAcuityOD_SC,
      visualAcuityOD_CC: data.visualAcuityOD_CC,
      colorTestingOD: data.colorTestingOD,
      amslerGridOD: data.amslerGridOD,
      pupilSizeOD: data.pupilSizeOD,
      pupilReactivityOD: data.pupilReactivityOD,
      pupilRapdOD: data.pupilRapdOD,
      palpationOD: data.palpationOD,
      extraocularMusclesOD: data.extraocularMusclesOD,
      grossExaminationOD: data.grossExaminationOD,
      visualAcuityOS_SC: data.visualAcuityOS_SC,
      visualAcuityOS_CC: data.visualAcuityOS_CC,
      colorTestingOS: data.colorTestingOS,
      amslerGridOS: data.amslerGridOS,
      pupilSizeOS: data.pupilSizeOS,
      pupilReactivityOS: data.pupilReactivityOS,
      pupilRapdOS: data.pupilRapdOS,
      palpationOS: data.palpationOS,
      extraocularMusclesOS: data.extraocularMusclesOS,
      grossExaminationOS: data.grossExaminationOS,
    };

    let result: AnalyzeEyeImageOutput | { error: string };
    try {
      result = await performEyeAnalysis(analysisInput);
    } catch {
      result = { error: 'The server did not respond. Check your connection and try again.' };
    }
    onTriageResult(result);
    setIsProcessing(false);
  };
  
  const onInvalid: SubmitErrorHandler<PatientFormValues> = (errors) => {
    if (errors.age) setActiveSection('demographics');
    else if (errors.chiefComplaint) setActiveSection('history');
  };

  const sections: FormSection[] = [
    { id: PHOTO_SECTION, title: 'Eye photo', content: (
      <PhotoStep
        images={uploadedImages}
        setImages={setUploadedImages}
        primaryImageId={primaryImageId}
        setPrimaryImageId={setPrimaryImageId}
        imageError={imageError}
        setImageError={setImageError}
      />
    ) },
    { id: 'demographics', title: 'Patient demographics', content: <DemographicsStep /> },
    { id: 'history', title: 'Clinical history', content: <ClinicalHistoryStep /> },
    { id: 'ocular', title: 'Ocular history', content: <OcularHistoryStep /> },
    { id: 'medical', title: 'Medical history', content: <MedicalHistoryStep /> },
    { id: 'social', title: 'Personal & social history', content: <SocialHistoryStep /> },
    { id: 'ros', title: 'Review of systems', content: <ReviewOfSystemsStep /> },
    { id: 'exam', title: 'Physical examination', description: 'Record findings for each eye, or note if not tested.', content: <ExamStep /> },
  ];

  return (
    <Card className="w-full min-w-0 rounded-none border-foreground/80 shadow-none classic:overflow-hidden classic:rounded-2xl classic:shadow-lg">
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4 space-y-0 border-b border-foreground/15 px-5 py-4 sm:px-6">
        <div>
          <CardTitle className="text-lg font-semibold">Patient record</CardTitle>
          <CardDescription>All fields are optional except the eye photo.</CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Switch id={`${generatedId}-tabbed`} checked={isTabbed} onCheckedChange={setIsTabbed} />
          <Label htmlFor={`${generatedId}-tabbed`} className="text-sm font-normal">Tabs</Label>
        </div>
      </CardHeader>
      <CardContent className="px-5 pt-6 sm:px-6">
        <TooltipProvider>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit, onInvalid)} className="space-y-6">
              {isTabbed ? (
                <Tabs
                  value={activeSection}
                  onValueChange={setActiveSection}
                  orientation={isMobile ? 'horizontal' : 'vertical'}
                  className="md:grid md:grid-cols-[12rem_minmax(0,1fr)] md:items-start md:gap-6"
                >
                  <TabsList className="-mx-5 flex h-auto w-auto justify-start overflow-x-auto rounded-none px-5 sm:-mx-6 sm:px-6 md:sticky md:top-20 md:mx-0 md:flex-col md:items-stretch md:overflow-visible md:rounded-sm md:px-1">
                    {sections.map(s => (
                      <TabsTrigger
                        key={s.id}
                        value={s.id}
                        className="shrink-0 rounded-sm md:justify-start md:whitespace-normal md:py-2 md:text-left"
                      >
                        {s.title}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                  {sections.map(s => (
                    <TabsContent key={s.id} value={s.id} forceMount className="mt-6 data-[state=inactive]:hidden md:mt-0">
                      {s.description && <p className="mb-4 text-sm text-muted-foreground">{s.description}</p>}
                      {s.content}
                    </TabsContent>
                  ))}
                </Tabs>
              ) : (
                sections.map(s => (
                  <div key={s.id} className="pt-4 first:pt-0">
                    <SectionHeader title={s.title} description={s.description} />
                    {s.content}
                  </div>
                ))
              )}

              <div className="flex items-start gap-3 border border-foreground/15 bg-muted/40 p-3">
                <Checkbox
                  id={`${generatedId}-consent`}
                  checked={hasConsent}
                  onCheckedChange={(checked) => setHasConsent(checked === true)}
                  className="mt-0.5"
                />
                <Label htmlFor={`${generatedId}-consent`} className="text-sm font-normal leading-relaxed">
                  The patient agreed to send this photo to an AI service for review. The photo shows no name or face
                  beyond the eye.
                </Label>
              </div>

              <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                <Button
                  type="submit"
                  size="lg"
                  variant={canRun ? 'go' : 'destructive'}
                  className="w-full disabled:opacity-100 sm:w-auto"
                  disabled={isProcessing || !canRun}
                  aria-describedby={canRun ? undefined : `${generatedId}-needs-photo`}
                >
                  {isProcessing ? "Running triage…" : "Run triage"}
                </Button>
                <Button type="button" size="lg" variant="outline" className="w-full sm:w-auto" onClick={() => setIsReadOpen(true)}>
                  Read before use
                </Button>
                {!canRun && (
                  <p id={`${generatedId}-needs-photo`} className="text-sm text-muted-foreground">
                    {missingHint}
                  </p>
                )}
              </div>
            </form>
          </Form>
        </TooltipProvider>
      </CardContent>
      <ReadBeforeUse open={isReadOpen} onOpenChange={setIsReadOpen} onUnderstand={handleUnderstand} />
    </Card>
  );
}
