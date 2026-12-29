"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { STEPPER } from "@/lib/onboarding/constants";
import { STEPS, type Step, type StepId } from "@/lib/onboarding/steps";

type StepperProps = {
  completeSteps: readonly StepId[];
};

/** The five steps as links. It marks the open one and the complete ones. On a phone it is one row of numbers. */
export function Stepper({ completeSteps }: StepperProps) {
  const pathname = usePathname();

  return (
    <nav aria-label={STEPPER.label}>
      <ol className="flex justify-between gap-1 md:flex-col">
        {STEPS.map((step, index) => (
          <li key={step.id}>
            <StepLink
              step={step}
              number={index + 1}
              isOpen={pathname === step.url}
              isComplete={completeSteps.includes(step.id)}
            />
          </li>
        ))}
      </ol>
    </nav>
  );
}

type StepLinkProps = {
  step: Step;
  number: number;
  isOpen: boolean;
  isComplete: boolean;
};

function StepLink({ step, number, isOpen, isComplete }: StepLinkProps) {
  return (
    <Link
      href={step.url}
      aria-current={isOpen ? "step" : undefined}
      data-complete={isComplete}
      className="group text-secondary hover:bg-muted aria-[current=step]:bg-selected aria-[current=step]:text-primary data-[complete=true]:text-success focus-visible:outline-focus flex items-center gap-3 rounded-md p-2.5 text-sm font-medium focus-visible:outline-2"
    >
      <span
        aria-hidden="true"
        className="border-strong group-data-[complete=true]:border-success group-data-[complete=true]:bg-data-success group-data-[complete=true]:text-inverse group-aria-[current=step]:border-brand bg-surface flex size-7 shrink-0 items-center justify-center rounded-full border text-xs"
      >
        {isComplete ? "✓" : number}
      </span>
      <span className="sr-only md:not-sr-only">{step.name}</span>
      {isComplete && <span className="sr-only">, {STEPPER.complete}</span>}
    </Link>
  );
}
