"use client";

import { Button, StateMessage } from "@toraline.tech/ui";

import { LOAD_FAILED } from "@/lib/onboarding/constants";

type ErrorPageProps = {
  retry: () => void;
};

/** What a page shows when its data didn't load. */
export default function ErrorPage({ retry }: ErrorPageProps) {
  return (
    <main className="mx-auto max-w-[52rem] px-4 py-10">
      <StateMessage kind="error" action={<Button onClick={retry}>{LOAD_FAILED.tryAgain}</Button>}>
        {LOAD_FAILED.description}
      </StateMessage>
    </main>
  );
}
