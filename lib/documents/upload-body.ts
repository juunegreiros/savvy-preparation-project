import { UPLOAD_FIELD } from "./constants";

type UploadBody = { file: File | null; fields: Record<string, FormDataEntryValue> };

/** Reads the body of an upload: its file, or null, and its other fields. */
export async function readUploadBody(request: Request): Promise<UploadBody> {
  const body = await request.formData().catch(() => new FormData());
  const { [UPLOAD_FIELD]: file, ...fields } = Object.fromEntries(body);
  return { file: file instanceof File ? file : null, fields };
}
