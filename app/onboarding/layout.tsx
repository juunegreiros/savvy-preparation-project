import { Stepper } from "@/components/onboarding/stepper";

/** The steps beside the open step, or above it on a phone. */
export default function OnboardingLayout({ children }: LayoutProps<"/onboarding">) {
  return (
    <div className="mx-auto flex max-w-[72rem] flex-col gap-6 px-4 py-6 md:flex-row md:gap-12 md:py-10">
      <div className="md:w-62 md:shrink-0">
        <Stepper completeSteps={[]} />
      </div>
      {children}
    </div>
  );
}
