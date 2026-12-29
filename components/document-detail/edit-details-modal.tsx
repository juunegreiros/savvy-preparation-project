"use client";

import { Button, Field, Modal, TextInput } from "@toraline.tech/ui";

import { IdentityFields } from "@/components/onboarding/identity-fields";
import { SaveFailedToast } from "@/components/onboarding/save-failed-toast";
import { useStepForm } from "@/components/onboarding/use-step-form";
import { EDIT_DETAILS } from "@/lib/documents/constants";
import { REGISTRATION_FORM } from "@/lib/onboarding/constants";
import type { OnboardingState } from "@/lib/onboarding/types";
import { correctionSchema } from "@/lib/onboarding/validation";

function toValues(state: OnboardingState | null) {
  const details = state?.details;
  return {
    legalName: details?.legalName ?? "",
    dateOfBirth: details?.dateOfBirth ?? "",
    street: details?.street ?? "",
    city: details?.city ?? "",
    state: details?.state ?? "",
    zipCode: details?.zipCode ?? "",
    crdNumber: details?.crdNumber ?? "",
  };
}

type EditDetailsModalProps = {
  state: OnboardingState;
  onClose: () => void;
};

/** The small form that corrects a detail after the submit. It closes after the save. */
export function EditDetailsModal({ state, onClose }: EditDetailsModalProps) {
  const { control, errors, getFieldProps } = useStepForm({
    // After the submit, the server keeps the step that it has.
    stepId: state.currentStep,
    initialState: state,
    schema: correctionSchema,
    toValues,
    toDetails: (values) => values,
    onSaved: onClose,
  });
  const { stepId, formRef, savingTarget, hasSaveFailed, save } = control;

  return (
    <Modal title={EDIT_DETAILS.title} size="md" onClose={onClose}>
      <form
        ref={formRef}
        noValidate
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          save(stepId);
        }}
      >
        <p className="text-body text-sm">{EDIT_DETAILS.description}</p>
        <IdentityFields errors={errors} getFieldProps={getFieldProps} />
        <Field label={REGISTRATION_FORM.crdNumber} error={errors.crdNumber} optional>
          <TextInput inputMode="numeric" {...getFieldProps("crdNumber")} />
        </Field>
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            {EDIT_DETAILS.cancel}
          </Button>
          <Button type="submit" loading={savingTarget !== null}>
            {EDIT_DETAILS.save}
          </Button>
        </div>
        {hasSaveFailed && <SaveFailedToast control={control} />}
      </form>
    </Modal>
  );
}
