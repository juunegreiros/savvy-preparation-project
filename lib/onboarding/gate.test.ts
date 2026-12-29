import { expect, it } from "vitest";

import { DRAFT_STATE } from "@/testing/onboarding";

import { findRedirect } from "./gate";
import type { OnboardingState } from "./types";

const DRAFT: OnboardingState = { ...DRAFT_STATE, currentStep: "transition" };
const SUBMITTED: OnboardingState = { ...DRAFT, submittedAt: "2026-12-28T21:32:00.000Z" };
const STOPPED_AT = "/onboarding/transition";

it.each([
  { url: "/", none: null, draft: STOPPED_AT, submitted: "/home" },
  { url: "/onboarding/identity", none: null, draft: null, submitted: "/home" },
  { url: "/onboarding/registration", none: "/", draft: null, submitted: "/home" },
  { url: "/onboarding/transition", none: "/", draft: null, submitted: "/home" },
  { url: "/onboarding/documents", none: "/", draft: null, submitted: "/home" },
  { url: "/onboarding/review", none: "/", draft: null, submitted: "/home" },
  { url: "/home", none: "/", draft: STOPPED_AT, submitted: null },
  { url: "/documents", none: "/", draft: STOPPED_AT, submitted: null },
])(
  "$url opens $none with no onboarding, $draft in a draft, $submitted after the submit (null: itself)",
  ({ url, none, draft, submitted }) => {
    expect(findRedirect(url, null)).toBe(none);
    expect(findRedirect(url, DRAFT)).toBe(draft);
    expect(findRedirect(url, SUBMITTED)).toBe(submitted);
  },
);
