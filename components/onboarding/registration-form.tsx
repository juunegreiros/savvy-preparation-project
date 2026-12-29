"use client";

import { Card, Field, TextInput } from "@toraline.tech/ui";
import { useState } from "react";

import { ANSWER, REGISTRATION_FORM } from "@/lib/onboarding/constants";
import { getStep } from "@/lib/onboarding/steps";

import { StepActions } from "./step-actions";
import { YesNoQuestion } from "./yes-no-question";

/** The form of the Registration and compliance step. */
export function RegistrationForm() {
  const [hasOutsideActivities, setHasOutsideActivities] = useState("");

  return (
    <form className="flex flex-col gap-6" noValidate>
      <p className="text-body text-sm">{REGISTRATION_FORM.intro}</p>
      <Card variant="strong" className="flex flex-col gap-5 p-6">
        <Field label={REGISTRATION_FORM.crdNumber} hint={REGISTRATION_FORM.crdNumberHint} optional>
          <TextInput name="crdNumber" inputMode="numeric" />
        </Field>
        <YesNoQuestion
          name="hasOutsideActivities"
          question={REGISTRATION_FORM.hasOutsideActivities}
          yes={REGISTRATION_FORM.yes}
          no={REGISTRATION_FORM.no}
          value={hasOutsideActivities}
          onChange={setHasOutsideActivities}
        />
        {hasOutsideActivities === ANSWER.yes && (
          <Field label={REGISTRATION_FORM.outsideActivities}>
            <TextInput name="outsideActivities" />
          </Field>
        )}
      </Card>
      <StepActions backUrl={getStep("identity").url} nextUrl={getStep("transition").url} />
    </form>
  );
}
