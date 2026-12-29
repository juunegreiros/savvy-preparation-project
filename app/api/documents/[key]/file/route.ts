import { API_ERROR } from "@/lib/api/constants";
import { answer, errorResponse } from "@/lib/api/responses";
import { UPLOAD_FIELD } from "@/lib/documents/constants";
import { saveFile } from "@/lib/documents/service";
import { findFileProblem } from "@/lib/documents/upload";
import { readAdvisorId } from "@/lib/onboarding/session";

async function readUploadedFile(request: Request): Promise<File | null> {
  const body = await request.formData().catch(() => null);
  const file = body?.get(UPLOAD_FIELD);
  return file instanceof File ? file : null;
}

/** Uploads a document. It becomes the current one. */
export function POST(request: Request, { params }: RouteContext<"/api/documents/[key]/file">) {
  return answer(async () => {
    const advisorId = await readAdvisorId();
    if (!advisorId) return errorResponse(API_ERROR.notFound);

    const file = await readUploadedFile(request);
    if (!file) return errorResponse(API_ERROR.invalidBody);
    const problem = await findFileProblem(file);
    if (problem) return errorResponse(API_ERROR.invalidBody, { [UPLOAD_FIELD]: problem });

    const result = await saveFile({ advisorId, documentKey: (await params).key, file });
    return result.ok ? Response.json(result.state, { status: 201 }) : errorResponse(result.error);
  });
}
