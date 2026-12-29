// The tables of the app. After a change here, run `npm run db:push`. It changes the local database and keeps the data.
// drizzle-kit reads this file without Next.js, so its imports use a relative path, not "@/".
import {
  boolean,
  customType,
  date,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { CUSTODIAN_IDS } from "../onboarding/constants";
import { STEP_IDS } from "../onboarding/steps";

const bytea = customType<{ data: Buffer }>({ dataType: () => "bytea" });

const timestampWithZone = (name: string) => timestamp(name, { withTimezone: true });

export const onboardingStep = pgEnum("onboarding_step", STEP_IDS);

export const custodian = pgEnum("custodian", CUSTODIAN_IDS);

export const documentType = pgEnum("document_type", [
  "photo_id",
  "outside_activities_form",
  "form_u4",
  "previous_firm_agreement",
  "custodian_package",
]);

export const documentStatus = pgEnum("document_status", [
  "uploaded",
  "checking",
  "needs_fix",
  "verified",
  "signed",
]);

export const issueCode = pgEnum("issue_code", [
  "expired",
  "incomplete",
  "unreadable",
  "unsigned",
  "mismatch",
  "details_changed",
]);

/** The people who join. In a draft, every detail except the email can be empty. */
export const advisors = pgTable("advisors", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  legalName: text("legal_name"),
  dateOfBirth: date("date_of_birth"),
  street: text("street"),
  city: text("city"),
  state: text("state"),
  zipCode: text("zip_code"),
  crdNumber: text("crd_number"),
  hasOutsideActivities: boolean("has_outside_activities"),
  outsideActivities: text("outside_activities"),
  createdAt: timestampWithZone("created_at").notNull().defaultNow(),
});

/** One time an advisor joins. The app creates only the first one. */
export const onboardings = pgTable(
  "onboardings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    advisorId: uuid("advisor_id")
      .notNull()
      .references(() => advisors.id),
    isMoving: boolean("is_moving"),
    previousFirm: text("previous_firm"),
    lastDay: date("last_day"),
    custodian: custodian("custodian"),
    /** The step to open when the advisor comes back. */
    currentStep: onboardingStep("current_step").notNull(),
    savedAt: timestampWithZone("saved_at").notNull(),
    /** Empty in a draft. */
    submittedAt: timestampWithZone("submitted_at"),
  },
  (table) => [index().on(table.advisorId)],
);

/** Every file and signed form. The newest row of a type is the current one. The older rows never change. */
export const documents = pgTable(
  "documents",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    advisorId: uuid("advisor_id")
      .notNull()
      .references(() => advisors.id),
    type: documentType("type").notNull(),
    status: documentStatus("status").notNull(),
    file: bytea("file").notNull(),
    fileName: text("file_name").notNull(),
    issueCode: issueCode("issue_code"),
    signedName: text("signed_name"),
    createdAt: timestampWithZone("created_at").notNull().defaultNow(),
    statusChangedAt: timestampWithZone("status_changed_at").notNull().defaultNow(),
  },
  (table) => [index().on(table.advisorId, table.type)],
);
