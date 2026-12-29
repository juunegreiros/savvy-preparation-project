import { TransitionForm } from "@/components/onboarding/transition-form";
import { StepPage } from "@/components/onboarding/step-page";

/** The Transition step. */
export default function TransitionPage() {
  return (
    <StepPage stepId="transition">
      <TransitionForm />
    </StepPage>
  );
}
