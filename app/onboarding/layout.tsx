import { Suspense } from "react";

import { OpenHomeAfterSubmit } from "@/components/onboarding/open-home-after-submit";
import { StepNavigation } from "@/components/onboarding/step-navigation";
import { Stepper } from "@/components/onboarding/stepper";
import { getCurrentOnboarding } from "@/lib/onboarding/session";

/** The steps beside the open step, or above it on a phone. */
export default function OnboardingLayout({ children }: LayoutProps<"/onboarding">) {
  return (
    <StepNavigation>
      <div className="mx-auto flex max-w-[72rem] flex-col gap-6 px-4 py-6 md:flex-row md:gap-12 md:py-10">
        <div className="min-h-12 md:w-62 md:shrink-0">
          <Suspense>
            <SavedStepper />
          </Suspense>
        </div>
        {children}
      </div>
    </StepNavigation>
  );
}

async function SavedStepper() {
  const state = await getCurrentOnboarding();
  return (
    <>
      <OpenHomeAfterSubmit initialState={state} />
      <Stepper initialState={state} />
    </>
  );
}
