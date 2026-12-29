import { z } from "zod";

import { documentStateSchema } from "@/lib/documents/types";

import { CUSTODIAN_IDS } from "./constants";
import { STEP_IDS } from "./steps";

/** The details of the advisor. In a draft, every detail except the email can be empty. */
export const onboardingDetailsSchema = z.object({
  email: z.string(),
  legalName: z.string().nullable(),
  dateOfBirth: z.string().nullable(),
  street: z.string().nullable(),
  city: z.string().nullable(),
  state: z.string().nullable(),
  zipCode: z.string().nullable(),
  crdNumber: z.string().nullable(),
  /** Empty until the advisor answers. */
  hasOutsideActivities: z.boolean().nullable(),
  outsideActivities: z.string().nullable(),
  /** Empty until the advisor answers. */
  isMoving: z.boolean().nullable(),
  previousFirm: z.string().nullable(),
  lastDay: z.string().nullable(),
  custodian: z.enum(CUSTODIAN_IDS).nullable(),
});

export type OnboardingDetails = z.infer<typeof onboardingDetailsSchema>;

/** The state of an onboarding, as the API answers it and the browser shows it. */
export const onboardingStateSchema = z.object({
  details: onboardingDetailsSchema,
  /** The step to open when the advisor comes back. */
  currentStep: z.enum(STEP_IDS),
  completeSteps: z.array(z.enum(STEP_IDS)),
  /** The documents the advisor needs, with their status. */
  documents: z.array(documentStateSchema),
  savedAt: z.iso.datetime(),
  /** Empty in a draft. */
  submittedAt: z.iso.datetime().nullable(),
});

export type OnboardingState = z.infer<typeof onboardingStateSchema>;
