import { z } from "zod";

import { documentStateSchema } from "@/lib/documents/types";

import { CUSTODIAN_IDS, MISSING_NAMES, ONBOARDING_STATUSES } from "./constants";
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

/** One thing that is missing before the submit, and the step where the advisor can solve it. */
const missingItemSchema = z.object({ step: z.enum(STEP_IDS), name: z.enum(MISSING_NAMES) });

export type MissingItem = z.infer<typeof missingItemSchema>;

/** The last thing that happened after the submit. With no document, it is the submit itself. */
const lastUpdateSchema = z.object({
  at: z.iso.datetime(),
  document: documentStateSchema.pick({ type: true, status: true }).nullable(),
});

export type LastUpdate = z.infer<typeof lastUpdateSchema>;

/** The state of an onboarding, as the API answers it and the browser shows it. */
export const onboardingStateSchema = z.object({
  details: onboardingDetailsSchema,
  /** The step to open when the advisor comes back. */
  currentStep: z.enum(STEP_IDS),
  completeSteps: z.array(z.enum(STEP_IDS)),
  /** Everything that is missing before the submit, in the order of the steps. */
  missing: z.array(missingItemSchema),
  /** The documents the advisor needs, and then the ones they added, with their status. */
  documents: z.array(documentStateSchema),
  savedAt: z.iso.datetime(),
  /** Empty in a draft. */
  submittedAt: z.iso.datetime().nullable(),
  status: z.enum(ONBOARDING_STATUSES),
  /** Empty in a draft. */
  lastUpdate: lastUpdateSchema.nullable(),
});

export type OnboardingState = z.infer<typeof onboardingStateSchema>;
