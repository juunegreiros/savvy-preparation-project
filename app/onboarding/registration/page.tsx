import { RegistrationForm } from "@/components/onboarding/registration-form";
import { StepPage } from "@/components/onboarding/step-page";

/** The Registration and compliance step. */
export default function RegistrationPage() {
  return (
    <StepPage stepId="registration">
      <RegistrationForm />
    </StepPage>
  );
}
