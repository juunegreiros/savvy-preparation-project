import { useRef, useState } from "react";

import { getFieldMessages, omitField } from "@/lib/api/field-messages";
import type { FieldMessages } from "@/lib/api/responses";
import { newDocumentSchema, type NewDocument } from "@/lib/documents/add-document";
import { ADD_DOCUMENT_MESSAGES, STATUS_HINTS } from "@/lib/documents/constants";
import type { DocumentLine } from "@/lib/documents/table";
import { findFileProblem } from "@/lib/documents/upload";

import type { Uploads } from "./use-uploads";

export type AddDocumentOptions = {
  /** The lines of the table. A type that is in it takes the file in its own line. */
  lines: DocumentLine[];
  uploads: Uploads;
  /** Called when the upload starts. */
  onAdded: () => void;
};

const NO_VALUES = { type: "", name: "" };

type FieldName = keyof typeof NO_VALUES;

function findLineOfType(lines: DocumentLine[], type: NewDocument["type"]) {
  if (type === "other") return undefined;
  return lines.find(({ document }) => document.type === type);
}

/** The behavior of the form that adds a document: its values, its messages, and the start of the upload. */
export function useAddDocument({ lines, uploads, onAdded }: AddDocumentOptions) {
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(NO_VALUES);
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<FieldMessages>({});

  function showErrors(messages: FieldMessages): void {
    setErrors(messages);
    const field = formRef.current?.elements.namedItem(Object.keys(messages)[0]);
    if (field instanceof HTMLElement) field.focus();
  }

  async function chooseFile(chosen: File): Promise<void> {
    const problem = await findFileProblem(chosen);
    setFile(problem ? null : chosen);
    setErrors((current) => (problem ? { ...current, file: problem } : omitField(current, "file")));
  }

  function submit(): void {
    const result = newDocumentSchema.safeParse(values);
    if (!result.success || !file) {
      return showErrors({
        ...(result.error && getFieldMessages(result.error)),
        ...(!file && { file: errors.file ?? ADD_DOCUMENT_MESSAGES.file }),
      });
    }

    const line = findLineOfType(lines, result.data.type);
    if (line?.status === "uploading") return showErrors({ type: STATUS_HINTS.uploading });
    if (line) uploads.upload(line.document.key, file);
    else uploads.add(result.data, file);
    onAdded();
  }

  return {
    formRef,
    file,
    errors,
    hasName: values.type === "other",
    getFieldProps: (name: FieldName) => ({
      name,
      value: values[name],
      onChange: ({ target }: { target: { value: string } }) => {
        setValues((current) => ({ ...current, [name]: target.value }));
        setErrors((current) => omitField(current, name));
      },
    }),
    chooseFile,
    removeFile: () => setFile(null),
    submit,
  };
}
