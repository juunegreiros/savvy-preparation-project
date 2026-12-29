/** A check normally takes two seconds. After this time, the advisor can start it again. */
export const SLOW_CHECK_MILLISECONDS = 30_000;

/** The message about a check that takes too long. */
export const SLOW_CHECK = {
  title: "This is taking longer than usual",
  description:
    "You can wait, or ask for the check again. You don’t need to upload the file again.",
  checkAgain: "Check again",
  failed: "We couldn’t start the check. Check your connection and try again.",
} as const;
