import type { z } from "zod";

import { API_ERROR } from "@/lib/api/constants";
import { getFieldMessages } from "@/lib/api/field-messages";
import { answer, errorResponse } from "@/lib/api/responses";
import { FIELD_MESSAGES } from "@/lib/onboarding/constants";
import { createOnboarding, updateOnboarding, type SaveResult } from "@/lib/onboarding/service";
import { getCurrentOnboarding, readAdvisorId, rememberAdvisor } from "@/lib/onboarding/session";
import { createOnboardingSchema, updateOnboardingSchema } from "@/lib/onboarding/validation";

async function parseBody<Schema extends z.ZodType>(request: Request, schema: Schema) {
  const body: unknown = await request.json().catch(() => undefined);
  return schema.safeParse(body);
}

function refuse({ error }: Extract<SaveResult, { ok: false }>): Response {
  const fields = error === API_ERROR.emailUsed ? { email: FIELD_MESSAGES.emailUsed } : undefined;
  return errorResponse(error, fields);
}

/** The onboarding of this browser. */
export function GET() {
  return answer(async () => {
    const state = await getCurrentOnboarding();
    return state ? Response.json(state) : errorResponse(API_ERROR.notFound);
  });
}

/** The first save. It creates the onboarding and sets the cookie. */
export function POST(request: Request) {
  return answer(async () => {
    const body = await parseBody(request, createOnboardingSchema);
    if (!body.success) return errorResponse(API_ERROR.invalidBody, getFieldMessages(body.error));

    // A tab that was opened before the first save would replace the onboarding of this browser.
    if (await getCurrentOnboarding()) return errorResponse(API_ERROR.alreadyStarted);

    const result = await createOnboarding(body.data);
    if (!result.ok) return refuse(result);

    await rememberAdvisor(result.advisorId);
    return Response.json(result.state, { status: 201 });
  });
}

/** Every later save. */
export function PATCH(request: Request) {
  return answer(async () => {
    const advisorId = await readAdvisorId();
    if (!advisorId) return errorResponse(API_ERROR.notFound);

    const body = await parseBody(request, updateOnboardingSchema);
    if (!body.success) return errorResponse(API_ERROR.invalidBody, getFieldMessages(body.error));

    const result = await updateOnboarding(advisorId, body.data);
    return result.ok ? Response.json(result.state) : refuse(result);
  });
}
