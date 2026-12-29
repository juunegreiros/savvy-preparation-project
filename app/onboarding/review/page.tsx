import { Suspense } from "react";

import { ReviewStep } from "@/components/onboarding/review-step";
import { StepPage } from "@/components/onboarding/step-page";
import { StepSkeleton } from "@/components/onboarding/step-skeleton";
import { openStep } from "@/lib/onboarding/gate";

/** The Review step. */
export default function ReviewPage() {
  return (
    <StepPage stepId="review">
      <Suspense fallback={<StepSkeleton />}>
        <SavedReview />
      </Suspense>
    </StepPage>
  );
}

async function SavedReview() {
  return <ReviewStep initialState={await openStep("review")} />;
}
