"use client";

import { createContext, use, useEffect, useRef, type ReactNode, type RefObject } from "react";

import type { StepId } from "@/lib/onboarding/steps";

/** Saves the open form, and then opens another step. */
export type LeaveStep = (target: StepId) => void;

const LeaveStepContext = createContext<RefObject<LeaveStep | null>>({
  current: null,
});

/** Lets the stepper reach the form of the open step, so a click on another step saves first. */
export function StepNavigation({ children }: { children: ReactNode }) {
  const leaveStep = useRef<LeaveStep | null>(null);

  return <LeaveStepContext value={leaveStep}>{children}</LeaveStepContext>;
}

/** Gives the stepper the function that saves this form and leaves it. */
export function useRegisterLeaveStep(leaveStep: LeaveStep): void {
  const registeredRef = use(LeaveStepContext);

  useEffect(() => {
    registeredRef.current = leaveStep;
    return () => {
      registeredRef.current = null;
    };
  }, [registeredRef, leaveStep]);
}

/** Returns the reference to that function. It is empty when the open step has no form. */
export function useLeaveStep(): RefObject<LeaveStep | null> {
  return use(LeaveStepContext);
}
