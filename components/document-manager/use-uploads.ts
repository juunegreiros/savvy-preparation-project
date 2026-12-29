import { useMutation } from "@tanstack/react-query";
import { useState } from "react";

import { useShowSavedDocuments } from "@/components/onboarding/use-onboarding";
import type { NewDocument } from "@/lib/documents/add-document";
import { getFileMessage, type CardMessage } from "@/lib/documents/card";
import { addDocument, uploadWithProgress } from "@/lib/documents/client";
import type { Upload } from "@/lib/documents/table";

type SendInput = { key: string; file: File; newDocument?: NewDocument };

function removeKey<Value>(values: Record<string, Value>, key: string): Record<string, Value> {
  return Object.fromEntries(Object.entries(values).filter(([name]) => name !== key));
}

/** The uploads of the whole page, by document. They don't stop when a document closes. An upload that failed stays until the advisor tries again or removes it. */
export function useUploads() {
  const [running, setRunning] = useState<Record<string, Upload>>({});
  const [problems, setProblems] = useState<Record<string, CardMessage>>({});
  const showSavedDocument = useShowSavedDocuments();

  const forget = (key: string) => setRunning((current) => removeKey(current, key));
  const forgetProblem = (key: string) => setProblems((current) => removeKey(current, key));

  function change(key: string, news: Partial<Upload>): void {
    setRunning((current) =>
      current[key] ? { ...current, [key]: { ...current[key], ...news } } : current,
    );
  }

  const { mutate } = useMutation({
    mutationFn: ({ key, file, newDocument }: SendInput) => {
      const onProgress = (sentPart: number) => change(key, { sentPart });
      return newDocument
        ? addDocument({ newDocument, file, onProgress })
        : uploadWithProgress({ documentKey: key, file, onProgress });
    },
    onMutate: ({ key, file, newDocument }) => {
      const startedAt = new Date().toISOString();
      const upload = { file, startedAt, sentPart: 0, hasFailed: false, newDocument };
      setRunning((current) => ({ ...current, [key]: upload }));
    },
    onSuccess: async (state, { key }) => {
      await showSavedDocument(key, state);
      forget(key);
    },
    onError: (_error, { key }) => change(key, { hasFailed: true }),
  });

  return {
    running,
    /** Why the last chosen file of a document was not sent. */
    problems,
    /** Sends a file. Returns false when the file breaks a rule: then nothing is sent. */
    upload: async (key: string, file: File): Promise<boolean> => {
      const problem = await getFileMessage(file);
      if (problem) {
        setProblems((current) => ({ ...current, [key]: problem }));
        return false;
      }
      forgetProblem(key);
      mutate({ key, file, newDocument: running[key]?.newDocument });
      return true;
    },
    /** Sends the first file of a new document. Its line shows at once, with the id as its key. */
    add: (newDocument: NewDocument, file: File) =>
      mutate({ key: newDocument.id, file, newDocument }),
    tryAgain: (key: string) => {
      const { file, newDocument } = running[key];
      mutate({ key, file, newDocument });
    },
    forget,
    forgetProblem,
  };
}

export type Uploads = ReturnType<typeof useUploads>;
