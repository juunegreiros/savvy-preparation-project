"use client";

import type { ReactNode } from "react";
import { z } from "zod";

import { StepForm } from "@/components/onboarding/step-form";
import { useStepForm } from "@/components/onboarding/use-step-form";
import {
  DOCUMENTS,
  DOCUMENTS_STEP,
  FORM_TYPES,
  UPLOAD_TYPES,
  type DocumentType,
} from "@/lib/documents/constants";
import type { DocumentState } from "@/lib/documents/types";
import type { OnboardingState } from "@/lib/onboarding/types";

import { DocumentCard } from "./document-card";
import { UploadCard } from "./upload-card";

/** This step has no fields: each document is saved by itself. Its buttons only save where the advisor stopped. */
const NO_FIELDS = {
  schema: z.object({}),
  toValues: () => ({}),
  toDetails: () => ({}),
};

function selectByType(documents: DocumentState[], types: readonly DocumentType[]): DocumentState[] {
  return documents.filter((document) => types.includes(document.type));
}

/** The Documents step: the files to upload, the forms to sign, and the buttons of a step. */
export function DocumentsStep({ initialState }: { initialState: OnboardingState | null }) {
  const { control } = useStepForm({ stepId: "documents", initialState, ...NO_FIELDS });
  const documents = control.state?.documents ?? [];

  return (
    <>
      <p className="text-body text-sm">{DOCUMENTS_STEP.uploadRule}</p>
      <DocumentSection title={DOCUMENTS_STEP.uploadTitle} columns="lg:grid-cols-3">
        {selectByType(documents, UPLOAD_TYPES).map((document) => (
          <UploadCard key={document.type} document={document} />
        ))}
      </DocumentSection>
      <DocumentSection title={DOCUMENTS_STEP.signTitle} columns="lg:grid-cols-2">
        {selectByType(documents, FORM_TYPES).map((document) => (
          <DocumentCard
            key={document.type}
            document={document}
            description={DOCUMENTS[document.type].description}
          />
        ))}
      </DocumentSection>
      <StepForm control={control} />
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
