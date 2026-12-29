"use client";

import { FieldGroup, RadioCard } from "@toraline.tech/ui";

import { ANSWER } from "@/lib/onboarding/constants";

type YesNoQuestionProps = {
  name: string;
  question: string;
  yes: string;
  no: string;
  value: string;
  onChange: (value: string) => void;
};

/** A question with two answers. No answer is chosen before the person chooses one. */
export function YesNoQuestion({ name, question, yes, no, value, onChange }: YesNoQuestionProps) {
  const options = [
    { answer: ANSWER.yes, label: yes },
    { answer: ANSWER.no, label: no },
  ];

  return (
    <FieldGroup legend={question} layout="wrap">
      {options.map(({ answer, label }) => (
        <RadioCard
          key={answer}
          className="w-auto items-center px-4 py-2.5"
          name={name}
          value={answer}
          label={<span className="text-sm font-medium">{label}</span>}
          checked={value === answer}
          onChange={() => onChange(answer)}
        />
      ))}
    </FieldGroup>
  );
}
