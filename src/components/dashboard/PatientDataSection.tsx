
"use client";

import React, { useState, useRef, useId, useEffect } from 'react';
import { useForm, SubmitHandler, SubmitErrorHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { UploadCloud, AlertCircle, Trash2, Star } from 'lucide-react';
import Image from 'next/image';
import { performEyeAnalysis } from '@/app/dashboard/actions';
import type { AnalyzeEyeImageOutput, AnalyzeEyeImageInput } from '@/ai/flows/analyze-eye-image';
import { useToast } from '@/hooks/use-toast';
import { useIsMobile } from '@/hooks/use-mobile';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import ReadBeforeUse, { hasRecentlyRead, markRead } from "@/components/dashboard/ReadBeforeUse";

const patientFormSchema = z.object({
  // Demographics
  patientLocation: z.string().optional(),
  age: z.coerce.number().min(0, "Age must be a positive number").max(120, "Age seems too high").optional().nullable().default(null),
  sex: z.enum(['Male', 'Female']).optional(),

  // Core Complaint & History
  chiefComplaint: z.string().max(200, "Chief complaint too long (max 200 chars)").optional(),
  historyOfPresentIllness: z.string().optional(),

  // Ocular History
  ocularHistoryGeneral: z.string().optional(),
  priorOcularSurgery: z.enum(["true", "false"]).optional().transform(val => val === "true"),
  wearsSpectacles: z.enum(["true", "false"]).optional().transform(val => val === "true"),
  eyeMedicationUsed: z.enum(["true", "false"]).optional().transform(val => val === "true"),
  ocularTrauma: z.enum(["true", "false"]).optional().transform(val => val === "true"),
  
  // Medical History
  pastMedicalHistory: z.string().optional(),
  familyMedicalHistory: z.string().optional(),
  personalAndSocialHistory: z.string().optional(),
  reviewOfSystems: z.string().optional(),

  // Physical Examination Findings
  // Right Eye (OD)
  visualAcuityOD_SC: z.string().optional(),
  visualAcuityOD_CC: z.string().optional(),
  colorTestingOD: z.string().optional(),
  amslerGridOD: z.string().optional(),
  pupilSizeOD: z.string().optional(),
  pupilReactivityOD: z.string().optional(),
  pupilRapdOD: z.string().optional(),
  palpationOD: z.string().optional(),
  extraocularMusclesOD: z.string().optional(),
  grossExaminationOD: z.string().optional(),
  
  // Left Eye (OS)
  visualAcuityOS_SC: z.string().optional(),
  visualAcuityOS_CC: z.string().optional(),
  colorTestingOS: z.string().optional(),
  amslerGridOS: z.string().optional(),
  pupilSizeOS: z.string().optional(),
  pupilReactivityOS: z.string().optional(),
  pupilRapdOS: z.string().optional(),
  palpationOS: z.string().optional(),
  extraocularMusclesOS: z.string().optional(),
  grossExaminationOS: z.string().optional(),
});

type PatientFormValues = z.infer<typeof patientFormSchema>;

interface PatientDataSectionProps {
  onTriageResult: (result: AnalyzeEyeImageOutput | { error: string } | null) => void;
  isProcessing: boolean;
  setIsProcessing: (isProcessing: boolean) => void;
}

interface UploadedImage {
  id: string;
  preview: string;
  dataUri: string;
  file: File;
}

const MAX_IMAGES = 3;
const MAX_FILE_BYTES = 20 * 1024 * 1024;
const MAX_PHOTO_EDGE = 1600;

// The photo travels as base64 in the server action body, and Vercel rejects bodies over 4.5 MB.
async function toCompressedDataUri(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_PHOTO_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is not available.');
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.85);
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
  const [isDraggingOver, setIsDraggingOver] = useState(false);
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
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const generatedId = useId();

  const form = useForm<PatientFormValues>({
    resolver: zodResolver(patientFormSchema),
    defaultValues: { 
      patientLocation: "",
      age: null,
      sex: undefined, 
      chiefComplaint: "",
      historyOfPresentIllness: "",
      ocularHistoryGeneral: "",
      priorOcularSurgery: undefined,
      wearsSpectacles: undefined,
      eyeMedicationUsed: undefined,
      ocularTrauma: undefined,
      pastMedicalHistory: "",
      familyMedicalHistory: "",
      personalAndSocialHistory: "",
      reviewOfSystems: "",
      visualAcuityOD_SC: "",
      visualAcuityOD_CC: "",
      colorTestingOD: "",
      amslerGridOD: "",
      pupilSizeOD: "",
      pupilReactivityOD: "",
      pupilRapdOD: "",
      palpationOD: "",
      extraocularMusclesOD: "",
      grossExaminationOD: "",
      visualAcuityOS_SC: "",
      visualAcuityOS_CC: "",
      colorTestingOS: "",
      amslerGridOS: "",
      pupilSizeOS: "",
      pupilReactivityOS: "",
      pupilRapdOS: "",
      palpationOS: "",
      extraocularMusclesOS: "",
      grossExaminationOS: "",
    },
  });

  const processFiles = (files: FileList | null) => {
    if (!files) return;
    setImageError(null);

    let currentImageCount = uploadedImages.length;
    const newImages: UploadedImage[] = [];
    const filesToProcess = Array.from(files);

    for (const file of filesToProcess) {
      if (currentImageCount >= MAX_IMAGES) {
        toast({ title: "Image Limit Reached", description: `You can upload a maximum of ${MAX_IMAGES} images.`, variant: "default" });
        break;
      }
      if (!file.type.startsWith('image/')) {
        setImageError(`File "${file.name}" is not a valid image type. Please upload JPEG, PNG, GIF, or WEBP.`);
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
         setImageError(`File "${file.name}" is too large. Maximum size is 20MB.`);
         continue;
      }

      toCompressedDataUri(file).then((dataUri) => {
        const newImage: UploadedImage = {
          id: `${file.name}-${file.lastModified}-${Math.random().toString(36).substring(2,9)}`,
          preview: dataUri,
          dataUri,
          file: file,
        };

        setUploadedImages(prev => {
          const updated = [...prev, newImage].slice(0, MAX_IMAGES);
          if (updated.length > 0 && !primaryImageId) {
             setPrimaryImageId(updated[0].id);
          } else if (primaryImageId && !updated.find(img => img.id === primaryImageId) && updated.length > 0) {
             setPrimaryImageId(updated[0].id);
          } else if (updated.length === 0) {
             setPrimaryImageId(null);
          }
          return updated;
        });
      }).catch(() => {
        setImageError(`Could not read "${file.name}". Try a JPEG or PNG photo.`);
      });
      currentImageCount++;
    }
  };

  const handleImageInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(event.target.files);
    if (event.target) event.target.value = ''; 
  };

  const handleRemoveImage = (idToRemove: string) => {
    setUploadedImages(prevImages => {
      const newImages = prevImages.filter(image => image.id !== idToRemove);
      if (primaryImageId === idToRemove) {
        setPrimaryImageId(newImages.length > 0 ? newImages[0].id : null);
      }
      if (newImages.length < MAX_IMAGES) setImageError(null); 
      return newImages;
    });
  };

  const handleSetPrimaryImage = (idToSet: string) => {
    setPrimaryImageId(idToSet);
  };

  const handleDragEnter = (event: React.DragEvent<HTMLLabelElement>) => { event.preventDefault(); event.stopPropagation(); setIsDraggingOver(true); };
  const handleDragLeave = (event: React.DragEvent<HTMLLabelElement>) => { event.preventDefault(); event.stopPropagation(); setIsDraggingOver(false); };
  const handleDragOver = (event: React.DragEvent<HTMLLabelElement>) => { event.preventDefault(); event.stopPropagation(); };
  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault(); event.stopPropagation(); setIsDraggingOver(false);
    processFiles(event.dataTransfer.files);
     if (fileInputRef.current) { 
        try {
           fileInputRef.current.value = ""; 
        } catch (e) { console.warn("Could not clear file input on drop: ", e); }
    }
  };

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


  const sections: FormSection[] = [
    { id: PHOTO_SECTION, title: 'Eye photo', content: (
      <div className="space-y-6">
              <FormItem>
                <FormLabel>Upload Eye Image(s) (At least 1 required, up to {MAX_IMAGES})</FormLabel>
                <FormControl>
                  <div className="flex items-center justify-center w-full">
                      <label 
                        htmlFor="dropzone-file" 
                        className={`flex flex-col items-center justify-center w-full h-48 border border-dashed rounded-md cursor-pointer transition-colors duration-150
                                    ${isDraggingOver ? 'border-primary bg-accent' : 'border-input bg-muted/60 hover:bg-muted'}
                                    ${uploadedImages.length >= MAX_IMAGES ? 'opacity-50 cursor-not-allowed' : ''}`}
                        onDragEnter={uploadedImages.length < MAX_IMAGES ? handleDragEnter : undefined} 
                        onDragLeave={uploadedImages.length < MAX_IMAGES ? handleDragLeave : undefined} 
                        onDragOver={uploadedImages.length < MAX_IMAGES ? handleDragOver : undefined} 
                        onDrop={uploadedImages.length < MAX_IMAGES ? handleDrop : undefined}
                      >
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                              <UploadCloud className="w-7 h-7 mb-3 text-muted-foreground" aria-hidden="true" />
                              <p className="mb-2 text-sm text-muted-foreground">
                                {uploadedImages.length >= MAX_IMAGES 
                                  ? `Maximum ${MAX_IMAGES} images uploaded`
                                  : <><span className="font-semibold">Click to upload</span> or drag and drop</>
                                }
                              </p>
                              <p className="text-xs text-muted-foreground">JPEG, PNG, GIF, WEBP (MAX. 20MB each)</p>
                              <p className="text-xs text-muted-foreground">Uploaded: {uploadedImages.length}/{MAX_IMAGES}</p>
                          </div>
                          <Input id="dropzone-file" type="file" className="hidden" accept="image/*" multiple onChange={handleImageInputChange} ref={fileInputRef} disabled={uploadedImages.length >= MAX_IMAGES} />
                      </label>
                  </div>
                </FormControl>
                <FormDescription>Capture clear photos of the anterior eye. Ensure good lighting. Select one image as primary for AI analysis.</FormDescription>
                {imageError && <FormMessage className="text-destructive flex items-center gap-1"><AlertCircle size={16}/> {imageError}</FormMessage>}
              </FormItem>

              {uploadedImages.length > 0 && (
                <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {uploadedImages.map((image) => {
                    const isPrimary = primaryImageId === image.id;
                    return (
                      <li key={image.id} className={`relative border ${isPrimary ? 'border-foreground/80' : 'border-foreground/15'}`}>
                        <Image src={image.preview} alt={`Eye photo ${image.file.name}`} width={240} height={240} className="aspect-square w-full bg-muted object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(image.id)}
                          aria-label={`Remove ${image.file.name}`}
                          className="absolute right-1.5 top-1.5 inline-flex h-9 w-9 items-center justify-center rounded-sm border border-foreground/15 bg-background/90 text-destructive transition-colors duration-150 hover:bg-background"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <div className="flex h-10 items-center border-t border-foreground/15 px-2">
                          {isPrimary ? (
                            <span className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium">
                              <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" /> Primary
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSetPrimaryImage(image.id)}
                              className="h-10 whitespace-nowrap text-xs font-medium underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
                            >
                              Set as primary
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
      </div>
    ) },
    { id: 'demographics', title: 'Patient demographics', content: (
      <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                <FormField
                  control={form.control}
                  name="age"
                  render={({ field }) => (
                    <FormItem className="md:col-span-1">
                      <FormLabel>Age</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 35" {...field} 
                        onChange={e => field.onChange(e.target.value === '' ? null : parseInt(e.target.value, 10))}
                        value={field.value === null || field.value === undefined || isNaN(field.value as number) ? '' : String(field.value)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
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
                control={form.control}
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
    ) },
    { id: 'history', title: 'Clinical history', content: (
      <div className="space-y-6">
              <FormField
                control={form.control}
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
                control={form.control}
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
    ) },
    { id: 'ocular', title: 'Ocular history', content: (
      <div className="space-y-6">
              <FormField
                control={form.control}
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
                <FormField
                  control={form.control}
                  name="priorOcularSurgery"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel>Prior Ocular Surgery?</FormLabel>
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
                <FormField
                  control={form.control}
                  name="wearsSpectacles"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel>Wears Spectacles/Contacts?</FormLabel>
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
                <FormField
                  control={form.control}
                  name="eyeMedicationUsed"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel>Current Eye Medication?</FormLabel>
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
                <FormField
                  control={form.control}
                  name="ocularTrauma"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel>History of Ocular Trauma?</FormLabel>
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
              </div>
      </div>
    ) },
    { id: 'medical', title: 'Medical history', content: (
      <div className="space-y-6">
              <FormField control={form.control} name="pastMedicalHistory" render={({ field }) => (<FormItem><FormLabel>Past Medical History</FormLabel><FormControl><Textarea placeholder="e.g., Hypertension, Diabetes, Asthma" {...field} rows={3} /></FormControl><FormMessage /></FormItem>)} />
              <FormField control={form.control} name="familyMedicalHistory" render={({ field }) => (<FormItem><FormLabel>Family Medical History</FormLabel><FormControl><Textarea placeholder="e.g., Mother with glaucoma, Father with AMD" {...field} rows={2} /></FormControl><FormMessage /></FormItem>)} />
      </div>
    ) },
    { id: 'social', title: 'Personal & social history', content: (
      <div className="space-y-6">
              <FormField control={form.control} name="personalAndSocialHistory" render={({ field }) => (<FormItem><FormLabel>Personal and Social History</FormLabel><FormControl><Textarea placeholder="e.g., Smoking, alcohol use, occupation, living situation" {...field} rows={2} /></FormControl><FormMessage /></FormItem>)} />
      </div>
    ) },
    { id: 'ros', title: 'Review of systems', content: (
      <div className="space-y-6">
              <FormField control={form.control} name="reviewOfSystems" render={({ field }) => (<FormItem><FormLabel>Review of Systems (Briefly, any other relevant symptoms)</FormLabel><FormControl><Textarea placeholder="e.g., Fever, weight loss, joint pain, rashes" {...field} rows={2} /></FormControl><FormMessage /></FormItem>)} />
      </div>
    ) },
    { id: 'exam', title: 'Physical examination', description: 'Record findings for each eye, or note if not tested.', content: (
      <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-x-8 gap-y-6">
                <div className="space-y-4 p-4 border rounded-md bg-muted/20">
                  <h4 className="text-md font-semibold text-foreground mb-3 border-b pb-2">Right Eye (OD)</h4>
                  
                  <div className="space-y-1">
                     <h5 className="text-sm font-medium text-foreground/90">
                       <Tooltip delayDuration={100}>
                         <TooltipTrigger asChild>
                           <span className="cursor-help underline decoration-dotted decoration-primary/50">Visual Acuity</span>
                         </TooltipTrigger>
                         <TooltipContent side="top" align="start">{visualAcuityTooltipContent}</TooltipContent>
                       </Tooltip>
                     </h5>
                     <FormField control={form.control} name="visualAcuityOD_SC" render={({ field }) => (
                       <FormItem>
                         <FormLabel className="text-xs">SC (Without Spectacles)</FormLabel>
                         <FormControl><Input placeholder="e.g., 20/20, CF 2ft" {...field} /></FormControl>
                         <FormMessage />
                       </FormItem>
                     )} />
                     <FormField control={form.control} name="visualAcuityOD_CC" render={({ field }) => (
                       <FormItem>
                         <FormLabel className="text-xs">CC (With Spectacles)</FormLabel>
                         <FormControl><Input placeholder="e.g., 20/20, PHNI" {...field} /></FormControl>
                         <FormMessage />
                       </FormItem>
                     )} />
                  </div>

                  <FormField control={form.control} name="colorTestingOD" render={({ field }) => (<FormItem><FormLabel>Color Testing</FormLabel><FormControl><Input placeholder="e.g., 16/16 Ishihara" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="amslerGridOD" render={({ field }) => (<FormItem><FormLabel>AMSLER Grid</FormLabel><FormControl><Input placeholder="e.g., Normal, metamorphopsia" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <h5 className="text-sm font-medium text-foreground/90 pt-2">Pupils (OD)</h5>
                  <FormField control={form.control} name="pupilSizeOD" render={({ field }) => (<FormItem><FormLabel className="text-xs">Size (mm)</FormLabel><FormControl><Input placeholder="e.g., 3mm" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="pupilReactivityOD" render={({ field }) => (<FormItem><FormLabel className="text-xs">Reactivity</FormLabel><FormControl><Input placeholder="e.g., Brisk, Sluggish" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="pupilRapdOD" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs">
                        <Tooltip delayDuration={100}>
                          <TooltipTrigger asChild>
                            <span className="cursor-help underline decoration-dotted decoration-primary/50">RAPD</span>
                          </TooltipTrigger>
                          <TooltipContent side="top" align="start">{rapdTooltipContent}</TooltipContent>
                        </Tooltip>
                      </FormLabel>
                      <FormControl><Input placeholder="e.g., Present, Absent" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="palpationOD" render={({ field }) => (<FormItem><FormLabel>Palpation</FormLabel><FormControl><Input placeholder="e.g., Soft, non-tender" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="extraocularMusclesOD" render={({ field }) => (<FormItem><FormLabel>Extraocular Muscles (EOMs)</FormLabel><FormControl><Input placeholder="e.g., Full, no restrictions" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="grossExaminationOD" render={({ field }) => (<FormItem><FormLabel>Gross Examination</FormLabel><FormControl><Textarea placeholder="e.g., Lids normal, Conjunctiva clear, Cornea transparent" {...field} rows={3} /></FormControl><FormMessage /></FormItem>)} />
                </div>

                <div className="space-y-4 p-4 border rounded-md bg-muted/20">
                  <h4 className="text-md font-semibold text-foreground mb-3 border-b pb-2">Left Eye (OS)</h4>
                   <div className="space-y-1">
                     <h5 className="text-sm font-medium text-foreground/90">
                       <Tooltip delayDuration={100}>
                         <TooltipTrigger asChild>
                           <span className="cursor-help underline decoration-dotted decoration-primary/50">Visual Acuity</span>
                         </TooltipTrigger>
                         <TooltipContent side="top" align="start">{visualAcuityTooltipContent}</TooltipContent>
                       </Tooltip>
                     </h5>
                     <FormField control={form.control} name="visualAcuityOS_SC" render={({ field }) => (
                       <FormItem>
                         <FormLabel className="text-xs">SC (Without Spectacles)</FormLabel>
                         <FormControl><Input placeholder="e.g., 20/20, HM" {...field} /></FormControl>
                         <FormMessage />
                       </FormItem>
                     )} />
                     <FormField control={form.control} name="visualAcuityOS_CC" render={({ field }) => (
                       <FormItem>
                         <FormLabel className="text-xs">CC (With Spectacles)</FormLabel>
                         <FormControl><Input placeholder="e.g., 20/20, PHNI" {...field} /></FormControl>
                         <FormMessage />
                       </FormItem>
                     )} />
                   </div>
                  <FormField control={form.control} name="colorTestingOS" render={({ field }) => (<FormItem><FormLabel>Color Testing</FormLabel><FormControl><Input placeholder="e.g., 16/16 Ishihara" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="amslerGridOS" render={({ field }) => (<FormItem><FormLabel>AMSLER Grid</FormLabel><FormControl><Input placeholder="e.g., Normal" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <h5 className="text-sm font-medium text-foreground/90 pt-2">Pupils (OS)</h5>
                  <FormField control={form.control} name="pupilSizeOS" render={({ field }) => (<FormItem><FormLabel className="text-xs">Size (mm)</FormLabel><FormControl><Input placeholder="e.g., 3mm" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="pupilReactivityOS" render={({ field }) => (<FormItem><FormLabel className="text-xs">Reactivity</FormLabel><FormControl><Input placeholder="e.g., Brisk" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="pupilRapdOS" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs">
                        <Tooltip delayDuration={100}>
                          <TooltipTrigger asChild>
                            <span className="cursor-help underline decoration-dotted decoration-primary/50">RAPD</span>
                          </TooltipTrigger>
                          <TooltipContent side="top" align="start">{rapdTooltipContent}</TooltipContent>
                        </Tooltip>
                      </FormLabel>
                      <FormControl><Input placeholder="e.g., Absent, Present" {...field} /></FormControl><FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="palpationOS" render={({ field }) => (<FormItem><FormLabel>Palpation</FormLabel><FormControl><Input placeholder="e.g., Soft, non-tender" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="extraocularMusclesOS" render={({ field }) => (<FormItem><FormLabel>Extraocular Muscles (EOMs)</FormLabel><FormControl><Input placeholder="e.g., Full" {...field} /></FormControl><FormMessage /></FormItem>)} />
                  <FormField control={form.control} name="grossExaminationOS" render={({ field }) => (<FormItem><FormLabel>Gross Examination</FormLabel><FormControl><Textarea placeholder="e.g., Lids normal, Conjunctiva clear, Cornea transparent" {...field} rows={3} /></FormControl><FormMessage /></FormItem>)} />
                </div>
              </div>
      </div>
    ) },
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
