import "server-only";

import { cookies } from "next/headers";
import { cache } from "react";
import { z } from "zod";

import { getOnboarding } from "./service";

const COOKIE_NAME = "advisor_id";
const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

/** Returns the id of the advisor of this browser, or null. */
export async function readAdvisorId(): Promise<string | null> {
  const cookie = (await cookies()).get(COOKIE_NAME);
  const { success, data } = z.uuid().safeParse(cookie?.value);
  return success ? data : null;
}

/** Remembers the advisor in this browser. There is no login, so the id must never reach the page's code. */
export async function rememberAdvisor(advisorId: string): Promise<void> {
  (await cookies()).set(COOKIE_NAME, advisorId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: ONE_YEAR_IN_SECONDS,
    path: "/",
  });
}

/** Returns the onboarding of this browser, or null. In one page load, it reads the database once. */
export const getCurrentOnboarding = cache(async () => {
  const advisorId = await readAdvisorId();
  return advisorId ? getOnboarding(advisorId) : null;
});
