import { z } from "zod";

import { API_ERROR } from "@/lib/api/constants";
import { getFieldMessages } from "@/lib/api/field-messages";
import { parseBody } from "@/lib/api/parse-body";
import { answer, errorResponse } from "@/lib/api/responses";
import { FORM_TYPES } from "@/lib/documents/constants";
import { signForm } from "@/lib/forms/service";
import { signatureSchema } from "@/lib/forms/validation";
import { readAdvisorId } from "@/lib/onboarding/session";

/** Signs a form. */
export function POST(request: Request, { params }: RouteContext<"/api/forms/[type]/signature">) {
  return answer(async () => {
    const type = z.enum(FORM_TYPES).safeParse((await params).type);
    const advisorId = await readAdvisorId();
    if (!type.success || !advisorId) return errorResponse(API_ERROR.notFound);

    const body = await parseBody(request, signatureSchema);
    if (!body.success) return errorResponse(API_ERROR.invalidBody, getFieldMessages(body.error));

    const { name, version } = body.data;
    const result = await signForm({ advisorId, type: type.data, name, version });
    return result.ok
      ? Response.json(result.state, { status: 201 })
      : errorResponse(result.error, result.fields);
  });
}
