import { z } from "zod";

import { API_ERROR } from "@/lib/api/constants";
import { answer, errorResponse } from "@/lib/api/responses";
import { UPLOAD_FIELD, UPLOAD_TYPES } from "@/lib/documents/constants";
import { saveFile } from "@/lib/documents/service";
import { findFileProblem } from "@/lib/documents/upload";
import { readAdvisorId } from "@/lib/onboarding/session";

async function readUploadedFile(request: Request): Promise<File | null> {
  const body = await request.formData().catch(() => null);
  const file = body?.get(UPLOAD_FIELD);
  return file instanceof File ? file : null;
}

/** Uploads a document. It becomes the current one of its type. */
export function POST(request: Request, { params }: RouteContext<"/api/documents/[type]/file">) {
  return answer(async () => {
    const type = z.enum(UPLOAD_TYPES).safeParse((await params).type);
    const advisorId = await readAdvisorId();
    if (!type.success || !advisorId) return errorResponse(API_ERROR.notFound);

    const file = await readUploadedFile(request);
    if (!file) return errorResponse(API_ERROR.invalidBody);
    const problem = await findFileProblem(file);
    if (problem) return errorResponse(API_ERROR.invalidBody, { [UPLOAD_FIELD]: problem });

    const result = await saveFile({ advisorId, type: type.data, file });
    return result.ok ? Response.json(result.state, { status: 201 }) : errorResponse(result.error);
  });
}
