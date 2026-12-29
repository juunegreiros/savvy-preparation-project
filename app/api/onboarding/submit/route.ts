import { API_ERROR } from "@/lib/api/constants";
import { answer, errorResponse } from "@/lib/api/responses";
import { getMissingMessages } from "@/lib/onboarding/missing";
import { submitOnboarding } from "@/lib/onboarding/service";
import { readAdvisorId } from "@/lib/onboarding/session";

/** Submits the onboarding of this browser. */
export function POST() {
  return answer(async () => {
    const advisorId = await readAdvisorId();
    if (!advisorId) return errorResponse(API_ERROR.notFound);

    const result = await submitOnboarding(advisorId);
    if (result.ok) return Response.json(result.state);
    if (result.error === API_ERROR.notFound) return errorResponse(result.error);
    return errorResponse(result.error, getMissingMessages(result.missing));
  });
}
