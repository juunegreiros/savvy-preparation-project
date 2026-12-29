"use client";

import { Button, Card, Checkbox, Field, TextInput } from "@toraline.tech/ui";
import { useState } from "react";

import { DOCUMENTS, type FormType } from "@/lib/documents/constants";
import { SIGNATURE } from "@/lib/forms/constants";

type SignatureProps = {
  type: FormType;
  isSigning: boolean;
  nameProblem: string | undefined;
  /** Why the last try didn't work, when it is not about the name, or null. */
  problem: string | null;
  onSign: (name: string) => void;
  onCancel: () => void;
};

/** The legal name, the agreement and the button that signs a form. */
export function Signature(props: SignatureProps) {
  const { type, isSigning, nameProblem, problem, onSign, onCancel } = props;
  const [name, setName] = useState("");
  const [hasAgreed, setHasAgreed] = useState(false);
  const [isAgreementMissing, setIsAgreementMissing] = useState(false);

  const message = isAgreementMissing && !hasAgreed ? SIGNATURE.agreementMissing : problem;

  function submit(): void {
    setIsAgreementMissing(!hasAgreed);
    if (hasAgreed && !isSigning) onSign(name);
  }

  return (
    <Card as="section" variant="strong" className="p-6">
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <h3 className="heading-section">{SIGNATURE.title}</h3>
        <Field label={SIGNATURE.name} error={nameProblem}>
          <TextInput
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <Checkbox
          label={SIGNATURE.agreement}
          checked={hasAgreed}
          onChange={(event) => setHasAgreed(event.target.checked)}
        />
        {message && (
          <p role="alert" className="text-error text-sm">
            {message}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={onCancel}>
            {SIGNATURE.cancel}
          </Button>
          <Button type="submit" loading={isSigning}>
            {`${SIGNATURE.sign} ${DOCUMENTS[type].name}`}
          </Button>
        </div>
      </form>
    </Card>
  );
}
