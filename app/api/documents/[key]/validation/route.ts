import { API_ERROR } from "@/lib/api/constants";
import { answer, errorResponse } from "@/lib/api/responses";
import { sendForValidation } from "@/lib/documents/service";
import { readAdvisorId } from "@/lib/onboarding/session";

/** Sends the current file of a document for validation. The result comes later, so the answer is 202. */
export function POST(
  _request: Request,
  { params }: RouteContext<"/api/documents/[key]/validation">,
) {
  return answer(async () => {
    const advisorId = await readAdvisorId();
    if (!advisorId) return errorResponse(API_ERROR.notFound);

    const result = await sendForValidation(advisorId, (await params).key);
    return result.ok ? Response.json(result.state, { status: 202 }) : errorResponse(result.error);
  });
}
