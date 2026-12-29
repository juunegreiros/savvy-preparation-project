"use client";

import { useState, type ReactNode } from "react";
import { z } from "zod";

import { StepForm } from "@/components/onboarding/step-form";
import { useStepForm } from "@/components/onboarding/use-step-form";
import {
  DOCUMENTS_STEP,
  FORM_TYPES,
  UPLOAD_TYPES,
  type DocumentType,
  type FormType,
} from "@/lib/documents/constants";
import { describeDocument } from "@/lib/documents/descriptions";
import type { DocumentState } from "@/lib/documents/types";
import type { OnboardingState } from "@/lib/onboarding/types";

import { FormCard } from "./form-card";
import { SignDrawer } from "./sign-drawer";
import { UploadCard } from "./upload-card";

/** This step has no fields: each document is saved by itself. Its buttons only save where the advisor stopped. */
const NO_FIELDS = {
  schema: z.object({}),
  toValues: () => ({}),
  toDetails: () => ({}),
};

/** Returns the documents of these types, with their exact type. */
function selectByType<Type extends DocumentType>(
  documents: DocumentState[],
  types: readonly Type[],
) {
  return types.flatMap((type) => {
    const document = documents.find((candidate) => candidate.type === type);
    return document ? [{ type, document }] : [];
  });
}

/** The Documents step: the files to upload, the forms to sign, and the buttons of a step. */
export function DocumentsStep({ initialState }: { initialState: OnboardingState | null }) {
  const { control } = useStepForm({ stepId: "documents", initialState, ...NO_FIELDS });
  const [openForm, setOpenForm] = useState<FormType | null>(null);
  // Without an onboarding, the server opens another page.
  if (!control.state) return null;
  const { documents, details } = control.state;

  return (
    <>
      <p className="text-body text-sm">{DOCUMENTS_STEP.uploadRule}</p>
      <DocumentSection title={DOCUMENTS_STEP.uploadTitle} columns="lg:grid-cols-3">
        {selectByType(documents, UPLOAD_TYPES).map(({ type, document }) => (
          <UploadCard
            key={type}
            document={document}
            description={describeDocument(type, details)}
          />
        ))}
      </DocumentSection>
      <DocumentSection title={DOCUMENTS_STEP.signTitle} columns="lg:grid-cols-2">
        {selectByType(documents, FORM_TYPES).map(({ type, document }) => (
          <FormCard
            key={type}
            document={document}
            description={describeDocument(type, details)}
            onRead={() => setOpenForm(type)}
          />
        ))}
      </DocumentSection>
      <StepForm control={control} />
      {openForm && <SignDrawer type={openForm} onClose={() => setOpenForm(null)} />}
    </>
  );
}

type DocumentSectionProps = {
  title: string;
  /** The class with the number of columns on a computer. A phone has one column. */
  columns: string;
  children: ReactNode;
};

function DocumentSection({ title, columns, children }: DocumentSectionProps) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="heading-section">{title}</h2>
      <ul className={`grid gap-4 ${columns}`}>{children}</ul>
    </section>
  );
}
