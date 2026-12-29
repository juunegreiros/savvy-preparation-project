import { IdentityForm } from "@/components/onboarding/identity-form";
import { StepPage } from "@/components/onboarding/step-page";

/** The Identity step. */
export default function IdentityPage() {
  return (
    <StepPage stepId="identity">
      <IdentityForm />
    </StepPage>
  );
}
