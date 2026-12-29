import type { z } from "zod";

import type { FieldMessages } from "./responses";

/** Returns the first message of each field, by the name of the field. */
export function getFieldMessages(error: z.ZodError): FieldMessages {
  const messages: FieldMessages = {};
  for (const { path, message } of error.issues) {
    const field = path.at(-1);
    // A body that is not an object has no field to name.
    if (field !== undefined) messages[String(field)] ??= message;
  }
  return messages;
}

/** Returns the messages without the one of this field. */
export function omitField(messages: FieldMessages, name: string): FieldMessages {
  return Object.fromEntries(Object.entries(messages).filter(([field]) => field !== name));
}
