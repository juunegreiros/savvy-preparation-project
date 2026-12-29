import type { z } from "zod";

/** Reads the JSON body of a request and checks it. A body that is not JSON is refused like a wrong one. */
export async function parseBody<Schema extends z.ZodType>(request: Request, schema: Schema) {
  const body: unknown = await request.json().catch(() => undefined);
  return schema.safeParse(body);
}
