import { z } from "zod";

import { API_ERROR, type ApiErrorCode } from "./constants";

/** One message for each field with a wrong value. */
export type FieldMessages = Record<string, string>;

const ERRORS: Record<ApiErrorCode, { status: number; message: string }> = {
  [API_ERROR.invalidBody]: {
    status: 400,
    message: "Some values are not valid.",
  },
  [API_ERROR.notFound]: { status: 404, message: "We couldn’t find this." },
  [API_ERROR.alreadyStarted]: {
    status: 409,
    message: "This browser already has an onboarding.",
  },
  [API_ERROR.emailUsed]: {
    status: 409,
    message: "This email already has an onboarding.",
  },
  [API_ERROR.alreadySubmitted]: {
    status: 422,
    message: "The onboarding was already submitted.",
  },
  [API_ERROR.incomplete]: { status: 422, message: "Something is missing before the submit." },
  [API_ERROR.documentNotNeeded]: { status: 422, message: "This document is not needed." },
  [API_ERROR.notSubmitted]: { status: 422, message: "The onboarding was not submitted yet." },
  [API_ERROR.documentNotDeletable]: { status: 422, message: "This document can’t be deleted." },
  [API_ERROR.nothingToSend]: { status: 422, message: "There is no new file to send." },
  [API_ERROR.fileNotRemovable]: { status: 422, message: "This file can’t be removed." },
  [API_ERROR.checkRunning]: { status: 422, message: "The validation of this document is running." },
  [API_ERROR.detailMissing]: { status: 422, message: "A detail of this form is missing." },
  [API_ERROR.alreadySigned]: { status: 422, message: "This form is already signed." },
  [API_ERROR.wrongName]: { status: 422, message: "The name is not your legal name." },
  [API_ERROR.formChanged]: {
    status: 409,
    message: "The details in the form changed.",
  },
  [API_ERROR.unexpected]: { status: 500, message: "Something went wrong." },
};

/** The body of every error that the API answers. */
export const apiErrorSchema = z.object({
  error: z.object({
    code: z.enum(API_ERROR),
    message: z.string(),
    fields: z.record(z.string(), z.string()).optional(),
  }),
});

/** Answers an error, always in the same shape. */
export function errorResponse(code: ApiErrorCode, fields?: FieldMessages): Response {
  const { status, message } = ERRORS[code];
  const body: z.infer<typeof apiErrorSchema> = {
    error: { code, message, fields },
  };
  return Response.json(body, { status });
}

/** Runs a route. An unexpected error goes to the server log, and the answer has no detail of it. */
export async function answer(route: () => Promise<Response>): Promise<Response> {
  try {
    return await route();
  } catch (error) {
    console.error(error);
    return errorResponse(API_ERROR.unexpected);
  }
}
