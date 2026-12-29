import { API_ERROR } from "@/lib/api/constants";
import { getFieldMessages } from "@/lib/api/field-messages";
import { answer, errorResponse } from "@/lib/api/responses";
import { newDocumentSchema } from "@/lib/documents/add-document";
import { ADD_DOCUMENT_MESSAGES, UPLOAD_FIELD } from "@/lib/documents/constants";
import { addDocument } from "@/lib/documents/service";
import { findFileProblem } from "@/lib/documents/upload";
import { readUploadBody } from "@/lib/documents/upload-body";
import { readAdvisorId } from "@/lib/onboarding/session";

/** Adds a document with its first file. Both are saved, or nothing is. */
export function POST(request: Request) {
  return answer(async () => {
    const advisorId = await readAdvisorId();
    if (!advisorId) return errorResponse(API_ERROR.notFound);

    const { file, fields } = await readUploadBody(request);
    const newDocument = newDocumentSchema.safeParse(fields);
    const fileProblem = file ? await findFileProblem(file) : ADD_DOCUMENT_MESSAGES.file;
    if (!newDocument.success || !file || fileProblem) {
      return errorResponse(API_ERROR.invalidBody, {
        ...(newDocument.error && getFieldMessages(newDocument.error)),
        ...(fileProblem && { [UPLOAD_FIELD]: fileProblem }),
      });
    }

    const result = await addDocument({ advisorId, newDocument: newDocument.data, file });
    return result.ok ? Response.json(result.state, { status: 201 }) : errorResponse(result.error);
  });
}
