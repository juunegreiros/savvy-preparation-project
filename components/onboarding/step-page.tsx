import type { ReactNode } from "react";

import { getStep, type StepId } from "@/lib/onboarding/steps";

type StepPageProps = {
  stepId: StepId;
  children?: ReactNode;
};

/** The content of one step: its title, and what is under it. */
export function StepPage({ stepId, children }: StepPageProps) {
  return (
    <main className="flex min-w-0 flex-1 flex-col gap-6">
      <h1 className="page-title">{getStep(stepId).title}</h1>
      {children}
    </main>
  );
}
