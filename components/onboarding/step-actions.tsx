"use client";

import { Button, ButtonLink } from "@toraline.tech/ui";
import Link from "next/link";

import { STEP_ACTIONS } from "@/lib/onboarding/constants";

type StepActionsProps = {
  backUrl: string;
  nextUrl: string;
};

/** The buttons under the form of a step. */
export function StepActions({ backUrl, nextUrl }: StepActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <ButtonLink linkComponent={Link} href={backUrl} variant="secondary" className="mr-auto">
        {STEP_ACTIONS.back}
      </ButtonLink>
      <Button variant="secondary" disabled>
        {STEP_ACTIONS.save}
      </Button>
      <ButtonLink linkComponent={Link} href={nextUrl}>
        {STEP_ACTIONS.saveAndContinue}
      </ButtonLink>
    </div>
  );
}
