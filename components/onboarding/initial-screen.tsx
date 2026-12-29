"use client";

import { ButtonLink, Card } from "@toraline.tech/ui";
import Link from "next/link";

import { INITIAL_SCREEN } from "@/lib/onboarding/constants";
import { getStep } from "@/lib/onboarding/steps";

/** What a new advisor sees first: what the onboarding is, what to have ready, and how to start. */
export function InitialScreen() {
  return (
    <main className="mx-auto flex max-w-[52rem] flex-col items-start gap-6 px-4 py-10">
      <h1 className="page-title sm:text-[2.75rem]">{INITIAL_SCREEN.title}</h1>
      <p className="text-body">{INITIAL_SCREEN.description}</p>
      <Card variant="strong" className="flex w-full flex-col gap-3 p-6">
        <h2 className="heading-section">{INITIAL_SCREEN.checklistTitle}</h2>
        <ul className="text-body flex list-disc flex-col gap-3 pl-5 text-sm">
          {INITIAL_SCREEN.checklist.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Card>
      <ButtonLink linkComponent={Link} href={getStep("identity").url}>
        {INITIAL_SCREEN.signUp}
      </ButtonLink>
    </main>
  );
}
