import { API_ERROR } from "@/lib/api/constants";
import { answer, errorResponse, type FieldMessages } from "@/lib/api/responses";
import { MISSING_TEXTS } from "@/lib/onboarding/constants";
import { submitOnboarding } from "@/lib/onboarding/service";
import { readAdvisorId } from "@/lib/onboarding/session";
import type { MissingItem } from "@/lib/onboarding/types";

function getMessages(missing: MissingItem[]): FieldMessages {
  return Object.fromEntries(missing.map(({ name }) => [name, MISSING_TEXTS[name]]));
}

/** Submits the onboarding of this browser. */
export function POST() {
  return answer(async () => {
    const advisorId = await readAdvisorId();
    if (!advisorId) return errorResponse(API_ERROR.notFound);

    const result = await submitOnboarding(advisorId);
    if (result.ok) return Response.json(result.state);
    if (result.error === API_ERROR.notFound) return errorResponse(result.error);
    return errorResponse(result.error, getMessages(result.missing));
  });
}
