"use client";

import { Button } from "@toraline.tech/ui";

import { REVIEW } from "@/lib/onboarding/constants";

import { SavedTime } from "./saved-time";
import { BackButton } from "./step-actions";
import type { StepFormControl } from "./use-step-form";

/** The buttons of the Review step: Back and Submit. */
export function SubmitPanel({ control }: { control: StepFormControl }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <BackButton control={control} />
      <SavedTime savedAt={control.state?.savedAt} />
      <Button className="max-sm:ml-auto" disabled>
        {REVIEW.submit}
      </Button>
    </div>
  );
}
