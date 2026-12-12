import * as z from 'zod';
import type { DefaultValues } from 'react-hook-form';

const yesNo = z.enum(["true", "false"]).optional().transform(val => val === "true");

export const patientFormSchema = z.object({
  patientLocation: z.string().optional(),
  age: z.coerce.number().min(0, "Age must be a positive number").max(120, "Age seems too high").optional().nullable().default(null),
  sex: z.enum(['Male', 'Female']).optional(),

  chiefComplaint: z.string().max(200, "Chief complaint too long (max 200 chars)").optional(),
  historyOfPresentIllness: z.string().optional(),

  ocularHistoryGeneral: z.string().optional(),
  priorOcularSurgery: yesNo,
  wearsSpectacles: yesNo,
  eyeMedicationUsed: yesNo,
  ocularTrauma: yesNo,

  pastMedicalHistory: z.string().optional(),
  familyMedicalHistory: z.string().optional(),
  personalAndSocialHistory: z.string().optional(),
  reviewOfSystems: z.string().optional(),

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

export type PatientFormValues = z.infer<typeof patientFormSchema>;

export const patientFormDefaults: DefaultValues<PatientFormValues> = {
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
};
