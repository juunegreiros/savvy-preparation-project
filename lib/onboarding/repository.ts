import "server-only";

import { DatabaseError } from "pg";
import { and, DrizzleQueryError, eq, inArray, isNull } from "drizzle-orm";

import { getDatabase } from "@/lib/db/client";
import { advisors, documents, onboardings } from "@/lib/db/schema";
import { DETAILS_CHANGED, type FormType } from "@/lib/documents/constants";

import type { StepId } from "./steps";
import type { OnboardingDetails } from "./types";

const UNIQUE_VIOLATION = "23505";

/** The saved data of one advisor and their onboarding. */
export type OnboardingRecord = {
  advisorId: string;
  details: OnboardingDetails;
  currentStep: StepId;
  savedAt: Date;
  submittedAt: Date | null;
};

type SavedData = Pick<OnboardingRecord, "details" | "currentStep">;

type ChangedData = SavedData & {
  /** The forms that show a detail that changed. Their signature is not valid any more. */
  formsToSignAgain: FormType[];
};

/** Reads and writes onboardings. It knows no business rule. */
export type OnboardingRepository = {
  find: (advisorId: string) => Promise<OnboardingRecord | null>;
  create: (data: SavedData) => Promise<OnboardingRecord>;
  /** Saves everything, or nothing: a signed form never stays valid with old details. */
  update: (advisorId: string, data: ChangedData) => Promise<OnboardingRecord>;
};

/** Another advisor already has this email. */
export class EmailUsedError extends Error {}

type AdvisorRow = typeof advisors.$inferSelect;
type OnboardingRow = typeof onboardings.$inferSelect;

function toRecord(advisor: AdvisorRow, onboarding: OnboardingRow): OnboardingRecord {
  return {
    advisorId: advisor.id,
    details: {
      email: advisor.email,
      legalName: advisor.legalName,
      dateOfBirth: advisor.dateOfBirth,
      street: advisor.street,
      city: advisor.city,
      state: advisor.state,
      zipCode: advisor.zipCode,
      crdNumber: advisor.crdNumber,
      hasOutsideActivities: advisor.hasOutsideActivities,
      outsideActivities: advisor.outsideActivities,
      isMoving: onboarding.isMoving,
      previousFirm: onboarding.previousFirm,
      lastDay: onboarding.lastDay,
      custodian: onboarding.custodian,
    },
    currentStep: onboarding.currentStep,
    savedAt: onboarding.savedAt,
    submittedAt: onboarding.submittedAt,
  };
}

function toAdvisorColumns(details: OnboardingDetails) {
  return {
    email: details.email,
    legalName: details.legalName,
    dateOfBirth: details.dateOfBirth,
    street: details.street,
    city: details.city,
    state: details.state,
    zipCode: details.zipCode,
    crdNumber: details.crdNumber,
    hasOutsideActivities: details.hasOutsideActivities,
    outsideActivities: details.outsideActivities,
  } satisfies Partial<OnboardingDetails>;
}

function toOnboardingColumns({ details, currentStep }: SavedData) {
  return {
    isMoving: details.isMoving,
    previousFirm: details.previousFirm,
    lastDay: details.lastDay,
    custodian: details.custodian,
    currentStep,
    savedAt: new Date(),
  };
}

/** Runs a write. The email is the only unique column that a person fills in. */
async function reportUsedEmail<Result>(write: () => Promise<Result>): Promise<Result> {
  try {
    return await write();
  } catch (error) {
    const cause = error instanceof DrizzleQueryError ? error.cause : error;
    if (cause instanceof DatabaseError && cause.code === UNIQUE_VIOLATION) {
      throw new EmailUsedError();
    }
    throw error;
  }
}

/** The onboardings in the database. */
export const onboardingRepository: OnboardingRepository = {
  async find(advisorId) {
    const [row] = await getDatabase()
      .select()
      .from(advisors)
      .innerJoin(onboardings, eq(onboardings.advisorId, advisors.id))
      .where(eq(advisors.id, advisorId))
      .limit(1);
    return row ? toRecord(row.advisors, row.onboardings) : null;
  },

  create: (data) =>
    reportUsedEmail(() =>
      getDatabase().transaction(async (transaction) => {
        const [advisor] = await transaction
          .insert(advisors)
          .values(toAdvisorColumns(data.details))
          .returning();
        const [onboarding] = await transaction
          .insert(onboardings)
          .values({ advisorId: advisor.id, ...toOnboardingColumns(data) })
          .returning();
        return toRecord(advisor, onboarding);
      }),
    ),

  update: (advisorId, data) =>
    reportUsedEmail(() =>
      getDatabase().transaction(async (transaction) => {
        const [advisor] = await transaction
          .update(advisors)
          .set(toAdvisorColumns(data.details))
          .where(eq(advisors.id, advisorId))
          .returning();
        const [onboarding] = await transaction
          .update(onboardings)
          .set(toOnboardingColumns(data))
          .where(eq(onboardings.advisorId, advisorId))
          .returning();
        await transaction
          .update(documents)
          .set({ issueCode: DETAILS_CHANGED, statusChangedAt: new Date() })
          .where(
            and(
              eq(documents.advisorId, advisorId),
              eq(documents.status, "signed"),
              inArray(documents.type, data.formsToSignAgain),
              isNull(documents.issueCode),
            ),
          );
        return toRecord(advisor, onboarding);
      }),
    ),
};
