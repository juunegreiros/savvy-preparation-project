import { API_ERROR } from "@/lib/api/constants";
import { answer, errorResponse } from "@/lib/api/responses";
import { deleteDocument } from "@/lib/documents/service";
import { readAdvisorId } from "@/lib/onboarding/session";

/** Deletes a document that the advisor added, with all its files. The answer is the new state. */
export function DELETE(_request: Request, { params }: RouteContext<"/api/documents/[key]">) {
  return answer(async () => {
    const advisorId = await readAdvisorId();
    if (!advisorId) return errorResponse(API_ERROR.notFound);

    const result = await deleteDocument(advisorId, (await params).key);
    return result.ok ? Response.json(result.state) : errorResponse(result.error);
  });
}
