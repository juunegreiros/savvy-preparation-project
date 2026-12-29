import { Suspense } from "react";

import { StepPage } from "@/components/onboarding/step-page";
import { openStep } from "@/lib/onboarding/gate";

/** The Documents step. */
export default function DocumentsPage() {
  return (
    <StepPage stepId="documents">
      <Suspense>
        <DocumentsStep />
      </Suspense>
    </StepPage>
  );
}

async function DocumentsStep() {
  await openStep("documents");
  return null;
}
