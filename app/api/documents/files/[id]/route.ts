import type { NextRequest } from "next/server";
import { z } from "zod";

import { API_ERROR } from "@/lib/api/constants";
import { answer, errorResponse } from "@/lib/api/responses";
import { createPdfResponse } from "@/lib/documents/file-response";
import { readFile } from "@/lib/documents/service";
import { readAdvisorId } from "@/lib/onboarding/session";

/** Shows a saved file, or downloads it with `?download=1`. An advisor can read only their own files. */
export function GET(request: NextRequest, { params }: RouteContext<"/api/documents/files/[id]">) {
  return answer(async () => {
    const documentId = z.uuid().safeParse((await params).id);
    const advisorId = await readAdvisorId();
    if (!documentId.success || !advisorId) return errorResponse(API_ERROR.notFound);

    const file = await readFile(advisorId, documentId.data);
    if (!file) return errorResponse(API_ERROR.notFound);
    const isDownload = request.nextUrl.searchParams.get("download") === "1";
    return createPdfResponse(file, isDownload ? "attachment" : "inline");
  });
}
