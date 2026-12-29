import { Suspense } from "react";

import { IdentityForm } from "@/components/onboarding/identity-form";
import { StepPage } from "@/components/onboarding/step-page";
import { StepSkeleton } from "@/components/onboarding/step-skeleton";
import { openStep } from "@/lib/onboarding/gate";

/** The Identity step. */
export default function IdentityPage() {
  return (
    <StepPage stepId="identity">
      <Suspense fallback={<StepSkeleton />}>
        <IdentityStep />
      </Suspense>
    </StepPage>
  );
}

async function IdentityStep() {
  return <IdentityForm initialState={await openStep("identity")} />;
}
