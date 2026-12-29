import { Suspense } from "react";

import { StepPage } from "@/components/onboarding/step-page";
import { openStep } from "@/lib/onboarding/gate";

/** The Review step. */
export default function ReviewPage() {
  return (
    <StepPage stepId="review">
      <Suspense>
        <ReviewStep />
      </Suspense>
    </StepPage>
  );
}

async function ReviewStep() {
  await openStep("review");
  return null;
}
