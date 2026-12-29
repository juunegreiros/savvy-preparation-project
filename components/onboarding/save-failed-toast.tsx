"use client";

import { Button } from "@toraline.tech/ui";

import { Toast } from "@/components/toast";
import { PAGE_OUTDATED, SAVE_FAILED } from "@/lib/onboarding/constants";

import type { StepFormControl } from "./use-step-form";

/** Says that a save failed, with the button that can solve it: Try again, or Reload when the page is out of date. */
export function SaveFailedToast({ control }: { control: StepFormControl }) {
  const { isPageOutdated, savingTarget, tryAgain, closeMessage } = control;

  if (isPageOutdated) {
    return (
      <Toast
        title={PAGE_OUTDATED.title}
        description={PAGE_OUTDATED.description}
        onClose={closeMessage}
        action={<Button onClick={() => window.location.reload()}>{PAGE_OUTDATED.reload}</Button>}
      />
    );
  }
  return (
    <Toast
      title={SAVE_FAILED.title}
      description={SAVE_FAILED.description}
      onClose={closeMessage}
      action={
        <Button loading={savingTarget !== null} onClick={tryAgain}>
          {SAVE_FAILED.tryAgain}
        </Button>
      }
    />
  );
}
