/** The advisor of the browser in a test. With null, the browser has no cookie. */
export const browser: { advisorId: string | null } = { advisorId: null };

/** The part of "next/headers" that reads the cookie of the advisor. */
export const cookies = async () => ({
  get: () => (browser.advisorId ? { value: browser.advisorId } : undefined),
});
