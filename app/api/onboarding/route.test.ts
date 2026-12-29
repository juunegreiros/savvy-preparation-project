import { beforeEach, describe, expect, it, vi } from "vitest";

import { API_ERROR } from "@/lib/api/constants";
import { FIELD_MESSAGES } from "@/lib/onboarding/constants";
import type { OnboardingRecord } from "@/lib/onboarding/repository";
import { COMPLETE_IDENTITY, EMAIL_ONLY_DETAILS } from "@/testing/onboarding";

import { GET, PATCH, POST } from "./route";

const { cookieJar, records } = vi.hoisted(() => ({
  cookieJar: new Map<string, { value: string; options: object }>(),
  records: new Map<string, OnboardingRecord>(),
}));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => cookieJar.get(name),
    set: (name: string, value: string, options: object) => cookieJar.set(name, { value, options }),
  }),
}));

// The same promises as the real repository, with no database.
vi.mock("@/lib/onboarding/repository", () => {
  class EmailUsedError extends Error {}
  class AlreadySubmittedError extends Error {}

  function write(advisorId: string, data: Pick<OnboardingRecord, "details" | "currentStep">) {
    const others = [...records.values()].filter((record) => record.advisorId !== advisorId);
    if (others.some((record) => record.details.email === data.details.email)) {
      throw new EmailUsedError();
    }
    const record = {
      ...data,
      advisorId,
      savedAt: new Date(),
      submittedAt: null,
    };
    records.set(advisorId, record);
    return record;
  }

  return {
    EmailUsedError,
    AlreadySubmittedError,
    onboardingRepository: {
      find: async (advisorId: string) => records.get(advisorId) ?? null,
      create: async (data: OnboardingRecord) => write(crypto.randomUUID(), data),
      update: async (advisorId: string, data: OnboardingRecord) => write(advisorId, data),
    },
  };
});

vi.mock("@/lib/documents/repository", () => import("@/testing/fake-document-repository"));

beforeEach(() => {
  cookieJar.clear();
  records.clear();
});

function createRequest(body: unknown): Request {
  return new Request("http://localhost/api/onboarding", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

function save(route: typeof POST, details: object, step = "identity"): Promise<Response> {
  return route(createRequest({ step, details }));
}

const EMAIL = { email: EMAIL_ONLY_DETAILS.email };

describe("POST", () => {
  it("creates the onboarding with only an email, and sets a cookie that the page can't read", async () => {
    const response = await save(POST, EMAIL);

    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({
      details: EMAIL_ONLY_DETAILS,
      currentStep: "identity",
      completeSteps: [],
    });
    const [cookie] = cookieJar.values();
    expect(records.has(cookie.value)).toBe(true);
    expect(cookie.options).toMatchObject({ httpOnly: true, sameSite: "lax" });
  });

  it("answers 400 with the wrong fields, and saves nothing", async () => {
    const response = await save(POST, { email: "ana@", zipCode: "1" });

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: {
        code: API_ERROR.invalidBody,
        fields: {
          email: FIELD_MESSAGES.email,
          zipCode: FIELD_MESSAGES.zipCode,
        },
      },
    });
    expect(records.size).toBe(0);
    expect(cookieJar.size).toBe(0);
  });

  it("answers 409 for an email that is already used, also in capital letters", async () => {
    await save(POST, EMAIL);
    cookieJar.clear();
    const response = await save(POST, { email: EMAIL.email.toUpperCase() });

    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({
      error: {
        code: API_ERROR.emailUsed,
        fields: { email: FIELD_MESSAGES.emailUsed },
      },
    });
  });
});

describe("POST from a tab that was opened before the first save", () => {
  it("answers 409, and keeps the onboarding of this browser", async () => {
    await save(POST, COMPLETE_IDENTITY);
    const response = await save(POST, { email: "other@example.com" });

    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({ error: { code: API_ERROR.alreadyStarted } });
    expect(records.size).toBe(1);
    expect(await (await GET()).json()).toMatchObject({ details: COMPLETE_IDENTITY });
  });
});

describe("PATCH", () => {
  it("saves the new details and keeps the others", async () => {
    await save(POST, COMPLETE_IDENTITY);
    const response = await save(PATCH, { city: "Boston" }, "registration");

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      details: { ...COMPLETE_IDENTITY, city: "Boston" },
      currentStep: "registration",
      completeSteps: ["identity"],
    });
  });

  it("answers 400 for a wrong value, and keeps the saved one", async () => {
    await save(POST, COMPLETE_IDENTITY);
    const response = await save(PATCH, { zipCode: "1" });

    expect(response.status).toBe(400);
    expect(await (await GET()).json()).toMatchObject({
      details: COMPLETE_IDENTITY,
    });
  });

  it("removes the details of the move when the answer changes to No", async () => {
    const move = { previousFirm: "Old Firm", lastDay: "2026-12-18", custodian: "schwab" };
    await save(POST, EMAIL);
    const moving = await save(PATCH, { isMoving: true, ...move }, "transition");
    expect(await moving.json()).toMatchObject({ details: move });

    const response = await save(PATCH, { isMoving: false }, "transition");

    expect(await response.json()).toMatchObject({
      details: { isMoving: false, previousFirm: null, lastDay: null, custodian: null },
      completeSteps: ["transition"],
    });
  });

  it("answers 404 with no onboarding", async () => {
    expect((await save(PATCH, EMAIL)).status).toBe(404);
  });
});
