import { Suspense } from "react";

import { TransitionForm } from "@/components/onboarding/transition-form";
import { StepPage } from "@/components/onboarding/step-page";
import { StepSkeleton } from "@/components/onboarding/step-skeleton";
import { openStep } from "@/lib/onboarding/gate";

/** The Transition step. */
export default function TransitionPage() {
  return (
    <StepPage stepId="transition">
      <Suspense fallback={<StepSkeleton />}>
        <TransitionStep />
      </Suspense>
    </StepPage>
  );
}

async function TransitionStep() {
  return <TransitionForm initialState={await openStep("transition")} />;
}
