import { Suspense } from "react";

import { RegistrationForm } from "@/components/onboarding/registration-form";
import { StepPage } from "@/components/onboarding/step-page";
import { StepSkeleton } from "@/components/onboarding/step-skeleton";
import { openStep } from "@/lib/onboarding/gate";

/** The Registration and compliance step. */
export default function RegistrationPage() {
  return (
    <StepPage stepId="registration">
      <Suspense fallback={<StepSkeleton />}>
        <RegistrationStep />
      </Suspense>
    </StepPage>
  );
}

async function RegistrationStep() {
  return <RegistrationForm initialState={await openStep("registration")} />;
}
