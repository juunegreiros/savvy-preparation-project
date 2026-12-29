import { ANSWER } from "./constants";

/** Turns a saved answer into the value of a yes or no question. A question with no answer has an empty value. */
export function toAnswer(saved: boolean | null | undefined): string {
  if (saved === true) return ANSWER.yes;
  if (saved === false) return ANSWER.no;
  return "";
}

/** Turns the value of a yes or no question into the answer to save. */
export function fromAnswer(value: string): boolean | null {
  return value === "" ? null : value === ANSWER.yes;
}
