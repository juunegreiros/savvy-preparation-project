import { Suspense } from "react";

import { DocumentsStep } from "@/components/documents/documents-step";
import { StepPage } from "@/components/onboarding/step-page";
import { StepSkeleton } from "@/components/onboarding/step-skeleton";
import { openStep } from "@/lib/onboarding/gate";

/** The Documents step. */
export default function DocumentsPage() {
  return (
    <StepPage stepId="documents">
      <Suspense fallback={<StepSkeleton />}>
        <SavedDocuments />
      </Suspense>
    </StepPage>
  );
}

async function SavedDocuments() {
  return <DocumentsStep initialState={await openStep("documents")} />;
}
