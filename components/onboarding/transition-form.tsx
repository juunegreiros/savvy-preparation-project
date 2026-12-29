"use client";

import { Card, Field, Select, TextInput } from "@toraline.tech/ui";
import { useState } from "react";

import { ANSWER, CUSTODIANS, TRANSITION_FORM } from "@/lib/onboarding/constants";
import { getStep } from "@/lib/onboarding/steps";

import { StepActions } from "./step-actions";
import { YesNoQuestion } from "./yes-no-question";

const CUSTODIAN_OPTIONS = [{ value: "", label: TRANSITION_FORM.chooseCustodian }, ...CUSTODIANS];

/** The form of the Transition step. */
export function TransitionForm() {
  const [isMoving, setIsMoving] = useState("");

  return (
    <form className="flex flex-col gap-6" noValidate>
      <Card variant="strong" className="flex flex-col gap-5 p-6">
        <YesNoQuestion
          name="isMoving"
          question={TRANSITION_FORM.isMoving}
          yes={TRANSITION_FORM.yes}
          no={TRANSITION_FORM.no}
          value={isMoving}
          onChange={setIsMoving}
        />
        {isMoving === ANSWER.yes && (
          <>
            <Field label={TRANSITION_FORM.previousFirm}>
              <TextInput name="previousFirm" autoComplete="organization" />
            </Field>
            <Field label={TRANSITION_FORM.lastDay}>
              <TextInput name="lastDay" type="date" />
            </Field>
            <Field label={TRANSITION_FORM.custodian} hint={TRANSITION_FORM.custodianHint}>
              <Select name="custodian" options={CUSTODIAN_OPTIONS} />
            </Field>
          </>
        )}
      </Card>
      <StepActions backUrl={getStep("registration").url} nextUrl={getStep("documents").url} />
    </form>
  );
}
