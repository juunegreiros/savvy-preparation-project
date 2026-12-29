"use client";

import { Button, Skeleton, SkeletonGroup, StateMessage } from "@toraline.tech/ui";

import { useOnboardingQuery } from "@/components/onboarding/use-onboarding";
import { HOME, LOAD_FAILED } from "@/lib/onboarding/constants";
import type { OnboardingState } from "@/lib/onboarding/types";

import { StatusCard } from "./status-card";

/** Home. When reading again fails, it says so and keeps the last status that it knows. */
export function HomeScreen({ initialState }: { initialState: OnboardingState | null }) {
  const { data: state, isError, refetch } = useOnboardingQuery(initialState);
  // Without a submitted onboarding, the server opens another page.
  if (!state?.submittedAt) return null;
  const [firstName] = (state.details.legalName ?? "").split(" ");

  return (
    <>
      <h1 className="page-title">{HOME.getGreeting(firstName)}</h1>
      {isError && (
        <StateMessage
          kind="error"
          action={<Button onClick={() => refetch()}>{LOAD_FAILED.tryAgain}</Button>}
        >
          {LOAD_FAILED.description}
        </StateMessage>
      )}
      <StatusCard state={state} submittedAt={state.submittedAt} />
    </>
  );
}

/** The gray shape of Home, while it loads. */
export function HomeSkeleton() {
  return (
    <SkeletonGroup label={HOME.loading}>
      <div className="flex flex-col gap-6">
        <Skeleton className="h-10 w-60" />
        <Skeleton className="h-56 w-full rounded-xl" />
      </div>
    </SkeletonGroup>
  );
}
