"use client";

import { Skeleton, SkeletonGroup } from "@toraline.tech/ui";

import { LOADING_STEP } from "@/lib/onboarding/constants";

/** The gray shape of a step's form, while its answers load. */
export function StepSkeleton() {
  return (
    <SkeletonGroup label={LOADING_STEP}>
      <Skeleton className="h-80 w-full rounded-xl" />
    </SkeletonGroup>
  );
}
