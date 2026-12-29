import type { NextRequest } from "next/server";
import { z } from "zod";

import { API_ERROR } from "@/lib/api/constants";
import { answer, errorResponse } from "@/lib/api/responses";
import { FORM_TYPES } from "@/lib/documents/constants";
import { createPdfResponse } from "@/lib/documents/file-response";
import { VERSION_HEADER } from "@/lib/forms/constants";
import { readForm } from "@/lib/forms/service";
import { readAdvisorId } from "@/lib/onboarding/session";

/** Shows a form with the details of the advisor, or downloads it with `?download=1`. */
export function GET(request: NextRequest, { params }: RouteContext<"/api/forms/[type]">) {
  return answer(async () => {
    const type = z.enum(FORM_TYPES).safeParse((await params).type);
    const advisorId = await readAdvisorId();
    if (!type.success || !advisorId) return errorResponse(API_ERROR.notFound);

    const result = await readForm(advisorId, type.data);
    if (!result.ok) return errorResponse(result.error);
    const isDownload = request.nextUrl.searchParams.get("download") === "1";
    const response = createPdfResponse(result.file, isDownload ? "attachment" : "inline");
    response.headers.set(VERSION_HEADER, result.version);
    return response;
  });
}
