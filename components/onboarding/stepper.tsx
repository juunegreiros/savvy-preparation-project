"use client";

import { isPlainClick } from "@toraline.tech/ui";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";

import { STEPPER } from "@/lib/onboarding/constants";
import { STEPS, type Step } from "@/lib/onboarding/steps";
import type { OnboardingState } from "@/lib/onboarding/types";

import { useLeaveStep } from "./step-navigation";
import { useOnboarding, useSaveOnboarding } from "./use-onboarding";

/** The five steps as links. It marks the open one and the complete ones. On a phone it is one row of numbers. */
export function Stepper({ initialState }: { initialState: OnboardingState | null }) {
  const pathname = usePathname();
  const state = useOnboarding(initialState);
  const saveOnboarding = useSaveOnboarding();
  const leaveStep = useLeaveStep();

  function handleClick(event: MouseEvent, step: Step): void {
    if (!isPlainClick(event) || step.url === pathname) return;
    if (leaveStep.current) {
      event.preventDefault();
      leaveStep.current(step.id);
    } else if (state) {
      // A step with no form has nothing to save, except where the advisor stopped.
      saveOnboarding.mutate({ step: step.id, details: {} });
    }
  }

  return (
    <nav aria-label={STEPPER.label}>
      <ol className="flex justify-between gap-1 md:flex-col">
        {STEPS.map((step, index) => (
          <li key={step.id}>
            <StepLink
              step={step}
              number={index + 1}
              isOpen={pathname === step.url}
              isComplete={state?.completeSteps.includes(step.id) ?? false}
              canPrefetch={state !== null}
              onClick={(event) => handleClick(event, step)}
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
  /** Before the first save, every other step answers "open Identity", and the browser would remember that answer. */
  canPrefetch: boolean;
  onClick: (event: MouseEvent) => void;
};

function StepLink({ step, number, isOpen, isComplete, canPrefetch, onClick }: StepLinkProps) {
  return (
    <Link
      href={step.url}
      prefetch={canPrefetch ? undefined : false}
      onClick={onClick}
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
