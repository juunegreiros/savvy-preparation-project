/** A check normally takes two seconds. After this time, the advisor can start it again. */
export const SLOW_CHECK_MILLISECONDS = 30_000;

/** The message about a document that is being validated. */
export const VALIDATING = {
  title: "We’re validating it.",
  description: "You don’t need to do anything.",
} as const;

/** The message about a check that takes too long. */
export const SLOW_CHECK = {
  title: "This is taking longer than usual.",
  description: "Your file is safe. You can start again.",
  checkAgain: "Validate again",
  failed: "We couldn’t start the validation. Check your connection and try again.",
} as const;
