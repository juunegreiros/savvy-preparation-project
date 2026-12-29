import { z } from "zod";

import { API_ERROR } from "@/lib/api/constants";
import { answer, errorResponse } from "@/lib/api/responses";
import { checkAgain } from "@/lib/documents/service";
import { readAdvisorId } from "@/lib/onboarding/session";

/** Starts the check of a document again, when it takes too long. The result comes later, so the answer is 202. */
export function POST(_request: Request, { params }: RouteContext<"/api/documents/check/[id]">) {
  return answer(async () => {
    const documentId = z.uuid().safeParse((await params).id);
    const advisorId = await readAdvisorId();
    if (!documentId.success || !advisorId) return errorResponse(API_ERROR.notFound);

    const result = await checkAgain(advisorId, documentId.data);
    return result.ok ? Response.json(result.state, { status: 202 }) : errorResponse(result.error);
  });
}
