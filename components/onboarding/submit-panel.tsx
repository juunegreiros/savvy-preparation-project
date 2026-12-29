"use client";

import { Button, Modal } from "@toraline.tech/ui";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { Toast } from "@/components/toast";
import { RefusedValuesError } from "@/lib/onboarding/client";
import {
  OPEN_HOME_AFTER_MILLISECONDS,
  PAGES,
  REVIEW,
  SUBMIT_FAILED,
  SUBMIT_REFUSED,
  SUBMITTED,
} from "@/lib/onboarding/constants";
import type { OnboardingState } from "@/lib/onboarding/types";

import { SaveFailedToast } from "./save-failed-toast";
import { SavedTime } from "./saved-time";
import { BackButton } from "./step-actions";
import { useSubmitOnboarding } from "./use-onboarding";
import type { StepFormControl } from "./use-step-form";

type SubmitPanelProps = {
  control: StepFormControl;
  state: OnboardingState;
};

/** The buttons of the Review step, and what happened after a click: the success message, or why it failed. */
export function SubmitPanel({ control, state }: SubmitPanelProps) {
  const submit = useSubmitOnboarding();

  function send(): void {
    control.closeMessage();
    submit.mutate();
  }

  if (state.submittedAt) return <SubmittedModal />;

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <BackButton control={control} />
        <SavedTime savedAt={state.savedAt} />
        <Button
          className="max-sm:ml-auto"
          disabled={state.missing.length > 0}
          loading={submit.isPending}
          onClick={send}
        >
          {REVIEW.submit}
        </Button>
      </div>
      {control.hasSaveFailed && <SaveFailedToast control={control} />}
      {submit.isError && !control.hasSaveFailed && (
        <SubmitFailedToast error={submit.error} onTryAgain={send} onClose={submit.reset} />
      )}
    </>
  );
}

type SubmitFailedToastProps = {
  error: Error;
  onTryAgain: () => void;
  onClose: () => void;
};

function SubmitFailedToast({ error, onTryAgain, onClose }: SubmitFailedToastProps) {
  // Trying again can't help when something is missing.
  if (error instanceof RefusedValuesError) {
    return (
      <Toast
        title={SUBMIT_REFUSED.title}
        description={SUBMIT_REFUSED.description}
        onClose={onClose}
      />
    );
  }
  return (
    <Toast
      title={SUBMIT_FAILED.title}
      description={SUBMIT_FAILED.description}
      onClose={onClose}
      action={<Button onClick={onTryAgain}>{SUBMIT_FAILED.tryAgain}</Button>}
    />
  );
}

/** Says that the submit worked. It opens Home with the button, when it closes, or by itself. */
function SubmittedModal() {
  const { replace } = useRouter();
  // "replace": the Back button of the browser must not open the Review step again.
  const openHome = () => replace(PAGES.home);

  useEffect(() => {
    const timer = setTimeout(() => replace(PAGES.home), OPEN_HOME_AFTER_MILLISECONDS);
    return () => clearTimeout(timer);
  }, [replace]);

  return (
    <Modal title={SUBMITTED.title} size="md" onClose={openHome}>
      <div className="flex flex-col items-start gap-5">
        <p className="text-body text-sm">{SUBMITTED.description}</p>
        <Button data-overlay-autofocus onClick={openHome}>
          {SUBMITTED.goHome}
        </Button>
      </div>
    </Modal>
  );
}
